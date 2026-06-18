import { useRef, useEffect, useState } from "react";
import { ArrowUpRight } from "lucide-react";

const CITIES = [
  {
    n: "01",
    city: "Lagos",
    country: "Nigeria",
    style: "Ankara Power",
    quote: "Bold prints. Sun-soaked silhouettes.",
    image:
      "https://images.unsplash.com/photo-1696962678565-bee84e6b9cb6?crop=entropy&cs=srgb&fm=jpg&w=900&q=80",
    bg: "#C8852A",
    text: "#1A1A2E",
    pattern: "pattern-ankara",
  },
  {
    n: "02",
    city: "Accra",
    country: "Ghana",
    style: "Kente Royalty",
    quote: "Woven heritage. Living color.",
    image:
      "https://images.unsplash.com/photo-1660695828374-4ff51ac9df5d?crop=entropy&cs=srgb&fm=jpg&w=900&q=80",
    bg: "#1A1A2E",
    text: "#FAF7F2",
    pattern: "pattern-kente",
  },
  {
    n: "03",
    city: "Nairobi",
    country: "Kenya",
    style: "Tribal Modern",
    quote: "Maasai craft, runway grammar.",
    image: null,
    bg: "#E84545",
    text: "#FAF7F2",
    pattern: "pattern-dots",
  },
  {
    n: "04",
    city: "Owambe",
    country: "Yoruba",
    style: "Aso Ebi Gala",
    quote: "One fabric. Many futures.",
    image:
      "https://images.unsplash.com/photo-1612659513025-fe37f67574d6?crop=entropy&cs=srgb&fm=jpg&w=900&q=80",
    bg: "#1A1A2E",
    text: "#FAF7F2",
    pattern: "pattern-ankara",
  },
  {
    n: "05",
    city: "Paris",
    country: "France",
    style: "Couture House",
    quote: "Tradition tailored to last.",
    image: null,
    bg: "#0A0A14",
    text: "#C8852A",
    pattern: "pattern-kente",
  },
  {
    n: "06",
    city: "Tokyo",
    country: "Japan",
    style: "Street Future",
    quote: "Diaspora drip. Global grammar.",
    image: null,
    bg: "#C8852A",
    text: "#1A1A2E",
    pattern: "pattern-dots",
  },
];

