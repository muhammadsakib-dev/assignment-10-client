import { ProductCard, SectionHeading } from "@/components/shared";
import type { MarketplaceProduct } from "@/types";

interface RelatedProductsSectionProps {
  products: MarketplaceProduct[];
  categorySlug?: string;
}

export function RelatedProductsSection({
  products,
  categorySlug,
}: RelatedProductsSectionProps) {
  if (products.length === 0) {
    return null;
  }

  const actionHref = categorySlug
    ? `/explore?category=${encodeURIComponent(categorySlug)}`
    : "/explore";

  return (
    <section
      aria-label="Related digital assets"
      className="border-t border-border pt-10 sm:pt-12"
    >
      <SectionHeading
        eyebrow="Related Assets"
        title="More in this category"
        description="Curated digital resources crafted in the same category."
        actionHref={actionHref}
        actionLabel="Explore category"
      />

      <div className="mt-7 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {products.map((product) => (
          <ProductCard key={product._id} product={product} />
        ))}
      </div>
    </section>
  );
}
