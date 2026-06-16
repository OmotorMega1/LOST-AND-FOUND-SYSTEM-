import { useState } from "react";
import { Sparkles, ArrowRight, Camera, Wand2 } from "lucide-react";
import { useWaitlist } from "@/lib/waitlist-context";

const TABS = [
  { id: "ankara", label: "Ankara" },
  { id: "asoebi", label: "Aso Ebi" },
  { id: "kente", label: "Kente" },
];

const STATS = [
  { value: "3s", label: "Avg. try-on time" },
  { value: "$31B", label: "African fashion market" },
  { value: "50+", label: "Styles & silhouettes" },
];

export const Hero = () => {
  const [activeTab, setActiveTab] = useState("ankara");
  const { openModal } = useWaitlist();

  return (
    <section
      id="top"
      data-testid="hero-section"
      className="relative pt-32 pb-24 lg:pt-40 lg:pb-32 overflow-hidden"
    >
      {/* Background pattern */}
      <div className="absolute inset-0 pointer-events-none">
        <div
          className="absolute top-0 right-0 w-1/2 h-full opacity-[0.04] text-[#1A1A2E] pattern-dots"
          aria-hidden="true"
        />
      </div>

      <div className="relative max-w-7xl mx-auto px-6 lg:px-10 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
        {/* Left: Content */}
        <div className="lg:col-span-7 fade-up">
          <div
            className="inline-flex items-center gap-2 mb-8"
            data-testid="hero-eyebrow"
          >
            <span className="h-px w-8 bg-[#C8852A]" />
            <span className="font-body text-xs tracking-[0.25em] uppercase text-[#C8852A] font-semibold">
              Africa&apos;s first AI fashion-tech platform
            </span>
          </div>

          <h1
            className="font-display text-5xl md:text-6xl lg:text-7xl xl:text-8xl leading-[0.95] tracking-tight text-[#1A1A2E] font-black"
            data-testid="hero-headline"
          >
            Wear it before
            <br />
            you{" "}
            <span className="italic font-bold text-[#C8852A]">own it.</span>
          </h1>

          <p
            className="mt-8 max-w-xl text-base md:text-lg leading-relaxed text-[#1A1A2E]/75 font-body"
            data-testid="hero-subtext"
          >
            Upload one photo. Slip into hand-picked Ankara, Kente, Aso Ebi —
            or anything from Zara to luxury houses. Photoreal in seconds.
            Built for African bodies, by Africans.
          </p>

          <div className="mt-10 flex flex-col sm:flex-row gap-4">
            <button
              onClick={openModal}
              className="inline-flex items-center justify-center gap-2 bg-[#1A1A2E] text-[#FAF7F2] hover:bg-[#C8852A] transition-all duration-300 px-8 py-4 text-sm font-medium tracking-wide group"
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
              className="inline-flex items-center justify-center gap-2 border border-[#1A1A2E] text-[#1A1A2E] hover:bg-[#1A1A2E] hover:text-[#FAF7F2] transition-all duration-300 px-8 py-4 text-sm font-medium tracking-wide"
              data-testid="hero-cta-secondary"
            >
              See how it works
            </button>
          </div>

          {/* Stats */}
          <div
            className="mt-14 grid grid-cols-3 gap-6 max-w-xl border-t border-[#1A1A2E]/15 pt-8"
            data-testid="hero-stats"
          >
            {STATS.map((stat, i) => (
              <div key={i} data-testid={`hero-stat-${i}`}>
                <div className="font-display text-3xl md:text-4xl text-[#1A1A2E] font-black tracking-tight">
                  {stat.value}
                </div>
                <div className="mt-1 text-xs text-[#1A1A2E]/60 font-body uppercase tracking-wider">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Mock Try-On UI */}
        <div className="lg:col-span-5 fade-up" data-testid="hero-tryon-card">
          <MockTryOn activeTab={activeTab} setActiveTab={setActiveTab} />
        </div>
      </div>
    </section>
  );
};

const MockTryOn = ({ activeTab, setActiveTab }) => {
  return (
    <div className="relative">
      {/* Gold offset shape behind */}
      <div className="absolute -top-4 -left-4 w-full h-full bg-[#C8852A] -z-10" />

      {/* Main card */}
      <div className="relative bg-[#FAF7F2] border border-[#1A1A2E]/15 shadow-2xl shadow-[#1A1A2E]/10">
        {/* Top bar */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#1A1A2E]/10">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-[#E84545]" />
            <div className="w-2 h-2 rounded-full bg-[#C8852A]" />
            <div className="w-2 h-2 rounded-full bg-[#1A1A2E]" />
          </div>
          <div className="font-body text-[10px] uppercase tracking-[0.2em] text-[#1A1A2E]/50">
            StellarStyle · Live preview
          </div>
        </div>

        {/* Image area */}
        <div className="relative aspect-[4/5] overflow-hidden bg-[#1A1A2E]">
          <img
            src="https://images.unsplash.com/photo-1696962678565-bee84e6b9cb6?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA1NzB8MHwxfHNlYXJjaHwzfHxhZnJpY2FuJTIwZmFzaGlvbiUyMHdvbWFufGVufDB8fHx8MTc4MTU5MDkwM3ww&ixlib=rb-4.1.0&q=85"
            alt="Model wearing Ankara dress"
            className="w-full h-full object-cover"
          />
          {/* Subtle pattern overlay */}
          <div className="absolute inset-0 pattern-ankara opacity-[0.06] text-white pointer-events-none" />

          {/* Floating "AI processed" badge */}
          <div className="absolute top-4 left-4 inline-flex items-center gap-1.5 bg-[#FAF7F2]/95 backdrop-blur-sm px-3 py-1.5 text-[10px] uppercase tracking-[0.15em] font-semibold text-[#1A1A2E]">
            <Sparkles size={11} className="text-[#C8852A]" />
            AI Generated
          </div>

          {/* Style chip */}
          <div className="absolute top-4 right-4 bg-[#C8852A] text-[#FAF7F2] px-3 py-1.5 text-[10px] uppercase tracking-[0.15em] font-semibold">
            #{activeTab === "ankara" ? "001" : activeTab === "asoebi" ? "024" : "017"}
          </div>

          {/* Bottom info strip */}
          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-[#1A1A2E] via-[#1A1A2E]/80 to-transparent p-5 pt-12">
            <div className="flex items-end justify-between">
              <div>
                <div className="font-display italic text-[#FAF7F2]/70 text-xs">
                  Now wearing
                </div>
                <div className="font-display text-[#FAF7F2] text-xl font-semibold mt-0.5 capitalize">
                  {TABS.find((t) => t.id === activeTab)?.label} Royale
                </div>
              </div>
              <div className="text-[10px] font-body text-[#C8852A] tracking-widest uppercase">
                ● Live
              </div>
            </div>
          </div>
        </div>

        {/* Tab selector */}
        <div className="p-4 border-t border-[#1A1A2E]/10">
          <div className="text-[10px] uppercase tracking-[0.2em] text-[#1A1A2E]/50 font-semibold mb-3">
            Garment selector
          </div>
          <div className="flex gap-2" role="tablist" data-testid="hero-tabs">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                role="tab"
                aria-selected={activeTab === tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 px-3 py-2.5 text-xs font-medium tracking-wide transition-all duration-200 ${
                  activeTab === tab.id
                    ? "bg-[#1A1A2E] text-[#FAF7F2]"
                    : "bg-[#FAF7F2] text-[#1A1A2E] border border-[#1A1A2E]/15 hover:border-[#C8852A]"
                }`}
                data-testid={`hero-tab-${tab.id}`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Floating helper badges */}
      <div className="hidden md:flex absolute -right-6 top-1/3 bg-[#FAF7F2] border border-[#1A1A2E]/15 shadow-xl px-4 py-3 items-center gap-2">
        <Camera size={14} className="text-[#C8852A]" />
        <span className="text-xs font-medium text-[#1A1A2E]">1 photo</span>
      </div>
      <div className="hidden md:flex absolute -left-6 bottom-1/4 bg-[#1A1A2E] text-[#FAF7F2] px-4 py-3 items-center gap-2">
        <Wand2 size={14} className="text-[#C8852A]" />
        <span className="text-xs font-medium">3 sec output</span>
      </div>
    </div>
  );
};
