import type { Metadata } from "next";
import Link from "next/link";
import {
  MotionReveal,
  MotionStagger,
  MotionStaggerItem,
} from "@/components/motion";
import { buttonVariants } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "About PixelMart — Digital Product Marketplace",
  description:
    "Learn how PixelMart connects independent digital creators and product builders with transparent 90/10 revenue sharing.",
};

export default function AboutPage() {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
      <MotionReveal mode="mount" y={10}>
        <p className="font-mono text-[11px] font-medium uppercase tracking-widest text-primary">
          About PixelMart
        </p>
        <h1 className="mt-2 font-heading text-3xl font-semibold tracking-tight text-foreground">
          A calm marketplace for original digital craft
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-muted-foreground sm:text-base">
          PixelMart is a multi-vendor digital asset marketplace built for
          software engineers, product designers, and independent studios. Every
          listing—from Next.js templates and Figma UI kits to vector packs and
          technical handbooks—goes through human Admin moderation before
          appearing in public catalog search.
        </p>
      </MotionReveal>

      <MotionStagger
        mode="mount"
        className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2"
      >
        <MotionStaggerItem>
          <div className="h-full rounded-lg border border-border bg-card p-5">
            <h2 className="font-heading text-base font-semibold text-foreground">
              For Buyers
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-muted-foreground sm:text-sm">
              Pay securely through server-verified Stripe or SSLCommerz checkout
              sessions, access your private digital files immediately after
              checkout, and publish honest reviews only on assets you genuinely
              own.
            </p>
          </div>
        </MotionStaggerItem>

        <MotionStaggerItem>
          <div className="h-full rounded-lg border border-border bg-card p-5">
            <h2 className="font-heading text-base font-semibold text-foreground">
              For Creators (90% Share)
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-muted-foreground sm:text-sm">
              Independent sellers keep 90% of every verified sale while
              PixelMart handles private file storage, authorization-checked
              downloads, and curated storefront discovery.
            </p>
          </div>
        </MotionStaggerItem>
      </MotionStagger>

      <MotionReveal
        mode="mount"
        delay={0.12}
        y={8}
        className="mt-8 flex flex-wrap gap-3"
      >
        <Link
          href="/explore"
          className={buttonVariants({
            variant: "default",
            className:
              "h-9 bg-primary text-primary-foreground hover:bg-primary-hover",
          })}
        >
          Explore Products
        </Link>
        <Link
          href="/become-a-seller"
          className={buttonVariants({ variant: "outline", className: "h-9" })}
        >
          Become a Seller
        </Link>
      </MotionReveal>
    </main>
  );
}
