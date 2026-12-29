import { Clock, Mail, MapPin } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import {
  MotionReveal,
  MotionStagger,
  MotionStaggerItem,
} from "@/components/motion";
import { buttonVariants } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Contact Support — PixelMart",
  description:
    "Reach the PixelMart team for order help, seller onboarding, or account moderation questions.",
};

export default function ContactPage() {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
      <MotionReveal mode="mount" y={10}>
        <p className="font-mono text-[11px] font-medium uppercase tracking-widest text-primary">
          Support &amp; Inquiries
        </p>
        <h1 className="mt-2 font-heading text-3xl font-semibold tracking-tight text-foreground">
          Contact PixelMart
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
          Need help with an order receipt, private file download, or a pending
          seller application? Reach our operations desk anytime.
        </p>
      </MotionReveal>

      <MotionStagger
        mode="mount"
        className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3"
      >
        <MotionStaggerItem>
          <div className="h-full rounded-lg border border-border bg-card p-5">
            <Mail className="size-4 text-primary" aria-hidden="true" />
            <h2 className="mt-3 font-heading text-sm font-semibold text-foreground">
              Email Support
            </h2>
            <a
              href="mailto:support@pixelmart.dev"
              className="mt-1 inline-block text-xs text-primary hover:underline sm:text-sm"
            >
              support@pixelmart.dev
            </a>
          </div>
        </MotionStaggerItem>

        <MotionStaggerItem>
          <div className="h-full rounded-lg border border-border bg-card p-5">
            <Clock className="size-4 text-primary" aria-hidden="true" />
            <h2 className="mt-3 font-heading text-sm font-semibold text-foreground">
              Review Hours
            </h2>
            <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
              Sun–Thu, 9:00 AM – 6:00 PM (BST)
            </p>
          </div>
        </MotionStaggerItem>

        <MotionStaggerItem>
          <div className="h-full rounded-lg border border-border bg-card p-5">
            <MapPin className="size-4 text-primary" aria-hidden="true" />
            <h2 className="mt-3 font-heading text-sm font-semibold text-foreground">
              Studio Office
            </h2>
            <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
              Dhaka, Bangladesh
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
          href="/dashboard"
          className={buttonVariants({
            variant: "default",
            className:
              "h-9 bg-primary text-primary-foreground hover:bg-primary-hover",
          })}
        >
          Open My Dashboard
        </Link>
        <Link
          href="/explore"
          className={buttonVariants({ variant: "outline", className: "h-9" })}
        >
          Browse Catalog
        </Link>
      </MotionReveal>
    </main>
  );
}
