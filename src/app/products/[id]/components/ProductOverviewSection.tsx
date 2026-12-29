import { Calendar, FileArchive, HardDrive, ShoppingBag } from "lucide-react";
import Link from "next/link";
import { formatFileSize, type MarketplaceProduct } from "@/types";

interface ProductOverviewSectionProps {
  product: MarketplaceProduct;
}

function formatPublishedDate(dateInput?: string): string {
  if (!dateInput) return "Recently added";
  const parsed = new Date(dateInput);
  if (Number.isNaN(parsed.getTime())) return "Recently added";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(parsed);
}

export function ProductOverviewSection({
  product,
}: ProductOverviewSectionProps) {
  const description =
    product.fullDescription?.trim() || product.shortDescription;
  const specs = [
    {
      icon: FileArchive,
      label: "Format",
      value: product.fileType.toUpperCase(),
      mono: true,
    },
    {
      icon: HardDrive,
      label: "File Size",
      value: formatFileSize(product.fileSize),
      mono: true,
    },
    {
      icon: ShoppingBag,
      label: "Total Sales",
      value: `${product.totalSales} ${product.totalSales === 1 ? "purchase" : "purchases"}`,
      mono: false,
    },
    {
      icon: Calendar,
      label: "Published",
      value: formatPublishedDate(product.createdAt),
      mono: false,
    },
    ...(product.updatedAt
      ? [
          {
            icon: Calendar,
            label: "Last Updated",
            value: formatPublishedDate(product.updatedAt),
            mono: false,
          } as const,
        ]
      : []),
  ] as const;

  return (
    <div className="space-y-8 border-t border-border pt-7">
      {/* Detailed Overview */}
      <section aria-labelledby="product-overview-heading">
        <h2
          id="product-overview-heading"
          className="font-heading text-lg font-semibold tracking-[-0.015em] text-foreground sm:text-xl"
        >
          About this digital asset
        </h2>
        <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-muted-foreground sm:text-[15px]">
          {description}
        </p>
      </section>

      {/* Technical Specifications */}
      <section aria-labelledby="product-specs-heading">
        <h2
          id="product-specs-heading"
          className="font-heading text-lg font-semibold tracking-[-0.015em] text-foreground sm:text-xl"
        >
          Package specifications
        </h2>
        <dl className="mt-3 grid grid-cols-1 gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-2">
          {specs.map((spec, idx) => {
            const Icon = spec.icon;
            const spanFull = idx === specs.length - 1 && specs.length % 2 === 1;
            return (
              <div
                key={spec.label}
                className={`flex items-center justify-between gap-3 bg-card px-4 py-3.5${spanFull ? " sm:col-span-2" : ""}`}
              >
                <dt className="inline-flex items-center gap-2 text-xs font-medium text-muted-foreground">
                  <Icon className="size-4 text-primary" aria-hidden="true" />
                  <span>{spec.label}</span>
                </dt>
                <dd
                  className={
                    spec.mono
                      ? "font-mono text-xs font-medium text-foreground tabular-nums"
                      : "text-sm font-medium text-foreground tabular-nums"
                  }
                >
                  {spec.value}
                </dd>
              </div>
            );
          })}
        </dl>
      </section>

      {/* Searchable Tags */}
      {product.tags && product.tags.length > 0 && (
        <section aria-labelledby="product-tags-heading">
          <h2
            id="product-tags-heading"
            className="font-heading text-sm font-semibold uppercase tracking-wider text-muted-foreground"
          >
            Tags
          </h2>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {product.tags.map((tag) => (
              <Link
                key={tag}
                href={`/explore?q=${encodeURIComponent(tag)}`}
                className="inline-flex items-center rounded-md border border-border bg-surface-subtle/70 px-2.5 py-1 font-mono text-xs text-foreground/85 transition-colors hover:border-primary/40 hover:text-primary"
              >
                #{tag}
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
