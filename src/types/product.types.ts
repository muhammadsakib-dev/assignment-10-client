export interface ProductCategoryRef {
  _id: string;
  name: string;
  slug: string;
}

export interface ProductSellerRef {
  _id: string;
  name: string;
  image?: string;
  sellerApplication?: {
    storeName?: string;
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
  fileSize: string;
  regularPrice: number;
  discountPrice?: number;
  tags?: string[];
  totalSales: number;
  averageRating: number;
  reviewCount: number;
  createdAt?: string;
  categoryId?: ProductCategoryRef | string;
  category?: ProductCategoryRef;
  sellerId?: ProductSellerRef | string;
  seller?: ProductSellerRef;
}

export function getProductCategoryName(product: MarketplaceProduct): string {
  if (product.category?.name) {
    return product.category.name;
  }
  if (typeof product.categoryId === "object" && product.categoryId !== null) {
    return product.categoryId.name;
  }
  return "Digital Asset";
}

export function getProductSellerInfo(product: MarketplaceProduct): {
  name: string;
  isVerified: boolean;
} {
  const sellerObj =
    product.seller ??
    (typeof product.sellerId === "object" && product.sellerId !== null
      ? product.sellerId
      : null);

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
    discountPrice >= 0 &&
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
