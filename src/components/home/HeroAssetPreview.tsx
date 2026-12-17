"use client";

import { motion } from "framer-motion";
import {
  ArrowUpRight,
  Code2,
  FileText,
  LayoutGrid,
  Presentation,
} from "lucide-react";
import Link from "next/link";
import type { ComponentType } from "react";

interface AssetPreviewItem {
  id: string;
  title: string;
  category: string;
  categorySlug: string;
  fileType: string;
  fileSize: string;
  price: string;
  icon: ComponentType<{ className?: string }>;
  variant: "template" | "uikit" | "code" | "deck";
}

const ASSET_PREVIEWS: readonly AssetPreviewItem[] = [
  {
    id: "website-template",
    title: "SaaS Editorial Kit",
    category: "Website Templates",
    categorySlug: "website-templates",
    fileType: "NEXT.JS",
    fileSize: "18 MB",
    price: "$49",
    icon: LayoutGrid,
    variant: "template",
  },
  {
    id: "ui-kit",
    title: "Modular Design System",
    category: "UI Kits",
    categorySlug: "ui-kits",
    fileType: "FIGMA",
    fileSize: "42 MB",
    price: "$34",
    icon: FileText,
    variant: "uikit",
  },
  {
    id: "source-code",
    title: "Auth & Billing Starter",
    category: "Source Code",
    categorySlug: "source-code",
    fileType: "ZIP",
    fileSize: "12 MB",
    price: "$59",
    icon: Code2,
    variant: "code",
  },
  {
    id: "presentation",
    title: "Series-A Pitch Deck",
    category: "Presentations",
    categorySlug: "presentation-templates",
    fileType: "PPTX",
    fileSize: "26 MB",
    price: "$24",
    icon: Presentation,
    variant: "deck",
  },
];

function MiniWireframe({ variant }: { variant: AssetPreviewItem["variant"] }) {
  if (variant === "template") {
    return (
      <div className="flex h-full flex-col gap-2 p-3">
        <div className="flex items-center justify-between">
          <span className="h-2 w-12 rounded-xs bg-primary/70" />
          <div className="flex gap-1.5">
            <span className="h-1.5 w-6 rounded-xs bg-border" />
            <span className="h-1.5 w-6 rounded-xs bg-border" />
          </div>
        </div>
        <div className="mt-1 grid flex-1 grid-cols-3 gap-2">
          <div className="col-span-2 flex flex-col justify-center gap-1.5 rounded-sm border border-border bg-card p-2">
            <span className="h-2 w-4/5 rounded-xs bg-foreground/75" />
            <span className="h-1.5 w-3/5 rounded-xs bg-muted-foreground/35" />
            <span className="mt-1 h-3 w-12 rounded-xs bg-primary" />
          </div>
          <div className="rounded-sm border border-border bg-card p-1.5">
            <div className="h-full rounded-xs bg-accent" />
          </div>
        </div>
      </div>
    );
  }

  if (variant === "uikit") {
    return (
      <div className="grid h-full grid-cols-2 gap-2 p-3">
        <div className="flex flex-col justify-between rounded-sm border border-border bg-card p-2">
          <div className="flex items-center gap-1.5">
            <span className="size-3 rounded-full bg-primary" />
            <span className="h-1.5 w-10 rounded-xs bg-foreground/60" />
          </div>
          <div className="flex gap-1">
            <span className="h-3.5 flex-1 rounded-xs bg-primary/85" />
            <span className="h-3.5 flex-1 rounded-xs border border-border bg-surface-subtle" />
          </div>
        </div>
        <div className="flex flex-col justify-center gap-1.5 rounded-sm border border-border bg-card p-2">
          <span className="h-1.5 w-full rounded-xs bg-border" />
          <span className="h-1.5 w-3/4 rounded-xs bg-primary/50" />
          <span className="h-1.5 w-5/6 rounded-xs bg-border" />
        </div>
      </div>
    );
  }

  if (variant === "code") {
    return (
      <div className="flex h-full flex-col justify-center gap-1.5 p-3 font-mono text-[10px] leading-tight">
        <div className="flex items-center gap-1.5 text-primary">
          <span>export</span>
          <span className="text-foreground/80">async function</span>
          <span className="text-muted-foreground">checkout()</span>
        </div>
        <div className="pl-3 text-muted-foreground">
          <span>const order = verify(cart);</span>
        </div>
        <div className="pl-3 text-foreground/75">
          <span>return issueDownload(order);</span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full items-end gap-2 p-3">
      <div className="flex flex-1 flex-col gap-1">
        <span className="h-2 w-10 rounded-xs bg-foreground/70" />
        <span className="h-1.5 w-14 rounded-xs bg-muted-foreground/40" />
      </div>
      <div className="flex h-14 items-end gap-1.5">
        <span className="h-6 w-3 rounded-t-xs bg-border" />
        <span className="h-9 w-3 rounded-t-xs bg-primary/45" />
        <span className="h-12 w-3 rounded-t-xs bg-primary" />
        <span className="h-8 w-3 rounded-t-xs bg-primary/65" />
      </div>
    </div>
  );
}

export function HeroAssetPreview() {
  return (
    <div className="rounded-xl border border-border bg-surface-subtle/70 p-3 sm:p-4">
      <div className="mb-3 flex items-center justify-between px-1">
        <span className="font-mono text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
          Asset Previews
        </span>
        <span className="font-mono text-[11px] text-primary">
          6+ Digital Formats
        </span>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {ASSET_PREVIEWS.map((item) => {
          const Icon = item.icon;
          return (
            <motion.div
              key={item.id}
              whileHover={{ y: -2 }}
              transition={{ duration: 0.18, ease: "easeOut" }}
            >
              <Link
                href={`/explore?category=${item.categorySlug}`}
                className="group flex h-full flex-col overflow-hidden rounded-lg border border-border bg-card transition-colors hover:border-primary/40"
              >
                <div className="relative h-24 w-full border-b border-border bg-surface-subtle/80">
                  <MiniWireframe variant={item.variant} />
                  <span className="absolute top-2 right-2 rounded-sm border border-border bg-card/95 px-1.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wide text-foreground/80">
                    {item.fileType}
                  </span>
                </div>

                <div className="flex flex-1 flex-col p-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
                      <Icon className="size-3 text-primary" aria-hidden="true" />
                      {item.category}
                    </span>
                    <ArrowUpRight
                      className="size-3.5 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary"
                      aria-hidden="true"
                    />
                  </div>
                  <p className="mt-1 truncate text-sm font-medium text-foreground">
                    {item.title}
                  </p>
                  <div className="mt-2 flex items-center justify-between border-t border-border/70 pt-2 text-xs">
                    <span className="font-mono text-[11px] text-muted-foreground">
                      {item.fileSize}
                    </span>
                    <span className="font-semibold tabular-nums text-foreground">
                      {item.price}
                    </span>
                  </div>
                </div>
              </Link>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
