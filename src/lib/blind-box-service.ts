import { OrderStatus, PoolItemType, Prisma } from "@prisma/client";
import type Stripe from "stripe";
import { blindBoxTiers, checkoutSchema, getBlindBoxTier, orderBySelectedSkuIds } from "@/lib/blind-box";
import { getBaseUrl } from "@/lib/config";
import { prisma } from "@/lib/prisma";
import { drawWeightedRandomCandidates } from "@/lib/random-assignment";
import { getStripeClient } from "@/lib/stripe";
import { centsFromDecimal } from "@/lib/utils";

const storefrontSkuInclude = {
  product: true
} satisfies Prisma.SkuInclude;

export async function getStorefrontData() {
  const [fixedPool, randomHighlights] = await Promise.all([
    prisma.poolItem.findMany({
      where: {
        type: PoolItemType.FIXED,
        isActive: true,
        sku: {
          isActive: true,
          stock: { gt: 0 }
        }
      },
      orderBy: [{ displayOrder: "asc" }, { createdAt: "asc" }],
      include: {
        sku: {
          include: storefrontSkuInclude
        }
      }
    }),
    prisma.poolItem.findMany({
      where: {
        type: PoolItemType.RANDOM,
        isActive: true,
        weight: { gt: 0 },
        sku: {
          isActive: true,
          stock: { gt: 0 }
        }
      },
      orderBy: [{ weight: "desc" }, { displayOrder: "asc" }],
      take: 4,
      include: {
        sku: {
          include: storefrontSkuInclude
        }
      }
    })
  ]);

  return {
    fixedPool,
    randomHighlights,
    tiers: blindBoxTiers
  };
}

export async function getAdminPoolTable() {
  return prisma.sku.findMany({
    orderBy: [{ updatedAt: "desc" }, { name: "asc" }],
    include: {
      product: true,
      poolItems: true
    }
  });
}

export async function createBlindBoxCheckoutSession(input: {
  email: string;
  selectedSkuIds: string[];
  userId?: string;
}) {
  const parsed = checkoutSchema.safeParse({
    email: input.email,
    selectedSkuIds: [...new Set(input.selectedSkuIds)]
  });

  if (!parsed.success) {
    throw new Error("Checkout payload is invalid.");
  }

  const { email, selectedSkuIds } = parsed.data;
  const tier = getBlindBoxTier(selectedSkuIds.length);

  const fixedPoolItems = await prisma.poolItem.findMany({
    where: {
      skuId: { in: selectedSkuIds },
      type: PoolItemType.FIXED,
      isActive: true,
      sku: {
        isActive: true,
        stock: { gt: 0 }
      }
    },
    include: {
      sku: {
        include: storefrontSkuInclude
      }
    }
  });

  if (fixedPoolItems.length !== selectedSkuIds.length) {
    throw new Error("One or more fixed picks are no longer available.");
  }

  const orderedFixedPoolItems = orderBySelectedSkuIds(selectedSkuIds, fixedPoolItems);
  const order = await prisma.order.create({
    data: {
      userId: input.userId,
      email: email.toLowerCase(),
      status: OrderStatus.CHECKOUT_CREATED,
      subtotalAmount: tier.totalAmount,
      totalAmount: tier.totalAmount,
      fixedSlotCount: selectedSkuIds.length,
      randomSlotCount: tier.randomSlots,
      selectedFixedSkuIds: selectedSkuIds,
      notes: `Selected ${selectedSkuIds.length} fixed sku(s) at checkout creation.`
    }
  });

  const stripe = getStripeClient();
  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    customer_email: order.email,
    metadata: {
      orderId: order.id,
      revealToken: order.revealToken
    },
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency: "usd",
          unit_amount: tier.totalAmount,
          product_data: {
            name: tier.name,
            description: `${orderedFixedPoolItems.length} fixed picks and ${tier.randomSlots} weighted random pulls.`
          }
        }
      }
    ],
    success_url: `${getBaseUrl()}/reveal/${order.revealToken}?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${getBaseUrl()}/?cancelled=1`
  });

  await prisma.order.update({
    where: { id: order.id },
    data: { stripeCheckoutSessionId: session.id }
  });

  return {
    orderId: order.id,
    revealToken: order.revealToken,
    checkoutUrl: session.url
  };
}

