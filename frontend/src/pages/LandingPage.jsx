import { Navbar } from "@/components/landing/Navbar";
import { Hero } from "@/components/landing/Hero";
import { FashionModes } from "@/components/landing/FashionModes";
import { HowItWorks } from "@/components/landing/HowItWorks";
import { StyleShowcase } from "@/components/landing/StyleShowcase";
import { CTASection } from "@/components/landing/CTASection";
import { Footer } from "@/components/landing/Footer";
import { WaitlistModal } from "@/components/landing/WaitlistModal";
import { WaitlistProvider } from "@/lib/waitlist-context";

export default function LandingPage() {
  return (
    <WaitlistProvider>
      <div className="min-h-screen bg-[#FAF7F2] font-body text-[#1A1A2E]" data-testid="landing-page">
        <Navbar />
        <main>
          <Hero />
          <FashionModes />
          <HowItWorks />
          <StyleShowcase />
          <CTASection />
        </main>
        <Footer />
        <WaitlistModal />
      </div>
    </WaitlistProvider>
  );
}
