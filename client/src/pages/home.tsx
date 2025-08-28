import Navigation from "@/components/navigation";
import HeroSection from "@/components/hero-section";
import StatisticsSection from "@/components/statistics-section";
import ServicesSection from "@/components/services-section";
import SuccessStories from "@/components/success-stories";
import QuickServices from "@/components/quick-services";
import Footer from "@/components/footer";

export default function Home() {
  return (
    <div className="min-h-screen bg-background text-foreground font-korean">
      <Navigation />
      <HeroSection />
      <StatisticsSection />
      <ServicesSection />
      <SuccessStories />
      <QuickServices />
      <Footer />
    </div>
  );
}
