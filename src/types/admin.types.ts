import type {
  AccountStatus,
  PaymentGateway,
  SellerApplicationInfo,
  SellerProductStatus,
  SellerVerificationInfo,
  UserProfile,
  UserRole,
} from "@/types";

export interface AdminOverviewStats {
  totalUsers: number;
  totalSellers: number;
  totalBuyers: number;
  totalAdmins: number;
  totalProducts: number;
  pendingApprovals: number;
  totalOrders: number;
  paidOrders: number;
  verifiedGrossRevenue: number;
}

export interface AdminMonthlySalesPoint {
  month: string;
  orders: number;
  revenue: number;
}

export interface AdminUserRegistrationPoint {
  month: string;
  registrations: number;
}

export interface AdminCategoryDistributionPoint {
  categoryId: string;
  categoryName: string;
  productCount: number;
}

export interface AdminOverviewData {
  stats: AdminOverviewStats;
  charts: {
    monthlySalesRevenue: AdminMonthlySalesPoint[];
    userRegistrations: AdminUserRegistrationPoint[];
    categoryDistribution: AdminCategoryDistributionPoint[];
  };
}

export interface AdminUserRecord extends UserProfile {
  emailVerified?: boolean;
  updatedAt?: string;
}

export interface AdminSellerApplicationRecord {
  _id: string;
  name: string;
  email: string;
  image?: string;
  role: UserRole;
  accountStatus: AccountStatus;
  sellerApplication: SellerApplicationInfo;
  createdAt: string;
}

export interface AdminSellerVerificationRecord {
  _id: string;
  name: string;
  email: string;
  image?: string;
  sellerApplication?: {
    storeName?: string;
  };
  sellerVerification: SellerVerificationInfo;
}

export interface AdminUserRef {
  _id: string;
  name?: string;
  email?: string;
  image?: string;
  sellerApplication?: {
    storeName?: string;
  };
}

export interface AdminCategoryRef {
  _id: string;
  name?: string;
  slug?: string;
}

export interface AdminProductRef {
  _id: string;
  name?: string;
  slug?: string;
  thumbnail?: string;
}

export interface AdminOrderRef {
  _id: string;
  orderNumber?: string;
  totalAmount?: number;
  paymentStatus?: string;
  orderStatus?: string;
}

export interface AdminProductRecord {
  _id: string;
  name: string;
  slug: string;
  categoryId: string | AdminCategoryRef;
  sellerId: string | AdminUserRef;
  shortDescription: string;
  fullDescription: string;
  thumbnail: string;
  previewImages: string[];
  fileType: string;
  fileSize: string;
  regularPrice: number;
  discountPrice?: number;
  tags: string[];
  status: SellerProductStatus;
  rejectionReason?: string;
  totalSales: number;
  averageRating: number;
  reviewCount: number;
  createdAt: string;
  updatedAt?: string;
}

export type OrderPaymentStatus = "pending" | "paid" | "failed" | "cancelled";
export type OrderLifecycleStatus = "pending" | "completed" | "cancelled";

export interface AdminOrderItem {
  productId: string | AdminProductRef;
  sellerId: string | AdminUserRef;
  productName: string;
  thumbnail: string;
  regularPrice: number;
  effectivePrice: number;
  quantity: number;
  grossSale: number;
  commission: number;
  netEarnings: number;
  lastDownloadedAt?: string;
}

export interface AdminOrderRecord {
  _id: string;
  orderNumber: string;
  buyerId: string | AdminUserRef;
  buyerEmail: string;
  items: AdminOrderItem[];
  subtotal: number;
  discountAmount: number;
  totalAmount: number;
  paymentStatus: OrderPaymentStatus;
  orderStatus: OrderLifecycleStatus;
  paymentGateway?: PaymentGateway;
  gatewayAmount?: number;
  gatewayCurrency?: string;
  transactionId?: string;
  paidAt?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface AdminPaymentGatewaySummary {
  paymentIntentId?: string;
  paymentMethodType?: string;
  gatewayStatus?: string;
}

export interface AdminPaymentRecord {
  _id: string;
  transactionId: string;
  orderId: string | AdminOrderRef;
  buyerId: string | AdminUserRef;
  gateway: "stripe" | "sslcommerz";
  amount: number;
  currency: string;
  status: OrderPaymentStatus;
  validatedAt?: string;
  gatewaySummary?: AdminPaymentGatewaySummary;
  createdAt: string;
  updatedAt?: string;
}

export interface AdminReviewRecord {
  _id: string;
  productId: string | AdminProductRef;
  buyerId: string | AdminUserRef;
  sellerId: string | AdminUserRef;
  orderId: string | AdminOrderRef;
  rating: number;
  comment: string;
  isRemoved: boolean;
  moderationReason?: string;
  createdAt: string;
  updatedAt?: string;
}
