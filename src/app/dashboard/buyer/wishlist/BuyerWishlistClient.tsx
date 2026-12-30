"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Heart, Loader2, ShoppingBag, Trash2 } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import { DashboardRefreshButton } from "@/components/dashboard";
import { ProductCard } from "@/components/shared";
import { Button, buttonVariants } from "@/components/ui/button";
import { ApiClientError, apiFetch } from "@/lib/03-api/api";
import { toCartItem, useCartStore } from "@/stores";
import type { MarketplaceProduct } from "@/types";

interface BuyerWishlistClientProps {
  initialItems: MarketplaceProduct[];
}

export function BuyerWishlistClient({
  initialItems,
}: BuyerWishlistClientProps) {
  const queryClient = useQueryClient();
  const addCartItem = useCartStore((state) => state.addItem);
  const setCartDrawerOpen = useCartStore((state) => state.setDrawerOpen);

  const { data: items, isFetching } = useQuery({
    queryKey: ["buyer", "wishlist"],
    queryFn: async () => {
      const res = await apiFetch<MarketplaceProduct[]>("/buyer/wishlist");
      return res.data;
    },
    initialData: initialItems,
    staleTime: 30_000,
  });

  const removeMutation = useMutation({
    mutationFn: (productId: string) =>
      apiFetch<{ saved: boolean }>(`/buyer/wishlist/${productId}`, {
        method: "POST",
      }),
    onSuccess: (_res, productId) => {
      queryClient.setQueryData<MarketplaceProduct[]>(
        ["buyer", "wishlist"],
        (prev) => prev?.filter((item) => item._id !== productId) ?? [],
      );
      toast.success("Removed from wishlist");
    },
    onError: (err) => {
      toast.error(
        err instanceof ApiClientError
          ? err.message
          : "Unable to update wishlist.",
      );
    },
  });

  const handleAddToCart = (product: MarketplaceProduct) => {
    const added = addCartItem(toCartItem(product));
    toast.success(added ? "Added to cart" : "Already in your cart");
    setCartDrawerOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-heading text-xl font-semibold tracking-tight text-foreground">
            Saved Wishlist
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Keep track of curated UI kits, templates, and tools for your next
            project.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex h-9 items-center rounded-md border border-border bg-card px-3 font-mono text-xs text-muted-foreground tabular-nums">
            {items.length} {items.length === 1 ? "saved item" : "saved items"}
          </span>
          <DashboardRefreshButton
            queryKeys={[["buyer", "wishlist"]]}
            isFetching={isFetching}
          />
        </div>
      </div>

      {items.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border bg-surface-subtle/40 px-6 py-16 text-center">
          <Heart
            className="size-8 text-muted-foreground/60"
            aria-hidden="true"
          />
          <h3 className="mt-4 font-heading text-base font-semibold text-foreground">
            Your wishlist is empty
          </h3>
          <p className="mt-1.5 max-w-sm text-sm text-muted-foreground">
            Save any digital product while browsing to compare specs and come
            back later.
          </p>
          <Link
            href="/explore"
            className={buttonVariants({
              variant: "default",
              size: "sm",
              className:
                "mt-5 h-9 bg-primary text-primary-foreground hover:bg-primary-hover",
            })}
          >
            Explore Products
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((product) => {
            const isRemovingThis =
              removeMutation.isPending &&
              removeMutation.variables === product._id;

            return (
              <div key={product._id} className="flex flex-col gap-2.5">
                <ProductCard product={product} />
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => handleAddToCart(product)}
                    className="h-9 flex-1 gap-1.5 bg-card text-xs font-medium"
                  >
                    <ShoppingBag className="size-3.5" aria-hidden="true" />
                    Add to Cart
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={isRemovingThis}
                    aria-label={`Remove ${product.name} from wishlist`}
                    onClick={() => removeMutation.mutate(product._id)}
                    className="h-9 gap-1.5 bg-card text-xs text-muted-foreground hover:text-destructive"
                  >
                    {isRemovingThis ? (
                      <Loader2
                        className="size-3.5 animate-spin"
                        aria-hidden="true"
                      />
                    ) : (
                      <Trash2 className="size-3.5" aria-hidden="true" />
                    )}
                    Remove
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
