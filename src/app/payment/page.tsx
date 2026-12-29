import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { serverApiFetch } from "@/lib/03-api/server-api";
import { getServerSession } from "@/lib/02-auth/session";
import type {
  MarketplaceProduct,
  PaymentGatewaysResponse,
  ProductDetailResponse,
} from "@/types";
import { PaymentClient } from "./PaymentClient";

export const metadata: Metadata = {
  title: "Select Payment Method — PixelMart",
  description:
    "Choose Stripe (USD) or SSLCommerz (BDT) to complete your server-verified PixelMart checkout.",
};

const OBJECT_ID_REGEX = /^[a-fA-F0-9]{24}$/;

interface PaymentPageProps {
  searchParams: Promise<{ productId?: string }>;
}

export default async function PaymentPage({ searchParams }: PaymentPageProps) {
  const resolved = await searchParams;
  const rawProductId =
    typeof resolved.productId === "string" ? resolved.productId.trim() : "";

  const session = await getServerSession();
  if (!session) {
    const callbackUrl = rawProductId
      ? `/payment?productId=${encodeURIComponent(rawProductId)}`
      : "/payment";
    redirect(`/login?callbackUrl=${encodeURIComponent(callbackUrl)}`);
  }
  if (session.accountStatus === "blocked") {
    redirect("/unauthorized?reason=blocked");
  }

  let initialGateways: PaymentGatewaysResponse | null = null;
  try {
    const res = await serverApiFetch<PaymentGatewaysResponse>(
      "/payments/gateways",
      { requireAuth: true },
    );
    initialGateways = res.data;
  } catch {
    initialGateways = null;
  }

  let directProduct: MarketplaceProduct | null = null;
  let directProductMissing = false;

  if (rawProductId) {
    if (!OBJECT_ID_REGEX.test(rawProductId)) {
      directProductMissing = true;
    } else {
      try {
        const res = await serverApiFetch<ProductDetailResponse>(
          `/products/${rawProductId}`,
        );
        directProduct = res.data.product;
      } catch {
        directProductMissing = true;
      }
    }
  }

  return (
    <PaymentClient
      userRole={session.role}
      userEmail={session.email}
      userId={session.id}
      initialGateways={initialGateways}
      directProduct={directProduct}
      directProductMissing={directProductMissing}
    />
  );
}
