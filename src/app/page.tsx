import {
  CategoryBrowseSection,
  CustomerReviewsSection,
  FeaturedCreatorsSection,
  FeaturedProductsSection,
  HeroSection,
  HowItWorksSection,
  TrendingProductsSection,
  WhyChooseSection,
} from "@/components/home";
import { serverApiFetch } from "@/lib/03-api/server-api";
import type {
  FeaturedCreator,
  FeaturedReviewItem,
  MarketplaceProduct,
  ProductCategoryRef,
} from "@/types";

export const revalidate = 30;

export default async function HomePage() {
  const [
    categoriesRes,
    featuredRes,
    trendingRes,
    creatorsRes,
    reviewsRes,
  ] = await Promise.all([
    serverApiFetch<ProductCategoryRef[]>("/categories", {
      revalidate: 30,
    }).catch(() => null),
    serverApiFetch<MarketplaceProduct[]>("/products/featured", {
      revalidate: 30,
    }).catch(() => null),
    serverApiFetch<MarketplaceProduct[]>("/products/trending", {
      revalidate: 30,
    }).catch(() => null),
    serverApiFetch<FeaturedCreator[]>("/creators/featured", {
      revalidate: 30,
    }).catch(() => null),
    serverApiFetch<FeaturedReviewItem[]>("/reviews/featured", {
      revalidate: 30,
    }).catch(() => null),
  ]);

  return (
    <main className="flex flex-1 flex-col">
      <HeroSection
        initialCategories={categoriesRes?.data}
        initialProducts={featuredRes?.data}
      />
      <CategoryBrowseSection initialCategories={categoriesRes?.data} />
      <FeaturedProductsSection initialProducts={featuredRes?.data} />
      <TrendingProductsSection initialProducts={trendingRes?.data} />
      <WhyChooseSection />
      <FeaturedCreatorsSection initialCreators={creatorsRes?.data} />
      <CustomerReviewsSection initialReviews={reviewsRes?.data} />
      <HowItWorksSection />
    </main>
  );
}
