"use client";

import { motion } from "framer-motion";
import { CheckCircle2, Download, ShieldCheck, Store } from "lucide-react";
import { SectionHeading } from "@/components/shared";
import { MOTION_DURATION, MOTION_EASE, MOTION_VIEWPORT } from "@/lib/05-motion";

const VALUE_PILLARS = [
  {
    icon: ShieldCheck,
    code: "01",
    title: "Verified & Secure Purchases",
    description:
      "Every checkout total is verified server-side against MongoDB before encrypted Stripe or SSLCommerz payment begins.",
  },
  {
    icon: Download,
    code: "02",
    title: "Instant Private Downloads",
    description:
      "Purchased archives unlock immediately inside your Buyer library with authorization-checked file delivery.",
  },
  {
    icon: Store,
    code: "03",
    title: "90% Creator Revenue Share",
    description:
      "Independent studios get dedicated product tooling, real-time sales charts, and transparent 90/10 earnings.",
  },
  {
    icon: CheckCircle2,
    code: "04",
    title: "Clear Specs & Honest Reviews",
    description:
      "Every listing shows format, file size, live sales, and feedback submitted strictly by verified buyers.",
  },
] as const;

export function WhyChooseSection() {
  return (
    <section
      aria-label="Why Choose PixelMart"
      className="border-b border-border bg-surface-subtle/40"
    >
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-14 lg:px-8">
        <SectionHeading
          eyebrow="Built for Craft"
          title="Why Choose PixelMart"
          description="A calm, transparent marketplace engineered around asset quality, buyer security, and creator sustainability."
        />

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={MOTION_VIEWPORT}
          transition={{ duration: MOTION_DURATION.reveal, ease: MOTION_EASE }}
          className="mt-8 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4"
        >
          {VALUE_PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <article
                key={pillar.code}
                className="border-t border-border pt-4"
              >
                <div className="flex items-center gap-2.5">
                  <Icon
                    className="size-4 shrink-0 text-primary"
                    aria-hidden="true"
                  />
                  <span className="font-mono text-[11px] font-medium text-muted-foreground">
                    {pillar.code}
                  </span>
                </div>

                <h3 className="mt-3 font-heading text-sm font-semibold tracking-tight text-foreground sm:text-[15px]">
                  {pillar.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                  {pillar.description}
                </p>
              </article>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}
