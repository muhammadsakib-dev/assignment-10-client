import {
  ArrowUpRight,
  BadgeCheck,
  Calendar,
  Package,
  PackageOpen,
  User,
} from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductCard } from "@/components/shared";
import { buttonVariants } from "@/components/ui/button";
import { ApiClientError } from "@/lib/api";
import { serverApiFetch } from "@/lib/server-api";
import type { PublicCreatorProfileData } from "@/types";

const OBJECT_ID_PATTERN = /^[a-fA-F0-9]{24}$/;

interface CreatorPageProps {
  params: Promise<{ id: string }>;
}

function formatJoinedDate(dateInput?: string): string {
  if (!dateInput) return "PixelMart Creator";
  const parsed = new Date(dateInput);
  if (Number.isNaN(parsed.getTime())) return "PixelMart Creator";
  return `Joined ${new Intl.DateTimeFormat("en-US", {
    month: "short",
    year: "numeric",
  }).format(parsed)}`;
}

export async function generateMetadata({
  params,
}: CreatorPageProps): Promise<Metadata> {
  const { id } = await params;
  if (!OBJECT_ID_PATTERN.test(id)) {
    return { title: "Creator Not Found — PixelMart" };
  }

  try {
    const { data } = await serverApiFetch<PublicCreatorProfileData>(
      `/creators/${id}`,
    );
    const displayName =
      data.seller.sellerApplication?.storeName || data.seller.name;
    return {
      title: `${displayName} — Creator Storefront — PixelMart`,
      description:
        data.seller.sellerApplication?.storeDescription ||
        data.seller.bio ||
        `Browse approved digital assets by ${displayName} on PixelMart.`,
    };
  } catch {
    return { title: "Creator Not Found — PixelMart" };
  }
}

export default async function CreatorStorefrontPage({
  params,
}: CreatorPageProps) {
  const { id } = await params;
  if (!OBJECT_ID_PATTERN.test(id)) {
    notFound();
  }

  let data: PublicCreatorProfileData;
  try {
    const res = await serverApiFetch<PublicCreatorProfileData>(
      `/creators/${id}`,
    );
    data = res.data;
  } catch (error) {
    if (
      error instanceof ApiClientError &&
      (error.statusCode === 404 || error.statusCode === 400)
    ) {
      notFound();
    }
    throw error;
  }

  const { seller, products } = data;
  const storeName = seller.sellerApplication?.storeName || seller.name;
  const isVerified = seller.sellerVerification?.status === "verified";
  const description = seller.sellerApplication?.storeDescription || seller.bio;
  const portfolioUrl = seller.sellerApplication?.portfolioUrl;

  return (
    <div>
      {/* Creator Header Band */}
      <section className="border-b border-border bg-surface-subtle/50">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="flex items-start gap-4 sm:items-center">
              <div className="relative flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-card sm:size-20">
                {seller.image ? (
                  <Image
                    src={seller.image}
                    alt={storeName}
                    fill
                    sizes="80px"
                    className="object-cover"
                  />
                ) : (
                  <User
                    className="size-8 text-muted-foreground"
                    aria-hidden="true"
                  />
                )}
              </div>

              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="font-heading text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                    {storeName}
                  </h1>
                  {isVerified && (
                    <span className="inline-flex items-center gap-1 rounded-sm bg-success-subtle px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-success">
                      <BadgeCheck className="size-3.5" aria-hidden="true" />
                      Verified Studio
                    </span>
                  )}
                </div>

                {seller.sellerApplication?.storeName &&
                  seller.sellerApplication.storeName !== seller.name && (
                    <p className="mt-0.5 text-xs font-medium text-muted-foreground">
                      Created by {seller.name}
                    </p>
                  )}

                {description && (
                  <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
                    {description}
                  </p>
                )}

                <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-muted-foreground tabular-nums">
                  <span className="inline-flex items-center gap-1.5">
                    <Package
                      className="size-3.5 text-primary"
                      aria-hidden="true"
                    />
                    <strong className="font-semibold text-foreground">
                      {products.length}
                    </strong>{" "}
                    published {products.length === 1 ? "asset" : "assets"}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar
                      className="size-3.5 text-primary"
                      aria-hidden="true"
                    />
                    <span>{formatJoinedDate(seller.createdAt)}</span>
                  </span>
                </div>
              </div>
            </div>

            {portfolioUrl && (
              <a
                href={portfolioUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonVariants({
                  variant: "outline",
                  size: "sm",
                  className: "h-9 w-fit shrink-0 gap-1.5 bg-card text-xs",
                })}
              >
                <span>Visit Portfolio</span>
                <ArrowUpRight className="size-3.5" aria-hidden="true" />
              </a>
            )}
          </div>
        </div>
      </section>

      {/* Published Catalog Grid */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
        <div className="mb-6 flex items-center justify-between gap-4">
          <h2 className="font-heading text-xl font-semibold tracking-tight text-foreground">
            Published Digital Assets
          </h2>
          <Link
            href="/explore"
            className="text-xs font-medium text-primary underline-offset-4 hover:underline"
          >
            Browse full marketplace
          </Link>
        </div>

        {products.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border bg-surface-subtle/40 px-6 py-16 text-center">
            <PackageOpen
              className="size-8 text-muted-foreground/60"
              aria-hidden="true"
            />
            <p className="mt-3 font-heading text-base font-semibold text-foreground">
              No published assets yet
            </p>
            <p className="mt-1 max-w-sm text-xs text-muted-foreground">
              Approved digital assets released by {storeName} will appear here.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
