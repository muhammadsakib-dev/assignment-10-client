import type { AccountStatus, UserRole } from "./auth.types";

export interface SellerApplicationInfo {
  status: "none" | "pending" | "approved" | "rejected";
  storeName?: string;
  storeDescription?: string;
  portfolioUrl?: string;
  rejectionReason?: string;
  submittedAt?: string;
  reviewedAt?: string;
}

export interface SellerVerificationInfo {
  status: "unverified" | "pending" | "verified" | "rejected";
  documentUrl?: string;
  notes?: string;
  rejectionReason?: string;
  submittedAt?: string;
  reviewedAt?: string;
}

export interface UserProfile {
  _id: string;
  name: string;
  email: string;
  image?: string;
  role: UserRole;
  accountStatus: AccountStatus;
  phone?: string;
  bio?: string;
  sellerApplication?: SellerApplicationInfo;
  sellerVerification?: SellerVerificationInfo;
  createdAt?: string;
  updatedAt?: string;
}

export interface BuyerOverviewStats {
  totalPurchases: number;
  totalSpent: number;
  downloadableProducts: number;
  totalReviews: number;
}

export interface BuyerRecentOrderItem {
  productId: string;
  productName: string;
  thumbnail: string;
  effectivePrice: number;
  quantity: number;
}

export interface BuyerRecentOrder {
  _id: string;
  orderNumber: string;
  items: BuyerRecentOrderItem[];
  totalAmount: number;
  paymentStatus: "pending" | "paid" | "failed" | "cancelled";
  orderStatus: "pending" | "completed" | "cancelled";
  createdAt: string;
}

export interface BuyerRecentDownload {
  orderId: string;
  orderNumber: string;
  productId: string;
  productName: string;
  thumbnail: string;
  lastDownloadedAt: string;
}

export interface BuyerOverviewData {
  stats: BuyerOverviewStats;
  recentPurchases: BuyerRecentOrder[];
  recentDownloads: BuyerRecentDownload[];
}

export interface BuyerOrderItem {
  productId: string;
  sellerId: string;
  productName: string;
  thumbnail: string;
  regularPrice: number;
  effectivePrice: number;
  quantity: number;
  grossSale: number;
  lastDownloadedAt?: string;
}

export type PaymentGateway = "stripe" | "sslcommerz";

export interface PaymentGatewayStatus {
  enabled: boolean;
  mode: "test" | "sandbox" | "live" | "unconfigured";
  currency: string;
  usdToBdtRate?: number;
}

export interface PaymentGatewaysResponse {
  stripe: PaymentGatewayStatus;
  sslcommerz: PaymentGatewayStatus;
}

export interface BuyerOrder {
  _id: string;
  orderNumber: string;
  buyerId: string;
  buyerEmail: string;
  items: BuyerOrderItem[];
  subtotal: number;
  discountAmount: number;
  totalAmount: number;
  paymentStatus: "pending" | "paid" | "failed" | "cancelled";
  orderStatus: "pending" | "completed" | "cancelled";
  paymentGateway?: PaymentGateway;
  gatewayAmount?: number;
  gatewayCurrency?: string;
  transactionId?: string;
  paidAt?: string;
  createdAt: string;
}

export interface BuyerReviewProductRef {
  _id: string;
  name: string;
  slug: string;
  thumbnail: string;
}

export interface BuyerSubmittedReview {
  _id: string;
  productId: BuyerReviewProductRef | string;
  rating: number;
  comment: string;
  createdAt: string;
  updatedAt?: string;
}

export interface EligibleReviewProduct {
  productId: string;
  productName: string;
  thumbnail: string;
}

export interface BuyerReviewsData {
  reviews: BuyerSubmittedReview[];
  eligibleProducts: EligibleReviewProduct[];
}
