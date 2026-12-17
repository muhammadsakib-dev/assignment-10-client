import type { Metadata } from "next";
import { Suspense } from "react";
import { RegisterClient } from "./RegisterClient";

export const metadata: Metadata = {
  title: "Create Account — PixelMart",
  description:
    "Create your PixelMart Buyer account to discover, purchase, and download digital products.",
};

export default function RegisterPage() {
  return (
    <Suspense fallback={null}>
      <RegisterClient />
    </Suspense>
  );
}
