"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useSession } from "@/lib/02-auth/auth-client";
import { ApiClientError, apiFetch } from "@/lib/03-api/api";
import { toCartItem, useCartStore } from "@/stores";
import {
  getProductCategoryRef,
  getProductSellerRef,
  type MarketplaceProduct,
  type ProductDetailResponse,
  type ProductReview,
} from "@/types";
import {
  ProductGallery,
  ProductOrderSheet,
  ProductOverviewSection,
  ProductPurchaseCard,
  ProductReviewsSection,
  RelatedProductsSection,
} from "./components";

interface ProductDetailClientProps {
  initialProduct: MarketplaceProduct;
  initialReviews: ProductReview[];
  relatedProducts: MarketplaceProduct[];
}

interface BuyerOrderSummary {
  _id: string;
  paymentStatus: string;
  items: Array<{ productId: string }>;
}

interface BuyerReviewsSummary {
  eligibleProducts: Array<{ productId: string }>;
}

export function ProductDetailClient({
  initialProduct,
  initialReviews,
  relatedProducts,
}: ProductDetailClientProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { data: session } = useSession();

  const [mounted, setMounted] = useState(false);
  const [orderSheetOpen, setOrderSheetOpen] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const { data: detailData } = useQuery({
    queryKey: ["product", initialProduct._id],
    queryFn: async () => {
      const res = await apiFetch<ProductDetailResponse>(
        `/products/${initialProduct._id}`,
      );
      return res.data;
    },
    initialData: {
      product: initialProduct,
      reviews: initialReviews,
    },
    staleTime: 30_000,
  });

  const product = detailData.product;
  const reviews = detailData.reviews;

  const userRecord = session?.user as Record<string, unknown> | undefined;
  const currentUserId =
    typeof userRecord?.id === "string" ? userRecord.id : undefined;
  const userRole =
    typeof userRecord?.role === "string" ? userRecord.role : undefined;

  const isGuest = !currentUserId;
  const isBuyer = userRole === "buyer";
  const sellerRef = getProductSellerRef(product);
  const isOwnProduct = Boolean(
    currentUserId && sellerRef?._id && sellerRef._id === currentUserId,
  );
  const category = getProductCategoryRef(product);

  const wishlistQuery = useQuery({
    queryKey: ["buyer", "wishlist"],
    queryFn: async () => {
      const res = await apiFetch<Array<{ _id: string }>>("/buyer/wishlist");
      return res.data;
    },
    enabled: isBuyer,
    staleTime: 30_000,
  });

  const ownershipQuery = useQuery({
    queryKey: ["buyer", "orders", "ownership"],
    queryFn: async () => {
      const res = await apiFetch<BuyerOrderSummary[]>("/buyer/orders?limit=50");
      return res.data;
    },
    enabled: isBuyer,
    staleTime: 30_000,
  });

  const eligibleReviewsQuery = useQuery({
    queryKey: ["buyer", "reviews"],
    queryFn: async () => {
      const res = await apiFetch<BuyerReviewsSummary>("/buyer/reviews");
      return res.data;
    },
    enabled: isBuyer,
    staleTime: 30_000,
  });

  const wishlistMutation = useMutation({
    mutationFn: () =>
      apiFetch<{ saved: boolean }>(`/buyer/wishlist/${product._id}`, {
        method: "POST",
      }),
    onSuccess: (res) => {
      void queryClient.invalidateQueries({ queryKey: ["buyer", "wishlist"] });
      toast.success(
        res.data.saved ? "Saved to wishlist" : "Removed from wishlist",
      );
    },
    onError: (err) => {
      toast.error(
        err instanceof ApiClientError
          ? err.message
          : "Unable to update wishlist.",
      );
    },
  });

  const isWishlisted = Boolean(
    isBuyer && wishlistQuery.data?.some((item) => item._id === product._id),
  );

  const ownedOrderId = isBuyer
    ? (ownershipQuery.data?.find(
        (order) =>
          order.paymentStatus === "paid" &&
          order.items?.some((item) => String(item.productId) === product._id),
      )?._id ?? null)
    : null;

  const isEligibleToReview = Boolean(
    isBuyer &&
      eligibleReviewsQuery.data?.eligibleProducts.some(
        (item) => item.productId === product._id,
      ),
  );

  const cartItems = useCartStore((state) => state.items);
  const addCartItem = useCartStore((state) => state.addItem);
  const setCartDrawerOpen = useCartStore((state) => state.setDrawerOpen);

  const isInCart =
    mounted && cartItems.some((item) => item.productId === product._id);

  const redirectToLogin = () => {
    toast.info("Please sign in as a Buyer to continue.");
    router.push(
      `/login?callbackUrl=${encodeURIComponent(`/products/${product._id}`)}`,
    );
  };

  const handleBuyNow = () => {
    if (isGuest) {
      redirectToLogin();
      return;
    }
    if (!isBuyer) {
      toast.error("Only Buyer accounts can purchase products.");
      return;
    }
    setOrderSheetOpen(true);
  };

  const handleAddToCart = () => {
    if (!isGuest && !isBuyer) {
      toast.error("Only Buyer accounts can add products to cart.");
      return;
    }
    const added = addCartItem(toCartItem(product));
    if (added) {
      toast.success("Added to cart");
    }
    setCartDrawerOpen(true);
  };

  const handleToggleWishlist = () => {
    if (isGuest) {
      redirectToLogin();
      return;
    }
    if (!isBuyer) {
      toast.error("Only Buyer accounts can save items to wishlist.");
      return;
    }
    wishlistMutation.mutate();
  };

  const handleReviewsChanged = () => {
    void queryClient.invalidateQueries({ queryKey: ["product", product._id] });
    void queryClient.invalidateQueries({ queryKey: ["buyer", "reviews"] });
    void queryClient.invalidateQueries({ queryKey: ["buyer", "overview"] });
    void queryClient.invalidateQueries({ queryKey: ["reviews", "featured"] });
    router.refresh();
  };

  return (
    <motion.main
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8"
    >
      {/* Breadcrumb Navigation */}
      <nav
        aria-label="Breadcrumb"
        className="mb-6 flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground"
      >
        <Link href="/" className="transition-colors hover:text-foreground">
          Home
        </Link>
        <ChevronRight className="size-3.5 opacity-60" aria-hidden="true" />
        <Link
          href="/explore"
          className="transition-colors hover:text-foreground"
        >
          Explore
        </Link>
        {category && (
          <>
            <ChevronRight className="size-3.5 opacity-60" aria-hidden="true" />
            <Link
              href={`/explore?category=${encodeURIComponent(category.slug)}`}
              className="transition-colors hover:text-foreground"
            >
              {category.name}
            </Link>
          </>
        )}
        <ChevronRight className="size-3.5 opacity-60" aria-hidden="true" />
        <span className="truncate font-medium text-foreground">
          {product.name}
        </span>
      </nav>

      {/* Main 12-Column Editorial Product Split */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start lg:gap-10">
        <div className="space-y-8 lg:col-span-7">
          <ProductGallery
            productName={product.name}
            fileType={product.fileType}
            thumbnail={product.thumbnail}
            previewImages={product.previewImages}
          />

          <ProductOverviewSection product={product} />
        </div>

        <div className="lg:col-span-5">
          <ProductPurchaseCard
            product={product}
            isGuest={isGuest}
            isBuyer={isBuyer}
            isOwnProduct={isOwnProduct}
            ownedOrderId={ownedOrderId}
            isInCart={isInCart}
            isWishlisted={isWishlisted}
            isTogglingWishlist={wishlistMutation.isPending}
            onBuyNow={handleBuyNow}
            onAddToCart={handleAddToCart}
            onOpenCart={() => setCartDrawerOpen(true)}
            onToggleWishlist={handleToggleWishlist}
          />
        </div>
      </div>

      {/* Customer Reviews Section */}
      <div className="mt-12 sm:mt-14">
        <ProductReviewsSection
          productId={product._id}
          averageRating={product.averageRating}
          reviewCount={product.reviewCount}
          reviews={reviews}
          currentUserId={currentUserId}
          userRole={userRole}
          isOwnProduct={isOwnProduct}
          isEligibleToReview={isEligibleToReview}
          onReviewsChanged={handleReviewsChanged}
        />
      </div>

      {/* Related Products */}
      <div className="mt-12 sm:mt-14">
        <RelatedProductsSection
          products={relatedProducts}
          categorySlug={category?.slug}
        />
      </div>

      {/* Instant Order Summary & Stripe Checkout Sheet */}
      <ProductOrderSheet
        product={product}
        open={orderSheetOpen}
        onOpenChange={setOrderSheetOpen}
      />
    </motion.main>
  );
}
