import {
  AiDiscoverySection,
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
      <AiDiscoverySection />
      <TrendingProductsSection />
      <WhyChooseSection />
      <FeaturedCreatorsSection />
      <CustomerReviewsSection />
      <HowItWorksSection />
    </main>
  );
}
