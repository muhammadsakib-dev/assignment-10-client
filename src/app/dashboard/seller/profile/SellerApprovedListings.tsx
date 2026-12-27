import {
  ArrowUpRight,
  BadgeCheck,
  ImageOff,
  Package,
  PlusCircle,
  Star,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import {
  formatPrice,
  getProductCategoryName,
  getProductPricing,
  type SellerProductRecord,
  type UserProfile,
} from "@/types";

interface SellerApprovedListingsProps {
  profile: UserProfile;
  approvedProducts: SellerProductRecord[];
  totalApprovedCount: number;
}

export function SellerApprovedListings({
  profile,
  approvedProducts,
  totalApprovedCount,
}: SellerApprovedListingsProps) {
  const storeName = profile.sellerApplication?.storeName || profile.name;
  const storeDescription =
    profile.sellerApplication?.storeDescription || profile.bio;
  const isVerified = profile.sellerVerification?.status === "verified";

  return (
    <section
      aria-labelledby="seller-public-listings-heading"
      className="space-y-4 rounded-lg border border-border bg-card p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border pb-4">
        <div className="min-w-0 flex-1">
          <p className="font-mono text-[11px] font-medium uppercase tracking-widest text-primary">
            Public Storefront Preview
          </p>
          <div className="mt-1 flex flex-wrap items-center gap-2">
            <h2
              id="seller-public-listings-heading"
              className="font-heading text-lg font-semibold tracking-tight text-foreground"
            >
              {storeName}
            </h2>
            {isVerified && (
              <span className="inline-flex items-center gap-1 rounded-full bg-success-subtle px-2 py-0.5 font-mono text-[10px] font-medium text-success">
                <BadgeCheck className="size-3" aria-hidden="true" />
                Verified Creator
              </span>
            )}
          </div>
          {storeDescription && (
            <p className="mt-1 max-w-2xl text-xs leading-relaxed text-muted-foreground sm:text-sm">
              {storeDescription}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-md border border-border bg-surface-subtle px-2.5 py-1 font-mono text-xs text-muted-foreground tabular-nums">
            {totalApprovedCount}{" "}
            {totalApprovedCount === 1 ? "approved asset" : "approved assets"}
          </span>
          <Link
            href={`/creators/${profile._id}`}
            className={buttonVariants({
              variant: "outline",
              size: "sm",
              className: "h-8 gap-1.5 bg-background text-xs",
            })}
          >
            Open Public Storefront
            <ArrowUpRight className="size-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>

      {approvedProducts.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border bg-surface-subtle/40 px-6 py-10 text-center">
          <Package
            className="size-7 text-muted-foreground/60"
            aria-hidden="true"
          />
          <p className="mt-3 font-heading text-sm font-semibold text-foreground">
            No approved products published yet
          </p>
          <p className="mt-1 max-w-sm text-xs text-muted-foreground">
            Once an Admin approves your submitted digital assets, they appear on
            your public creator storefront and here.
          </p>
          <Link
            href="/dashboard/seller/products/add"
            className={buttonVariants({
              variant: "default",
              size: "sm",
              className:
                "mt-4 h-9 gap-1.5 bg-primary text-xs text-primary-foreground hover:bg-primary-hover",
            })}
          >
            <PlusCircle className="size-3.5" aria-hidden="true" />
            Submit New Product
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {approvedProducts.map((product) => {
              const categoryName = getProductCategoryName(product);
              const { effectivePrice, regularPrice, hasDiscount } =
                getProductPricing(product);

              return (
                <Link
                  key={product._id}
                  href={`/products/${product._id}`}
                  className="group flex flex-col overflow-hidden rounded-lg border border-border bg-background transition-colors hover:border-primary/40"
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-border bg-muted">
                    {product.thumbnail ? (
                      <Image
                        src={product.thumbnail}
                        alt={product.name}
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-muted-foreground">
                        <ImageOff className="size-5" aria-hidden="true" />
                      </div>
                    )}
                    <span className="absolute top-2 left-2 rounded-sm border border-border bg-card/95 px-1.5 py-0.5 font-mono text-[10px] font-medium uppercase text-foreground">
                      {product.fileType}
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col p-3.5">
                    <span className="truncate text-[11px] font-medium text-muted-foreground">
                      {categoryName}
                    </span>
                    <h3 className="mt-1 line-clamp-1 font-heading text-sm font-semibold text-foreground transition-colors group-hover:text-primary">
                      {product.name}
                    </h3>

                    <div className="mt-auto flex items-center justify-between gap-2 border-t border-border/70 pt-2.5 text-xs tabular-nums">
                      <div className="flex items-baseline gap-1.5">
                        <span className="font-semibold text-foreground">
                          {formatPrice(effectivePrice)}
                        </span>
                        {hasDiscount && (
                          <span className="text-[11px] text-muted-foreground line-through">
                            {formatPrice(regularPrice)}
                          </span>
                        )}
                      </div>
                      <div className="inline-flex items-center gap-2 text-muted-foreground">
                        <span>{product.totalSales} sales</span>
                        <span className="inline-flex items-center gap-0.5 text-foreground">
                          <Star
                            className="size-3 fill-warning text-warning"
                            aria-hidden="true"
                          />
                          {product.reviewCount > 0
                            ? product.averageRating.toFixed(1)
                            : "New"}
                        </span>
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>

          {totalApprovedCount > approvedProducts.length && (
            <div className="flex justify-end">
              <Link
                href="/dashboard/seller/products"
                className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
              >
                Manage all products ({totalApprovedCount} approved)
                <ArrowUpRight className="size-3.5" aria-hidden="true" />
              </Link>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
