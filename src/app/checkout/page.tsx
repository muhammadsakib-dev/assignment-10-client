import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getServerSession } from "@/lib/session";
import { CheckoutClient } from "./CheckoutClient";

export const metadata: Metadata = {
  title: "Checkout — PixelMart",
  description:
    "Review your cart items and complete server-verified Stripe payment on PixelMart.",
};

export default async function CheckoutPage() {
  const session = await getServerSession();
  if (!session) {
    redirect("/login?callbackUrl=/checkout");
  }
  if (session.accountStatus === "blocked") {
    redirect("/unauthorized?reason=blocked");
  }

  return (
    <CheckoutClient userRole={session.role} userEmail={session.email} />
  );
}
