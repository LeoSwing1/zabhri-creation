'use client';

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { Personalisation } from '@/lib/types';

export type CartLine = {
  productId: string;
  slug: string;
  name: string;
  nameHi: string;
  icon: string;
  image: string | null;
  variantId: string | null;
  variantLabel: string;
  unitPrice: number;
  qty: number;
  /** null for an ordinary piece; set when the customer personalised it */
  personalisation?: Personalisation | null;
};

type CartState = {
  lines: CartLine[];
  open: boolean;
  hydrated: boolean;
  add: (line: Omit<CartLine, 'qty'>, qty?: number) => void;
  setQty: (index: number, qty: number) => void;
  remove: (index: number) => void;
  clear: () => void;
  setOpen: (open: boolean) => void;
  count: () => number;
  subtotal: () => number;
};

/** localStorage can throw (private mode, blocked storage) — fall back to memory. */
const safeStorage = () => {
  try {
    const probe = '__zc__';
    window.localStorage.setItem(probe, '1');
    window.localStorage.removeItem(probe);
    return window.localStorage;
  } catch {
    const mem = new Map<string, string>();
    return {
      getItem: (k: string) => mem.get(k) ?? null,
      setItem: (k: string, v: string) => void mem.set(k, v),
      removeItem: (k: string) => void mem.delete(k),
    } as Storage;
  }
};

/**
 * Two lines merge only if they are genuinely the same thing.
 *
 * Personalisation has to be part of that: one bracelet engraved "Aarav" and
 * another engraved "Diya" are the same product and the same size, but they are
 * not the same line — merging them would lose one of the two names.
 */
const sameLine = (a: CartLine, b: Omit<CartLine, 'qty'>) =>
  a.productId === b.productId &&
  a.variantId === b.variantId &&
  JSON.stringify(a.personalisation ?? null) === JSON.stringify(b.personalisation ?? null);

export const useCart = create<CartState>()(
  persist(
    (set, get) => ({
      lines: [],
      open: false,
      hydrated: false,

      add: (line, qty = 1) =>
        set((s) => {
          const i = s.lines.findIndex((l) => sameLine(l, line));
          // The drawer is not forced open: the flight to the basket and the
          // badge already say it landed, and a drawer would cover both.
          if (i >= 0) {
            const lines = [...s.lines];
            lines[i] = { ...lines[i], qty: lines[i].qty + qty };
            return { lines };
          }
          return { lines: [...s.lines, { ...line, qty }] };
        }),

      setQty: (index, qty) =>
        set((s) => {
          if (qty < 1) return { lines: s.lines.filter((_, i) => i !== index) };
          const lines = [...s.lines];
          lines[index] = { ...lines[index], qty };
          return { lines };
        }),

      remove: (index) => set((s) => ({ lines: s.lines.filter((_, i) => i !== index) })),
      clear: () => set({ lines: [] }),
      setOpen: (open) => set({ open }),

      count: () => get().lines.reduce((n, l) => n + l.qty, 0),
      subtotal: () => get().lines.reduce((n, l) => n + l.unitPrice * l.qty, 0),
    }),
    {
      name: 'zabhir-cart',
      storage: createJSONStorage(safeStorage),
      partialize: (s) => ({ lines: s.lines }) as unknown as CartState,
      onRehydrateStorage: () => (state) => {
        if (state) state.hydrated = true;
      },
    }
  )
);