function paymentIntentIdFromSession(session: Stripe.Checkout.Session) {
  return typeof session.payment_intent === "string" ? session.payment_intent : null;
}

function statusNote(message: string) {
  return `${message} (${new Date().toISOString()})`;
}

export async function processCompletedCheckoutSession(params: {
  eventId: string;
  eventType: string;
  session: Stripe.Checkout.Session;
}) {
  const orderId = params.session.metadata?.orderId;

  if (!orderId) {
    return { state: "ignored" as const };
  }

  try {
    return await prisma.$transaction(async (tx) => {
      await tx.stripeWebhookEvent.create({
        data: {
          stripeEventId: params.eventId,
          type: params.eventType,
          orderId
        }
      });

      const order = await tx.order.findUnique({
        where: { id: orderId }
      });

      if (!order) {
        throw new Error(`Order ${orderId} was not found.`);
      }

      if (
        order.status === OrderStatus.ASSIGNED ||
        order.status === OrderStatus.REVEALED ||
        order.status === OrderStatus.REVIEW_REQUIRED
      ) {
        return { state: "already_processed" as const, orderId };
      }

      await tx.order.update({
        where: { id: orderId },
        data: {
          status: OrderStatus.ASSIGNING,
          stripeCheckoutSessionId: params.session.id,
          stripePaymentIntentId: paymentIntentIdFromSession(params.session)
        }
      });

      const randomPoolSkuIds = await tx.poolItem.findMany({
        where: {
          type: PoolItemType.RANDOM,
          isActive: true,
          sku: {
            isActive: true
          }
        },
        select: {
          skuId: true
        }
      });

      const lockIds = [...new Set([...order.selectedFixedSkuIds, ...randomPoolSkuIds.map((item) => item.skuId)])].sort();

      if (lockIds.length > 0) {
        await tx.$queryRaw(
          Prisma.sql`SELECT id FROM "Sku" WHERE id IN (${Prisma.join(lockIds)}) ORDER BY id FOR UPDATE`
        );
      }

      const fixedPoolItems = await tx.poolItem.findMany({
        where: {
          type: PoolItemType.FIXED,
          isActive: true,
          skuId: { in: order.selectedFixedSkuIds },
          sku: {
            isActive: true,
            stock: { gt: 0 }
          }
        },
        include: {
          sku: {
            include: storefrontSkuInclude
          }
        }
      });

      const orderedFixedPoolItems = orderBySelectedSkuIds(order.selectedFixedSkuIds, fixedPoolItems);

      if (orderedFixedPoolItems.length !== order.fixedSlotCount) {
        await tx.order.update({
          where: { id: orderId },
          data: {
            status: OrderStatus.REVIEW_REQUIRED,
            webhookProcessedAt: new Date(),
            notes: statusNote("Fixed picks failed re-validation at payment time."),
            stripeCheckoutSessionId: params.session.id,
            stripePaymentIntentId: paymentIntentIdFromSession(params.session)
          }
        });

        return { state: "review_required" as const, orderId };
      }

      const randomCandidates = await tx.poolItem.findMany({
        where: {
          type: PoolItemType.RANDOM,
          isActive: true,
          weight: { gt: 0 },
          skuId: {
            notIn: order.selectedFixedSkuIds
          },
          sku: {
            isActive: true,
            stock: { gt: 0 }
          }
        },
        orderBy: [{ weight: "desc" }, { updatedAt: "desc" }],
        include: {
          sku: {
            include: storefrontSkuInclude
          }
        }
      });

      const chosenRandomPoolItems = drawWeightedRandomCandidates(
        randomCandidates.map((poolItem) => ({
          skuId: poolItem.skuId,
          poolItemId: poolItem.id,
          weight: poolItem.weight,
          sku: {
            id: poolItem.sku.id,
            name: poolItem.sku.name,
            image: poolItem.sku.image,
            retailPrice: poolItem.sku.retailPrice
          }
        })),
        order.randomSlotCount
      );

      if (chosenRandomPoolItems.length !== order.randomSlotCount) {
        await tx.order.update({
          where: { id: orderId },
          data: {
            status: OrderStatus.REVIEW_REQUIRED,
            webhookProcessedAt: new Date(),
            notes: statusNote("Random pool lacked enough in-stock weighted candidates."),
            stripeCheckoutSessionId: params.session.id,
            stripePaymentIntentId: paymentIntentIdFromSession(params.session)
          }
        });

        return { state: "review_required" as const, orderId };
      }

      const stockDecrements = [
        ...orderedFixedPoolItems.map((poolItem) =>
          tx.sku.update({
            where: { id: poolItem.skuId },
            data: {
              stock: {
                decrement: 1
              }
            }
          })
        ),
        ...chosenRandomPoolItems.map((poolItem) =>
          tx.sku.update({
            where: { id: poolItem.skuId },
            data: {
              stock: {
                decrement: 1
              }
            }
          })
        )
      ];

      await Promise.all(stockDecrements);

      await tx.orderItem.createMany({
        data: [
          ...orderedFixedPoolItems.map((poolItem, index) => ({
            orderId: order.id,
            skuId: poolItem.skuId,
            slotType: PoolItemType.FIXED,
            slotIndex: index,
            unitAmount: centsFromDecimal(poolItem.sku.retailPrice),
            titleSnapshot: poolItem.sku.name,
            imageSnapshot: poolItem.sku.image
          })),
          ...chosenRandomPoolItems.map((poolItem, index) => ({
            orderId: order.id,
            skuId: poolItem.skuId,
            slotType: PoolItemType.RANDOM,
            slotIndex: index,
            unitAmount: centsFromDecimal(poolItem.sku.retailPrice),
            titleSnapshot: poolItem.sku.name,
            imageSnapshot: poolItem.sku.image
          }))
        ]
      });

      await tx.skuAssignment.createMany({
        data: [
          ...orderedFixedPoolItems.map((poolItem, index) => ({
            orderId: order.id,
            skuId: poolItem.skuId,
            poolItemId: poolItem.id,
            slotType: PoolItemType.FIXED,
            slotIndex: index,
            isCustomerSelected: true,
            weightSnapshot: null
          })),
          ...chosenRandomPoolItems.map((poolItem, index) => ({
            orderId: order.id,
            skuId: poolItem.skuId,
            poolItemId: poolItem.poolItemId,
            slotType: PoolItemType.RANDOM,
            slotIndex: index,
            isCustomerSelected: false,
            weightSnapshot: poolItem.weight
          }))
        ]
      });

      await tx.order.update({
        where: { id: order.id },
        data: {
          status: OrderStatus.ASSIGNED,
          webhookProcessedAt: new Date(),
          stripeCheckoutSessionId: params.session.id,
          stripePaymentIntentId: paymentIntentIdFromSession(params.session),
          notes: statusNote("Webhook assigned fixed and random SKUs successfully.")
        }
      });

      return { state: "assigned" as const, orderId };
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return { state: "duplicate" as const, orderId };
    }

    throw error;
  }
}

export async function getRevealDataByToken(token: string) {
  const order = await prisma.order.findUnique({
    where: { revealToken: token },
    include: {
      assignments: {
        orderBy: [{ slotType: "asc" }, { slotIndex: "asc" }],
        include: {
          sku: {
            include: storefrontSkuInclude
          }
        }
      }
    }
  });

  if (!order) {
    return null;
  }

  const fixedItems = order.assignments
    .filter((assignment) => assignment.slotType === PoolItemType.FIXED)
    .map((assignment) => ({
      id: assignment.id,
      slotIndex: assignment.slotIndex,
      name: assignment.sku.name,
      image: assignment.sku.image,
      collection: assignment.sku.product.collection,
      description: assignment.sku.description,
      retailPrice: centsFromDecimal(assignment.sku.retailPrice)
    }));

  const randomItems = order.assignments
    .filter((assignment) => assignment.slotType === PoolItemType.RANDOM)
    .map((assignment) => ({
      id: assignment.id,
      slotIndex: assignment.slotIndex,
      name: assignment.sku.name,
      image: assignment.sku.image,
      collection: assignment.sku.product.collection,
      description: assignment.sku.description,
      retailPrice: centsFromDecimal(assignment.sku.retailPrice),
      weightUsed: assignment.weightSnapshot
    }));

  return {
    orderId: order.id,
    revealToken: order.revealToken,
    status: order.status,
    totalAmount: order.totalAmount,
    fixedSlotCount: order.fixedSlotCount,
    randomSlotCount: order.randomSlotCount,
    notes: order.notes,
    fixedItems,
    randomItems,
    createdAt: order.createdAt.toISOString()
  };
}
