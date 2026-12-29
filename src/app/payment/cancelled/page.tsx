import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getServerSession } from "@/lib/02-auth/session";
import { PaymentCancelledClient } from "./PaymentCancelledClient";

export const metadata: Metadata = {
  title: "Checkout Cancelled — PixelMart",
  description: "Your PixelMart checkout was cancelled without charge.",
};

interface PaymentCancelledPageProps {
  searchParams: Promise<{ order?: string; gateway?: string }>;
}

export default async function PaymentCancelledPage({
  searchParams,
}: PaymentCancelledPageProps) {
  const resolved = await searchParams;
  const orderNumber =
    typeof resolved.order === "string" ? resolved.order.trim() : "";
  const gateway =
    typeof resolved.gateway === "string" ? resolved.gateway.trim() : undefined;

  const session = await getServerSession();
  if (session?.accountStatus === "blocked") {
    redirect("/unauthorized?reason=blocked");
  }

  return (
    <PaymentCancelledClient
      orderNumber={orderNumber}
      gateway={gateway}
      canSyncCancel={session?.role === "buyer"}
    />
  );
}
