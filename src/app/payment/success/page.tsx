import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getServerSession } from "@/lib/02-auth/session";
import { PaymentSuccessClient } from "./PaymentSuccessClient";

export const metadata: Metadata = {
  title: "Payment Verified — PixelMart",
  description:
    "Verify your completed Stripe or SSLCommerz checkout and download your digital assets.",
};

interface PaymentSuccessPageProps {
  searchParams: Promise<{
    session_id?: string;
    gateway?: string;
    order?: string;
  }>;
}

export default async function PaymentSuccessPage({
  searchParams,
}: PaymentSuccessPageProps) {
  const resolved = await searchParams;
  const sessionId =
    typeof resolved.session_id === "string"
      ? resolved.session_id.trim()
      : undefined;
  const gateway =
    typeof resolved.gateway === "string" ? resolved.gateway.trim() : undefined;
  const orderNumber =
    typeof resolved.order === "string" ? resolved.order.trim() : undefined;

  const session = await getServerSession();
  if (!session) {
    const query = new URLSearchParams();
    if (sessionId) query.set("session_id", sessionId);
    if (gateway) query.set("gateway", gateway);
    if (orderNumber) query.set("order", orderNumber);
    const suffix = query.toString();
    const callback = suffix ? `/payment/success?${suffix}` : "/payment/success";
    redirect(`/login?callbackUrl=${encodeURIComponent(callback)}`);
  }
  if (session.accountStatus === "blocked") {
    redirect("/unauthorized?reason=blocked");
  }

  return (
    <PaymentSuccessClient
      sessionId={sessionId}
      gateway={gateway}
      orderNumber={orderNumber}
    />
  );
}
