"use client";

import { create } from "zustand";

type BlindBoxState = {
  selectedSkuIds: string[];
  toggleSku: (skuId: string) => void;
  clearSelection: () => void;
};

export const useBlindBoxStore = create<BlindBoxState>((set) => ({
  selectedSkuIds: [],
  toggleSku: (skuId) =>
    set((state) => {
      if (state.selectedSkuIds.includes(skuId)) {
        return {
          selectedSkuIds: state.selectedSkuIds.filter((id) => id !== skuId)
        };
      }

      if (state.selectedSkuIds.length >= 3) {
        return state;
      }

      return {
        selectedSkuIds: [...state.selectedSkuIds, skuId]
      };
    }),
  clearSelection: () => set({ selectedSkuIds: [] })
}));
