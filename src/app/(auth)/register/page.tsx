import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { getServerSession } from "@/lib/02-auth/session";
import { getSafeCallbackUrl, resolvePostLoginPath } from "@/lib/06-validations";
import { RegisterClient } from "./RegisterClient";

export const metadata: Metadata = {
  title: "Create Account — PixelMart",
  description:
    "Create your PixelMart Buyer account to discover, purchase, and download digital products.",
};

interface RegisterPageProps {
  searchParams: Promise<{ callbackUrl?: string | string[] }>;
}

export default async function RegisterPage({
  searchParams,
}: RegisterPageProps) {
  const [session, resolvedParams] = await Promise.all([
    getServerSession(),
    searchParams,
  ]);

  if (session) {
    if (session.accountStatus === "blocked") {
      redirect("/unauthorized?reason=blocked");
    }
    const rawCallback =
      typeof resolvedParams.callbackUrl === "string"
        ? resolvedParams.callbackUrl
        : null;
    const safeCallbackUrl = getSafeCallbackUrl(rawCallback);
    redirect(resolvePostLoginPath(session.role, safeCallbackUrl));
  }

  return (
    <Suspense fallback={null}>
      <RegisterClient />
    </Suspense>
  );
}
