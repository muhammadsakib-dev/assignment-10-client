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

export default function HomePage() {
  return (
    <main className="flex flex-1 flex-col">
      <HeroSection />
      <CategoryBrowseSection />
      <FeaturedProductsSection />
      <TrendingProductsSection />
      <WhyChooseSection />
      <FeaturedCreatorsSection />
      <CustomerReviewsSection />
      <HowItWorksSection />
    </main>
  );
}
