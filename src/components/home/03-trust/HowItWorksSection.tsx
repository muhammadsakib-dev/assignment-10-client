"use client";

import { motion } from "framer-motion";
import { ArrowRight, CreditCard, Search, UploadCloud } from "lucide-react";
import Link from "next/link";
import { SectionHeading } from "@/components/shared";
import { buttonVariants } from "@/components/ui/button";
import { MOTION_DURATION, MOTION_EASE, MOTION_VIEWPORT } from "@/lib/05-motion";

const WORKFLOW_STEPS = [
  {
    step: "01",
    icon: Search,
    title: "Discover & Inspect",
    description:
      "Filter by category, price, rating, and format with clear package specs and verified reviews.",
  },
  {
    step: "02",
    icon: CreditCard,
    title: "Checkout & Download",
    description:
      "Pay securely via Stripe or SSLCommerz with server-verified pricing and unlock lifetime private downloads.",
  },
  {
    step: "03",
    icon: UploadCloud,
    title: "Publish & Earn 90%",
    description:
      "Apply to open a Seller storefront, upload packages, and track revenue analytics live.",
  },
] as const;

export function HowItWorksSection() {
  return (
    <section aria-label="How PixelMart Works" className="bg-background">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-14 lg:px-8 lg:py-16">
        <SectionHeading
          eyebrow="Simple Workflow"
          title="How PixelMart Works"
          description="From discovering the right asset to shipping faster—or launching your own creator storefront."
        />

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={MOTION_VIEWPORT}
          transition={{ duration: MOTION_DURATION.reveal, ease: MOTION_EASE }}
          className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-3"
        >
          {WORKFLOW_STEPS.map((item) => {
            const Icon = item.icon;
            return (
              <article key={item.step} className="border-t border-border pt-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-semibold text-primary">
                    Step {item.step}
                  </span>
                  <Icon
                    className="size-4 text-muted-foreground"
                    aria-hidden="true"
                  />
                </div>
                <h3 className="mt-3 font-heading text-base font-semibold tracking-tight text-foreground">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                  {item.description}
                </p>
              </article>
            );
          })}
        </motion.div>

        {/* High-Contrast Evergreen Editorial CTA Band */}
        <div className="mt-10 flex flex-col justify-between gap-6 rounded-xl bg-primary px-6 py-8 text-primary-foreground sm:px-10 sm:py-10 lg:flex-row lg:items-center">
          <div className="max-w-xl">
            <p className="font-mono text-[11px] font-medium uppercase tracking-widest text-primary-foreground/80">
              Start Building Today
            </p>
            <h3 className="mt-1.5 font-heading text-xl font-semibold tracking-tight text-primary-foreground sm:text-2xl">
              Ready to explore curated digital assets or sell your own?
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-primary-foreground/85">
              Browse verified templates and developer packages, or open a
              creator storefront and keep 90% of every sale.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 lg:shrink-0">
            <Link
              href="/explore"
              className={buttonVariants({
                variant: "secondary",
                size: "lg",
                className:
                  "h-10 gap-2 rounded-md bg-background px-5 text-sm font-medium text-foreground hover:bg-background/90",
              })}
            >
              Explore Marketplace
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
            <Link
              href="/become-a-seller"
              className={buttonVariants({
                variant: "outline",
                size: "lg",
                className:
                  "h-10 rounded-md border-primary-foreground/35 bg-transparent px-5 text-sm font-medium text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground dark:border-primary-foreground/35 dark:bg-transparent dark:hover:bg-primary-foreground/10",
              })}
            >
              Become a Seller
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