export const HorizontalScrollShowcase = () => {
  const wrapperRef = useRef(null);
  const trackRef = useRef(null);
  const [progress, setProgress] = useState(0);
  const [maxTranslate, setMaxTranslate] = useState(0);

  // Measure max translation (track width − viewport width)
  useEffect(() => {
    const measure = () => {
      const track = trackRef.current;
      if (!track) return;
      const overflow = track.scrollWidth - window.innerWidth;
      setMaxTranslate(Math.max(0, overflow));
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  // Map vertical scroll progress within the wrapper → progress 0..1
  useEffect(() => {
    let rafId = 0;
    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        const wrapper = wrapperRef.current;
        if (!wrapper) return;
        const rect = wrapper.getBoundingClientRect();
        const totalScroll = wrapper.offsetHeight - window.innerHeight;
        if (totalScroll <= 0) {
          setProgress(0);
          return;
        }
        const scrolled = Math.max(0, -rect.top);
        const p = Math.min(1, Math.max(0, scrolled / totalScroll));
        setProgress(p);
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <>
      {/* Desktop: sticky horizontal scroll */}
      <section
        ref={wrapperRef}
        id="around-the-world"
        data-testid="horizontal-scroll-section"
        className="hidden lg:block relative bg-[#FAF7F2]"
        style={{ height: `${CITIES.length * 70}vh` }}
        aria-label="Worn around the world showcase"
      >
        <div className="sticky top-0 h-screen overflow-hidden flex flex-col">
          {/* Header */}
          <div className="pt-28 pb-6 px-10">
            <div className="max-w-7xl mx-auto flex items-end justify-between gap-10">
              <div>
                <div className="inline-flex items-center gap-2 mb-5">
                  <span className="h-px w-8 bg-[#C8852A]" />
                  <span className="text-xs tracking-[0.25em] uppercase text-[#C8852A] font-semibold">
                    Worn around the world
                  </span>
                </div>
                <h2
                  className="font-display text-5xl lg:text-6xl xl:text-7xl leading-[1.02] font-black tracking-tight text-[#1A1A2E]"
                  data-testid="horizontal-scroll-headline"
                >
                  Six cities. One{" "}
                  <span className="italic text-[#C8852A]">silhouette engine</span>.
                </h2>
              </div>
              <div className="hidden xl:flex flex-col items-end gap-2 mb-2 text-[#1A1A2E]/55">
                <span className="text-[10px] uppercase tracking-[0.25em]">
                  Scroll to explore
                </span>
                <span className="text-3xl font-display font-black text-[#C8852A] tabular-nums">
                  {String(
                    Math.min(
                      CITIES.length,
                      Math.floor(progress * CITIES.length) + 1
                    )
                  ).padStart(2, "0")}
                  <span className="text-[#1A1A2E]/30"> / {CITIES.length}</span>
                </span>
              </div>
            </div>
          </div>

          {/* Horizontal track */}
          <div className="flex-1 flex items-center">
            <div
              ref={trackRef}
              className="flex items-center gap-8 px-10 will-change-transform"
              style={{
                transform: `translate3d(-${progress * maxTranslate}px, 0, 0)`,
                transition: "transform 80ms linear",
              }}
            >
              {CITIES.map((c, idx) => (
                <CityCard key={c.n} city={c} idx={idx} />
              ))}
            </div>
          </div>

          {/* Progress bar */}
          <div className="px-10 pb-8">
            <div className="max-w-7xl mx-auto">
              <div
                className="h-px w-full bg-[#1A1A2E]/15 overflow-hidden"
                data-testid="horizontal-scroll-progress"
              >
                <div
                  className="h-full bg-[#C8852A] origin-left transition-transform duration-100"
                  style={{ transform: `scaleX(${progress})` }}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Mobile / tablet: native swipe carousel */}
      <section
        className="lg:hidden relative bg-[#FAF7F2] py-20 overflow-hidden"
        data-testid="horizontal-scroll-mobile"
      >
        <div className="px-6 mb-10">
          <div className="inline-flex items-center gap-2 mb-5">
            <span className="h-px w-8 bg-[#C8852A]" />
            <span className="text-xs tracking-[0.25em] uppercase text-[#C8852A] font-semibold">
              Worn around the world
            </span>
          </div>
          <h2 className="font-display text-4xl md:text-5xl leading-[1.05] font-black tracking-tight text-[#1A1A2E]">
            Six cities. One{" "}
            <span className="italic text-[#C8852A]">silhouette engine</span>.
          </h2>
        </div>
        <div
          className="flex gap-5 overflow-x-auto snap-x snap-mandatory pb-6 px-6 scrollbar-thin"
          style={{ scrollbarWidth: "none" }}
        >
          {CITIES.map((c, idx) => (
            <div key={c.n} className="shrink-0 snap-start w-[78vw] max-w-[420px]">
              <CityCard city={c} idx={idx} mobile />
            </div>
          ))}
        </div>
      </section>
    </>
  );
};

const CityCard = ({ city, idx, mobile = false }) => {
  const dimensionClass = mobile
    ? "w-full aspect-[3/4]"
    : "w-[clamp(320px,28vw,440px)] aspect-[3/4]";
  return (
    <article
      className={`relative overflow-hidden group ${dimensionClass}`}
      style={{ backgroundColor: city.bg }}
      data-testid={`city-card-${idx}`}
    >
      {/* Background image */}
      {city.image && (
        <img
          src={city.image}
          alt={`${city.style} in ${city.city}`}
          className="absolute inset-0 w-full h-full object-cover opacity-70 group-hover:opacity-90 transition-opacity duration-500"
          loading="lazy"
        />
      )}

      {/* Pattern overlay */}
      <div
        className={`absolute inset-0 ${city.pattern} opacity-[0.12] pointer-events-none`}
        style={{ color: city.text }}
        aria-hidden="true"
      />

      {/* Vignette */}
      <div
        className="absolute inset-0"
        style={{
          background: `linear-gradient(to top, ${city.bg} 5%, ${city.bg}cc 35%, transparent 70%)`,
        }}
        aria-hidden="true"
      />

      {/* Number top-left */}
      <div
        className="absolute top-5 left-5 font-display text-2xl font-black"
        style={{ color: city.text, opacity: 0.85 }}
      >
        {city.n}
      </div>

      {/* Arrow top-right */}
      <div
        className="absolute top-5 right-5 w-10 h-10 flex items-center justify-center border transition-transform duration-300 group-hover:rotate-45"
        style={{ borderColor: city.text, color: city.text }}
      >
        <ArrowUpRight size={15} />
      </div>

      {/* Bottom content */}
      <div
        className="absolute inset-x-0 bottom-0 p-7"
        style={{ color: city.text }}
      >
        <div className="text-[10px] uppercase tracking-[0.25em] opacity-70 mb-2">
          {city.country}
        </div>
        <h3 className="font-display text-4xl lg:text-5xl font-black leading-[0.95] tracking-tight">
          {city.city}
        </h3>
        <div className="mt-3 inline-block px-2 py-1 text-[10px] uppercase tracking-[0.2em] font-bold"
             style={{ backgroundColor: city.text, color: city.bg }}>
          {city.style}
        </div>
        <p
          className="mt-4 font-display italic text-sm opacity-90 leading-snug max-w-[18ch]"
        >
          {city.quote}
        </p>
      </div>
    </article>
  );
};
