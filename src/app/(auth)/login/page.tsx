import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { getServerSession } from "@/lib/02-auth/session";
import { getSafeCallbackUrl, resolvePostLoginPath } from "@/lib/06-validations";
import { LoginClient } from "./LoginClient";

export const metadata: Metadata = {
  title: "Log in — PixelMart",
  description:
    "Sign in to your PixelMart account to manage purchases, creator products, and downloads.",
};

interface LoginPageProps {
  searchParams: Promise<{ callbackUrl?: string | string[] }>;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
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
      <LoginClient />
    </Suspense>
  );
}
