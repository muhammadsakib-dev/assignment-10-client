import type { MarketplaceProduct } from "./product.types";

export interface FeaturedCreator {
  _id: string;
  name: string;
  image?: string;
  storeName?: string;
  isVerified: boolean;
  publishedProducts: number;
  totalSales: number;
  averageRating: number | null;
}

export interface FeaturedReviewItem {
  _id: string;
  rating: number;
  comment: string;
  createdAt: string;
  buyerId?: {
    _id: string;
    name: string;
    image?: string;
  };
  productId: {
    _id: string;
    name: string;
    slug: string;
    thumbnail: string;
  };
}

export interface AiRecommendationEntry {
  product: MarketplaceProduct;
  reason: string;
}

export interface AiRecommendationResponse {
  query: string;
  summary: string;
  recommendations: AiRecommendationEntry[];
}
