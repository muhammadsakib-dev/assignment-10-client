"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  formatFileSize,
  getProductSellerInfo,
  type MarketplaceProduct,
} from "@/types";

export interface CartItem {
  productId: string;
  name: string;
  slug: string;
  thumbnail: string;
  fileType: string;
  fileSize: string;
  regularPrice: number;
  discountPrice?: number;
  sellerName: string;
}

export interface OrderSummaryTotals {
  subtotal: number;
  discountAmount: number;
  totalAmount: number;
}

function roundCurrency(value: number): number {
  return Math.round(value * 100) / 100;
}

export function calculateOrderTotals(
  items: Array<{ regularPrice: number; discountPrice?: number }>,
): OrderSummaryTotals {
  let subtotal = 0;
  let discountAmount = 0;
  let totalAmount = 0;

  for (const item of items) {
    const hasDiscount =
      typeof item.discountPrice === "number" &&
      item.discountPrice >= 0 &&
      item.discountPrice < item.regularPrice;

    const effectivePrice = hasDiscount
      ? (item.discountPrice as number)
      : item.regularPrice;
    const itemDiscount = hasDiscount ? item.regularPrice - effectivePrice : 0;

    subtotal = roundCurrency(subtotal + item.regularPrice);
    discountAmount = roundCurrency(discountAmount + itemDiscount);
    totalAmount = roundCurrency(totalAmount + effectivePrice);
  }

  return { subtotal, discountAmount, totalAmount };
}

export function toCartItem(product: MarketplaceProduct): CartItem {
  const seller = getProductSellerInfo(product);
  return {
    productId: product._id,
    name: product.name,
    slug: product.slug,
    thumbnail: product.thumbnail,
    fileType: product.fileType,
    fileSize: formatFileSize(product.fileSize),
    regularPrice: product.regularPrice,
    discountPrice: product.discountPrice,
    sellerName: seller.name,
  };
}

interface CartState {
  items: CartItem[];
  isDrawerOpen: boolean;
  setDrawerOpen: (open: boolean) => void;
  addItem: (item: CartItem) => boolean;
  removeItem: (productId: string) => void;
  clearCart: () => void;
  hasItem: (productId: string) => boolean;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      isDrawerOpen: false,
      setDrawerOpen: (open) => set({ isDrawerOpen: open }),
      addItem: (item) => {
        if (
          get().items.some((existing) => existing.productId === item.productId)
        ) {
          return false;
        }
        set((state) => ({ items: [...state.items, item] }));
        return true;
      },
      removeItem: (productId) =>
        set((state) => ({
          items: state.items.filter((item) => item.productId !== productId),
        })),
      clearCart: () => set({ items: [] }),
      hasItem: (productId) =>
        get().items.some((item) => item.productId === productId),
    }),
    {
      name: "pixelmart-cart",
      partialize: (state) => ({ items: state.items }),
    },
  ),
);
