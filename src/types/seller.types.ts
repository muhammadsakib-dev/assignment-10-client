import type { MarketplaceProduct } from "./product.types";

export type SellerProductStatus =
  | "pending"
  | "approved"
  | "rejected"
  | "archived";

export interface SellerProductRecord extends MarketplaceProduct {
  status: SellerProductStatus;
  rejectionReason?: string;
  hasDeliverableFile?: boolean;
}

export interface SellerOverviewStats {
  totalProducts: number;
  approvedProducts: number;
  pendingProducts: number;
  rejectedProducts: number;
  totalSales: number;
  grossRevenue: number;
  estimatedEarnings: number;
  averageProductRating: number;
}

export interface SellerMonthlyStat {
  month: string;
  sales: number;
  grossSales: number;
  netEarnings: number;
}

export interface SellerBestSellingProduct {
  _id: string;
  name: string;
  thumbnail: string;
  regularPrice: number;
  discountPrice?: number;
  totalSales: number;
  averageRating: number;
}

export interface SellerOverviewData {
  stats: SellerOverviewStats;
  monthlyStats: SellerMonthlyStat[];
  bestSellingProducts: SellerBestSellingProduct[];
}

export interface SellerSaleRow {
  orderId: string;
  orderNumber: string;
  productId: string;
  productName: string;
  thumbnail: string;
  purchaseDate: string;
  quantity: number;
  grossSale: number;
  commission: number;
  netEarnings: number;
}

export interface SellerEarningsSummary {
  totalGrossSales: number;
  platformCommission: number;
  estimatedNetEarnings: number;
  totalUnitsSold: number;
  commissionRatePercent: number;
}

export interface SellerEarningsRow {
  orderId: string;
  orderNumber: string;
  transactionId?: string;
  productName: string;
  grossSale: number;
  commission: number;
  netEarnings: number;
  paidAt: string;
}

export interface SellerEarningsData {
  summary: SellerEarningsSummary;
  history: SellerEarningsRow[];
}

export interface SellerReviewItem {
  _id: string;
  rating: number;
  comment: string;
  createdAt: string;
  buyerId?: {
    _id: string;
    name: string;
    image?: string;
  };
  productId?:
    | {
        _id: string;
        name: string;
        slug: string;
        thumbnail: string;
      }
    | string;
}

export interface PublicCreatorProfileData {
  seller: {
    _id: string;
    name: string;
    image?: string;
    bio?: string;
    sellerApplication?: {
      storeName?: string;
      storeDescription?: string;
      portfolioUrl?: string;
    };
    sellerVerification?: {
      status?: "unverified" | "pending" | "verified" | "rejected";
    };
    createdAt?: string;
  };
  products: MarketplaceProduct[];
}
