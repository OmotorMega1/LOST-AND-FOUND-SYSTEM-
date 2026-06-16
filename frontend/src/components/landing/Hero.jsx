import { ArrowRight } from "lucide-react";
import { useWaitlist } from "@/lib/waitlist-context";

const STATS = [
  { value: "3s", label: "Avg try-on" },
  { value: "$31B", label: "Market" },
  { value: "50+", label: "Styles" },
];

export const Hero = () => {
  const { openModal } = useWaitlist();

  return (
    <section
      id="top"
      data-testid="hero-section"
      className="relative min-h-screen lg:h-screen w-full overflow-hidden bg-[#1A1A2E]"
    >
      {/* Full-bleed background photo with Ken Burns zoom */}
      <div className="absolute inset-0 overflow-hidden" aria-hidden="true">
        <img
          src="https://images.unsplash.com/photo-1696962678565-bee84e6b9cb6?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA1NzB8MHwxfHNlYXJjaHwzfHxhZnJpY2FuJTIwZmFzaGlvbiUyMHdvbWFufGVufDB8fHx8MTc4MTU5MDkwM3ww&ixlib=rb-4.1.0&q=85"
          alt=""
          className="ken-burns absolute inset-0 w-full h-full object-cover object-[60%_center]"
          data-testid="hero-background-image"
        />

        {/* Dark navy gradient — left opaque, right clear */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(90deg, #1A1A2E 0%, rgba(26,26,46,0.92) 28%, rgba(26,26,46,0.65) 50%, rgba(26,26,46,0.15) 75%, rgba(26,26,46,0) 100%)",
          }}
        />
        {/* Mobile darkening overlay for readability */}
        <div className="absolute inset-0 bg-[#1A1A2E]/65 lg:hidden" />

        {/* Subtle pattern on the photo side */}
        <div className="absolute right-0 top-0 bottom-0 w-1/2 pattern-ankara opacity-[0.05] text-[#FAF7F2] pointer-events-none hidden lg:block" />
      </div>

      {/* Content grid */}
      <div className="relative h-full min-h-screen lg:min-h-0 max-w-7xl mx-auto px-6 lg:px-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center pt-32 pb-20 lg:pt-28 lg:pb-20">
        {/* Left: content */}
        <div className="lg:col-span-7 xl:col-span-6 text-[#FAF7F2]">
          <div
            className="inline-flex items-center gap-2 mb-8 hero-fade-up"
            style={{ animationDelay: "0s" }}
            data-testid="hero-eyebrow"
          >
            <span className="h-px w-8 bg-[#C8852A]" />
            <span className="font-body text-xs tracking-[0.25em] uppercase text-[#C8852A] font-semibold">
              Africa&apos;s first AI fashion-tech platform
            </span>
          </div>

          <h1
            className="font-display text-5xl md:text-6xl lg:text-7xl xl:text-8xl leading-[0.95] tracking-tight font-black hero-fade-up"
            style={{ animationDelay: "0s" }}
            data-testid="hero-headline"
          >
            Wear it before
            <br />
            you{" "}
            <span className="italic font-bold text-[#C8852A]">own it.</span>
          </h1>

          <p
            className="mt-8 max-w-xl text-base md:text-lg leading-relaxed text-[#FAF7F2]/80 font-body hero-fade-up"
            style={{ animationDelay: "0.2s" }}
            data-testid="hero-subtext"
          >
            Upload one photo. Slip into hand-picked Ankara, Kente, Aso Ebi —
            or anything from Zara to luxury houses. Photoreal in seconds.
            Built for African bodies, by Africans.
          </p>

          <div
            className="mt-10 flex flex-col sm:flex-row gap-4 hero-fade-up"
            style={{ animationDelay: "0.5s" }}
          >
            <button
              onClick={openModal}
              className="inline-flex items-center justify-center gap-2 bg-[#C8852A] text-[#1A1A2E] hover:bg-[#FAF7F2] transition-all duration-300 px-8 py-4 text-sm font-medium tracking-wide group"
              data-testid="hero-cta-primary"
            >
              Try it free
              <ArrowRight
                size={16}
                className="transition-transform group-hover:translate-x-1"
              />
            </button>
            <button
              onClick={() => {
                const el = document.querySelector("#how-it-works");
                if (el) el.scrollIntoView({ behavior: "smooth" });
              }}
              className="inline-flex items-center justify-center gap-2 border border-[#FAF7F2]/60 text-[#FAF7F2] hover:bg-[#FAF7F2] hover:text-[#1A1A2E] transition-all duration-300 px-8 py-4 text-sm font-medium tracking-wide"
              data-testid="hero-cta-secondary"
            >
              See how it works
            </button>
          </div>

          {/* Stats bar */}
          <div
            className="mt-14 flex flex-wrap items-center gap-x-8 gap-y-4 border-t border-[#FAF7F2]/15 pt-8 hero-fade-up"
            style={{ animationDelay: "0.7s" }}
            data-testid="hero-stats"
          >
            {STATS.map((stat, i) => (
              <div
                key={i}
                className="flex items-baseline gap-2"
                data-testid={`hero-stat-${i}`}
              >
                <span className="font-display text-3xl md:text-4xl text-[#C8852A] font-black tracking-tight leading-none">
                  {stat.value}
                </span>
                <span className="text-[11px] md:text-xs text-[#FAF7F2]/65 font-body uppercase tracking-[0.18em]">
                  {stat.label}
                </span>
                {i < STATS.length - 1 && (
                  <span
                    className="hidden md:inline-block ml-6 w-1 h-1 rounded-full bg-[#C8852A]/50"
                    aria-hidden="true"
                  />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Right column — intentionally empty on lg+ to let the photo breathe */}
        <div
          className="hidden lg:block lg:col-span-5 xl:col-span-6"
          aria-hidden="true"
        />
      </div>

      {/* Scroll cue */}
      <div
        className="absolute bottom-6 right-8 hidden xl:flex flex-col items-center gap-2 text-[#FAF7F2]/55 hero-fade-up"
        style={{ animationDelay: "0.9s" }}
        aria-hidden="true"
      >
        <span className="text-[10px] uppercase tracking-[0.25em]">Scroll</span>
        <span className="block w-px h-10 bg-gradient-to-b from-[#C8852A] to-transparent" />
      </div>
    </section>
  );
};
