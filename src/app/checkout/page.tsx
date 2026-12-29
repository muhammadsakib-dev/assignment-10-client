import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getServerSession } from "@/lib/02-auth/session";
import { CheckoutClient } from "./CheckoutClient";

export const metadata: Metadata = {
  title: "Checkout — PixelMart",
  description:
    "Review your cart items and proceed to payment selection on PixelMart.",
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
