"use client";

import { cn } from "cn";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowUpRight,
  Compass,
  Home,
  LayoutDashboard,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  MOTION_DURATION,
  MOTION_EASE,
  staggerContainerVariants,
  staggerItemVariants,
} from "@/lib/motion";
import { MarketplaceSearch } from "./MarketplaceSearch";

const QUICK_DESTINATIONS = [
  {
    href: "/explore",
    icon: Compass,
    eyebrow: "Catalog",
    title: "Explore Marketplace",
    description:
      "Browse curated templates, Figma UI kits, source code, and e-books.",
  },
  {
    href: "/become-a-seller",
    icon: Sparkles,
    eyebrow: "Creators",
    title: "Become a Seller",
    description:
      "Launch your digital storefront and keep 90% of every verified sale.",
  },
  {
    href: "/dashboard",
    icon: LayoutDashboard,
    eyebrow: "Workspace",
    title: "Open Dashboard",
    description:
      "Access your purchased downloads, saved wishlist, or creator analytics.",
  },
] as const;

export function NotFoundView() {
  const router = useRouter();

  return (
    <main className="relative flex flex-1 flex-col items-center justify-center overflow-hidden bg-background px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
      {/* Architectural Grid + Evergreen Studio Ambient Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div
          className="bg-studio-grid absolute inset-0 opacity-[0.38] dark:opacity-[0.22]"
          style={{
            maskImage:
              "radial-gradient(ellipse 68% 60% at 50% 42%, black 20%, transparent 100%)",
            WebkitMaskImage:
              "radial-gradient(ellipse 68% 60% at 50% 42%, black 20%, transparent 100%)",
          }}
        />
        <div className="absolute top-1/4 left-1/2 h-80 w-[34rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/[0.08] blur-3xl dark:bg-primary/[0.12]" />
      </div>

      <motion.div
        variants={staggerContainerVariants}
        initial="hidden"
        animate="visible"
        className="relative z-10 mx-auto flex w-full max-w-3xl flex-col items-center text-center"
      >
        {/* Signature Missing-Pixel 404 Visual Emblem */}
        <motion.div
          variants={staggerItemVariants}
          className="relative flex items-center justify-center gap-4 sm:gap-6"
        >
          <span
            aria-hidden="true"
            className="select-none font-heading text-6xl font-semibold tracking-[-0.06em] text-foreground/90 sm:text-8xl"
          >
            4
          </span>

          {/* Modular 2x2 PixelMart Mark with Floating Missing Pixel */}
          <div
            aria-hidden="true"
            className="relative flex size-20 items-center justify-center rounded-2xl border border-border bg-card p-3.5 shadow-sm ring-1 ring-primary/10 sm:size-24 sm:p-4"
          >
            <div className="grid size-full grid-cols-2 gap-2">
              <span className="rounded-[5px] bg-primary" />
              <span className="rounded-[5px] bg-primary/40" />
              <span className="rounded-[5px] bg-primary" />
              <motion.span
                animate={{ y: [0, -3, 0], opacity: [0.55, 1, 0.55] }}
                transition={{
                  duration: 2.6,
                  repeat: Number.POSITIVE_INFINITY,
                  ease: "easeInOut",
                }}
                className="rounded-[5px] border-2 border-dashed border-primary/70 bg-primary/10"
              />
            </div>

            <span className="absolute -top-2 -right-2 inline-flex items-center rounded-full border border-border bg-card px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-primary shadow-2xs">
              404
            </span>
          </div>

          <span
            aria-hidden="true"
            className="select-none font-heading text-6xl font-semibold tracking-[-0.06em] text-foreground/90 sm:text-8xl"
          >
            4
          </span>
        </motion.div>

        {/* Status Eyebrow Pill */}
        <motion.div variants={staggerItemVariants} className="mt-6">
          <Badge
            variant="outline"
            className="h-6 gap-2 rounded-full border-border bg-card/90 px-3 font-mono text-[11px] font-medium uppercase tracking-widest text-muted-foreground"
          >
            <span
              aria-hidden="true"
              className="size-1.5 rounded-full bg-warning"
            />
            Route Not Found · Missing Pixel
          </Badge>
        </motion.div>

        {/* Editorial Headline & Copy */}
        <motion.h1
          variants={staggerItemVariants}
          className="mt-4 max-w-xl font-heading text-3xl font-semibold tracking-[-0.03em] text-foreground sm:text-4xl"
        >
          We couldn&apos;t locate that page
        </motion.h1>

        <motion.p
          variants={staggerItemVariants}
          className="mt-3 max-w-lg text-sm leading-relaxed text-muted-foreground sm:text-base"
        >
          The digital asset, creator studio, or link you opened may have been
          moved, archived, or typed incorrectly. Search the catalog or jump back
          into PixelMart below.
        </motion.p>

        {/* Live Marketplace Search Recovery */}
        <motion.div
          variants={staggerItemVariants}
          className="mt-7 w-full max-w-xl text-left"
        >
          <MarketplaceSearch placeholder="Search UI kits, Next.js templates, icons, e-books..." />
        </motion.div>

        {/* Primary & Secondary Actions */}
        <motion.div
          variants={staggerItemVariants}
          className="mt-6 flex flex-wrap items-center justify-center gap-3"
        >
          <Link
            href="/"
            className={cn(
              buttonVariants({ variant: "default", size: "lg" }),
              "h-10 gap-2 rounded-md bg-primary px-5 text-sm font-medium text-primary-foreground shadow-2xs hover:bg-primary-hover",
            )}
          >
            <Home className="size-4" aria-hidden="true" />
            Back to Home
          </Link>

          <Link
            href="/explore"
            className={cn(
              buttonVariants({ variant: "outline", size: "lg" }),
              "h-10 gap-2 rounded-md border-border bg-card px-5 text-sm font-medium text-foreground hover:bg-muted",
            )}
          >
            <Compass className="size-4" aria-hidden="true" />
            Explore Products
          </Link>

          <Button
            type="button"
            variant="ghost"
            size="lg"
            onClick={() => router.back()}
            className="h-10 gap-1.5 rounded-md px-4 text-sm font-medium text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Go Back
          </Button>
        </motion.div>

        {/* Curated Quick-Navigation Bento Strip */}
        <motion.div
          variants={staggerItemVariants}
          className="mt-11 grid w-full grid-cols-1 gap-3 text-left sm:grid-cols-3"
        >
          {QUICK_DESTINATIONS.map((item) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.href}
                whileHover={{ y: -2 }}
                transition={{
                  duration: MOTION_DURATION.fast,
                  ease: MOTION_EASE,
                }}
              >
                <Link
                  href={item.href}
                  className="group flex h-full flex-col rounded-xl border border-border bg-card/90 p-4 transition-colors hover:border-primary/40 hover:bg-card"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex size-8 items-center justify-center rounded-lg border border-border bg-surface-subtle text-primary transition-colors group-hover:border-primary/30 group-hover:bg-accent">
                      <Icon className="size-4" aria-hidden="true" />
                    </span>
                    <ArrowUpRight
                      className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary"
                      aria-hidden="true"
                    />
                  </div>

                  <span className="mt-3 font-mono text-[10px] font-medium uppercase tracking-widest text-muted-foreground">
                    {item.eyebrow}
                  </span>
                  <h2 className="mt-0.5 font-heading text-sm font-semibold text-foreground transition-colors group-hover:text-primary">
                    {item.title}
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                    {item.description}
                  </p>
                </Link>
              </motion.div>
            );
          })}
        </motion.div>
      </motion.div>
    </main>
  );
}
