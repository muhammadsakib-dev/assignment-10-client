import { FeaturedProductsSection, HeroSection } from "@/components/home";

export default function HomePage() {
  return (
    <main className="flex flex-1 flex-col">
      <HeroSection />
      <FeaturedProductsSection />
    </main>
  );
}
