import { randomInt } from "node:crypto";

export type WeightedCandidate = {
  skuId: string;
  poolItemId: string;
  weight: number;
  sku: {
    id: string;
    name: string;
    image: string;
    retailPrice: { toString(): string };
  };
};

export function drawWeightedRandomCandidates(
  candidates: WeightedCandidate[],
  slotCount: number
) {
  const pool = [...candidates];
  const chosen: WeightedCandidate[] = [];

  while (chosen.length < slotCount) {
    const available = pool.filter((candidate) => candidate.weight > 0);

    if (available.length === 0) {
      break;
    }

    const totalWeight = available.reduce((sum, candidate) => sum + candidate.weight, 0);
    const target = randomInt(1, totalWeight + 1);
    let cursor = 0;

    const winner = available.find((candidate) => {
      cursor += candidate.weight;
      return cursor >= target;
    });

    if (!winner) {
      break;
    }

    chosen.push(winner);
    const winnerIndex = pool.findIndex((candidate) => candidate.skuId === winner.skuId);

    if (winnerIndex >= 0) {
      pool.splice(winnerIndex, 1);
    }
  }

  return chosen;
}
