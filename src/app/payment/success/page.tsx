import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getServerSession } from "@/lib/02-auth/session";
import { PaymentSuccessClient } from "./PaymentSuccessClient";

export const metadata: Metadata = {
  title: "Payment Verified — PixelMart",
  description:
    "Verify your completed Stripe checkout and download your digital assets.",
};

interface PaymentSuccessPageProps {
  searchParams: Promise<{
    session_id?: string;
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

  const session = await getServerSession();
  if (!session) {
    const callback = sessionId
      ? `/payment/success?session_id=${encodeURIComponent(sessionId)}`
      : "/payment/success";
    redirect(`/login?callbackUrl=${encodeURIComponent(callback)}`);
  }
  if (session.accountStatus === "blocked") {
    redirect("/unauthorized?reason=blocked");
  }

  return <PaymentSuccessClient sessionId={sessionId} />;
}
