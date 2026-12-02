"use client";

import { create } from "zustand";
import type { DonatePrefill } from "./types";

interface DonateModalState {
  isOpen: boolean;
  prefill: DonatePrefill;
  open: (prefill?: DonatePrefill) => void;
  close: () => void;
}

/** Opens the single donate modal from any DONATE button on the page. */
export const useDonateModal = create<DonateModalState>((set) => ({
  isOpen: false,
  prefill: {},
  open: (prefill = {}) => set({ isOpen: true, prefill }),
  close: () => set({ isOpen: false }),
}));
