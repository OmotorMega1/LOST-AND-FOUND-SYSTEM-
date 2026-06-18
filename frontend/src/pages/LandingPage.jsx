import { Navbar } from "@/components/landing/Navbar";
import { Hero } from "@/components/landing/Hero";
import { FashionModes } from "@/components/landing/FashionModes";
import { HowItWorks } from "@/components/landing/HowItWorks";
import { StyleShowcase } from "@/components/landing/StyleShowcase";
import { HorizontalScrollShowcase } from "@/components/landing/HorizontalScrollShowcase";
import { CTASection } from "@/components/landing/CTASection";
import { Footer } from "@/components/landing/Footer";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#FAF7F2] font-body text-[#1A1A2E]" data-testid="landing-page">
      <Navbar />
      <main>
        <Hero />
        <FashionModes />
        <HowItWorks />
        <StyleShowcase />
        <HorizontalScrollShowcase />
        <CTASection />
      </main>
      <Footer />
    </div>
  );
}
