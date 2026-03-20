"use server";

import { PoolItemType } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { adminPoolUpdateSchema } from "@/lib/blind-box";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function updatePoolItemAction(formData: FormData) {
  await requireAdmin();

  const parsed = adminPoolUpdateSchema.safeParse({
    skuId: formData.get("skuId"),
    stock: formData.get("stock"),
    fixedEnabled: formData.get("fixedEnabled") === "on",
    randomEnabled: formData.get("randomEnabled") === "on",
    weight: formData.get("weight")
  });

  if (!parsed.success) {
    throw new Error("Pool update form is invalid.");
  }

  const { fixedEnabled, randomEnabled, skuId, stock, weight } = parsed.data;

  await prisma.$transaction(async (tx) => {
    await tx.sku.update({
      where: { id: skuId },
      data: { stock }
    });

    const existing = await tx.poolItem.findMany({
      where: { skuId }
    });

    const fixedItem = existing.find((item) => item.type === PoolItemType.FIXED);
    const randomItem = existing.find((item) => item.type === PoolItemType.RANDOM);

    if (fixedEnabled) {
      if (fixedItem) {
        await tx.poolItem.update({
          where: { id: fixedItem.id },
          data: { isActive: true, weight: 1 }
        });
      } else {
        await tx.poolItem.create({
          data: {
            skuId,
            type: PoolItemType.FIXED,
            weight: 1,
            isActive: true
          }
        });
      }
    } else if (fixedItem) {
      await tx.poolItem.update({
        where: { id: fixedItem.id },
        data: { isActive: false }
      });
    }

    if (randomEnabled) {
      if (randomItem) {
        await tx.poolItem.update({
          where: { id: randomItem.id },
          data: { isActive: true, weight }
        });
      } else {
        await tx.poolItem.create({
          data: {
            skuId,
            type: PoolItemType.RANDOM,
            weight,
            isActive: true
          }
        });
      }
    } else if (randomItem) {
      await tx.poolItem.update({
        where: { id: randomItem.id },
        data: { isActive: false }
      });
    }
  });

  revalidatePath("/");
  revalidatePath("/admin");
}
