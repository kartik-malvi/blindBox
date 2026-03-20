import { z } from "zod";

export const blindBoxTiers = {
  2: {
    name: "Dual Relic Box",
    totalAmount: 17900,
    randomSlots: 2,
    label: "2 fixed picks + 2 weighted random pulls"
  },
  3: {
    name: "Trinity Vault Box",
    totalAmount: 24900,
    randomSlots: 3,
    label: "3 fixed picks + 3 weighted random pulls"
  }
} as const;

export const checkoutSchema = z.object({
  email: z.string().trim().email(),
  selectedSkuIds: z.array(z.string().trim()).min(2).max(3)
});

export const adminPoolUpdateSchema = z.object({
  skuId: z.string().trim().min(1),
  stock: z.coerce.number().int().min(0).max(9999),
  fixedEnabled: z.coerce.boolean(),
  randomEnabled: z.coerce.boolean(),
  weight: z.coerce.number().int().min(0).max(100)
});

export function getBlindBoxTier(selectedCount: number) {
  if (selectedCount !== 2 && selectedCount !== 3) {
    throw new Error("Blind box requires 2 or 3 fixed selections.");
  }

  return blindBoxTiers[selectedCount];
}

export function orderBySelectedSkuIds<T extends { skuId: string }>(
  selectedSkuIds: string[],
  items: T[]
) {
  const orderIndex = new Map(selectedSkuIds.map((skuId, index) => [skuId, index]));

  return [...items].sort(
    (left, right) =>
      (orderIndex.get(left.skuId) ?? Number.POSITIVE_INFINITY) -
      (orderIndex.get(right.skuId) ?? Number.POSITIVE_INFINITY)
  );
}
