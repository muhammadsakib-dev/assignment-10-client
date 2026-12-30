export interface ProductCategoryRef {
  _id: string;
  name: string;
  slug: string;
}

export interface ProductSellerRef {
  _id: string;
  name: string;
  image?: string;
  bio?: string;
  sellerApplication?: {
    storeName?: string;
    storeDescription?: string;
  };
  sellerVerification?: {
    status?: "unverified" | "pending" | "verified" | "rejected";
  };
}

export interface MarketplaceProduct {
  _id: string;
  name: string;
  slug: string;
  shortDescription: string;
  fullDescription?: string;
  thumbnail: string;
  previewImages?: string[];
  fileType: string;
  fileSize: string | number;
  regularPrice: number;
  discountPrice?: number;
  tags?: string[];
  totalSales: number;
  averageRating: number;
  reviewCount: number;
  createdAt?: string;
  updatedAt?: string;
  categoryId?: ProductCategoryRef | string;
  category?: ProductCategoryRef;
  sellerId?: ProductSellerRef | string;
  seller?: ProductSellerRef;
}

export interface ProductReviewBuyerRef {
  _id: string;
  name: string;
  image?: string;
}

export interface ProductReview {
  _id: string;
  productId: string;
  rating: number;
  comment: string;
  createdAt: string;
  buyerId?: ProductReviewBuyerRef | string;
}

export interface ProductDetailResponse {
  product: MarketplaceProduct;
  reviews: ProductReview[];
}

export function getProductCategoryRef(
  product: MarketplaceProduct,
): ProductCategoryRef | null {
  if (product.category) {
    return product.category;
  }
  if (typeof product.categoryId === "object" && product.categoryId !== null) {
    return product.categoryId;
  }
  return null;
}

export function getProductCategoryName(product: MarketplaceProduct): string {
  return getProductCategoryRef(product)?.name ?? "Digital Asset";
}

export function getProductSellerRef(
  product: MarketplaceProduct,
): ProductSellerRef | null {
  if (product.seller) {
    return product.seller;
  }
  if (typeof product.sellerId === "object" && product.sellerId !== null) {
    return product.sellerId;
  }
  return null;
}

export function getProductSellerInfo(product: MarketplaceProduct): {
  name: string;
  isVerified: boolean;
} {
  const sellerObj = getProductSellerRef(product);

  if (!sellerObj) {
    return { name: "PixelMart Creator", isVerified: false };
  }

  return {
    name: sellerObj.sellerApplication?.storeName || sellerObj.name,
    isVerified: sellerObj.sellerVerification?.status === "verified",
  };
}

export function getProductPricing(product: MarketplaceProduct): {
  effectivePrice: number;
  regularPrice: number;
  hasDiscount: boolean;
  discountPercent: number;
} {
  const { regularPrice, discountPrice } = product;
  const hasDiscount =
    typeof discountPrice === "number" &&
    discountPrice > 0 &&
    discountPrice < regularPrice;

  const effectivePrice = hasDiscount ? discountPrice : regularPrice;
  const discountPercent =
    hasDiscount && regularPrice > 0
      ? Math.round(((regularPrice - discountPrice) / regularPrice) * 100)
      : 0;

  return {
    effectivePrice,
    regularPrice,
    hasDiscount,
    discountPercent,
  };
}

export function formatPrice(amount: number): string {
  return `$${amount.toFixed(2)}`;
}

export function formatCurrency(amount: number, currency = "USD"): string {
  const normalized = currency.trim().toUpperCase();
  if (normalized === "USD") {
    return `$${amount.toFixed(2)}`;
  }
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: normalized,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `${normalized} ${amount.toFixed(2)}`;
  }
}

export function formatFileSize(size: string | number | undefined): string {
  if (size === undefined || size === null || size === "") {
    return "Digital File";
  }

  const isNumericBytes = typeof size === "number" || /^\d+$/.test(size.trim());

  if (isNumericBytes) {
    const bytes = typeof size === "number" ? size : Number(size.trim());
    if (!Number.isFinite(bytes) || bytes < 0) {
      return "Digital File";
    }
    if (bytes < 1024) {
      return `${bytes} B`;
    }
    if (bytes < 1024 * 1024) {
      return `${Math.max(1, Math.round(bytes / 1024))} KB`;
    }
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }

  return size.trim();
}
