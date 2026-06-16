import { ArrowRight } from "lucide-react";
import { useWaitlist } from "@/lib/waitlist-context";

export const CTASection = () => {
  const { openModal } = useWaitlist();

  return (
    <section
      id="pricing"
      data-testid="cta-section"
      className="relative py-28 lg:py-40 bg-[#FAF7F2] overflow-hidden"
    >
      {/* Decorative pattern strip */}
      <div
        className="absolute top-0 left-0 right-0 h-px bg-[#1A1A2E]/10"
        aria-hidden="true"
      />
      <div
        className="absolute -top-32 -right-32 w-96 h-96 pattern-ankara opacity-[0.04] text-[#C8852A] pointer-events-none rotate-12"
        aria-hidden="true"
      />
      <div
        className="absolute -bottom-32 -left-32 w-96 h-96 pattern-kente opacity-[0.04] text-[#1A1A2E] pointer-events-none -rotate-12"
        aria-hidden="true"
      />

      <div className="relative max-w-4xl mx-auto px-6 lg:px-10 text-center">
        <div className="inline-flex items-center gap-2 mb-8 justify-center">
          <span className="h-px w-8 bg-[#C8852A]" />
          <span className="text-xs tracking-[0.25em] uppercase text-[#C8852A] font-semibold">
            Ready when you are
          </span>
          <span className="h-px w-8 bg-[#C8852A]" />
        </div>

        <h2
          className="font-display text-5xl md:text-6xl lg:text-7xl xl:text-8xl leading-[0.95] tracking-tight text-[#1A1A2E] font-black"
          data-testid="cta-headline"
        >
          Your style,
          <br />
          <span className="italic text-[#C8852A] font-bold">seen clearly.</span>
        </h2>

        <p className="mt-8 max-w-xl mx-auto text-base md:text-lg leading-relaxed text-[#1A1A2E]/70 font-body">
          Join the waitlist. Be among the first to try on tomorrow&apos;s wardrobe
          — today.
        </p>

        <div className="mt-12 flex flex-col sm:flex-row gap-4 justify-center">
          <button
            onClick={openModal}
            className="inline-flex items-center justify-center gap-2 bg-[#1A1A2E] text-[#FAF7F2] hover:bg-[#C8852A] transition-all duration-300 px-10 py-4 text-sm font-medium tracking-wide group"
            data-testid="cta-primary-button"
          >
            Join the waitlist
            <ArrowRight
              size={16}
              className="transition-transform group-hover:translate-x-1"
            />
          </button>
          <button
            onClick={() => {
              const el = document.querySelector("#fashion-modes");
              if (el) el.scrollIntoView({ behavior: "smooth" });
            }}
            className="inline-flex items-center justify-center gap-2 border border-[#1A1A2E] text-[#1A1A2E] hover:bg-[#1A1A2E] hover:text-[#FAF7F2] transition-all duration-300 px-10 py-4 text-sm font-medium tracking-wide"
            data-testid="cta-secondary-button"
          >
            Explore the modes
          </button>
        </div>
      </div>
    </section>
  );
};
