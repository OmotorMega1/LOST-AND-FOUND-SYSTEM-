import { Globe, Sparkles, Crown } from "lucide-react";

const MODES = [
  {
    id: "african",
    icon: Crown,
    title: "African Fashion Mode",
    description:
      "Hand-curated traditional silhouettes — from Lagos market Ankara to Accra Kente weaves and Yoruba Aso Ebi.",
    chips: ["Ankara", "Kente", "Aso Ebi"],
    accent: false,
    pattern: "pattern-ankara",
  },
  {
    id: "global",
    icon: Globe,
    title: "Global Fashion Mode",
    description:
      "Plug-and-play wardrobes from streetwear staples to luxury houses. Try Zara, Off-White, Dior — all in one frame.",
    chips: ["Streetwear", "Luxury", "Zara"],
    accent: false,
    pattern: "pattern-dots",
  },
  {
    id: "blend",
    icon: Sparkles,
    title: "CultureBlend Mode™",
    description:
      "Proprietary fusion engine. Pair an Ankara wrap-top with cargo pants. Kente blazer over a slip dress. Your culture, your remix.",
    chips: ["Proprietary"],
    accent: true,
    pattern: "pattern-kente",
  },
];

export const FashionModes = () => {
  return (
    <section
      id="fashion-modes"
      data-testid="fashion-modes-section"
      className="relative bg-[#1A1A2E] text-[#FAF7F2] py-24 lg:py-32 overflow-hidden"
    >
      {/* Subtle bg pattern */}
      <div
        className="absolute inset-0 pattern-dots opacity-[0.04] text-[#C8852A] pointer-events-none"
        aria-hidden="true"
      />

      <div className="relative max-w-7xl mx-auto px-6 lg:px-10">
        <div className="max-w-3xl mb-16 lg:mb-20">
          <div className="inline-flex items-center gap-2 mb-6">
            <span className="h-px w-8 bg-[#C8852A]" />
            <span className="text-xs tracking-[0.25em] uppercase text-[#C8852A] font-semibold">
              Three modes. One wardrobe.
            </span>
          </div>
          <h2
            className="font-display text-4xl md:text-5xl lg:text-6xl leading-[1.05] font-black tracking-tight"
            data-testid="fashion-modes-headline"
          >
            Fashion modes for
            <br />
            every <span className="italic text-[#C8852A] font-bold">version</span> of you.
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
          {MODES.map((mode) => (
            <ModeCard key={mode.id} mode={mode} />
          ))}
        </div>
      </div>
    </section>
  );
};

const ModeCard = ({ mode }) => {
  const Icon = mode.icon;
  return (
    <article
      className={`group relative p-8 lg:p-10 border transition-all duration-300 hover:-translate-y-1 ${
        mode.accent
          ? "bg-[#1A1A2E] border-[#C8852A]/60 shadow-[0_0_0_1px_#C8852A40_inset]"
          : "bg-[#1A1A2E] border-[#FAF7F2]/10 hover:border-[#C8852A]/50"
      }`}
      data-testid={`fashion-mode-card-${mode.id}`}
    >
      {/* Pattern overlay */}
      <div
        className={`absolute inset-0 ${mode.pattern} opacity-[0.05] text-[#C8852A] pointer-events-none`}
        aria-hidden="true"
      />

      {/* Proprietary ribbon */}
      {mode.accent && (
        <div className="absolute top-0 right-0 bg-[#C8852A] text-[#1A1A2E] text-[9px] uppercase tracking-[0.2em] font-bold px-3 py-1.5">
          Proprietary
        </div>
      )}

      <div className="relative">
        <div
          className={`inline-flex w-12 h-12 items-center justify-center mb-8 ${
            mode.accent
              ? "bg-[#C8852A] text-[#1A1A2E]"
              : "bg-[#FAF7F2]/5 text-[#C8852A] border border-[#C8852A]/30"
          }`}
        >
          <Icon size={20} />
        </div>

        <h3 className="font-display text-2xl lg:text-3xl font-bold mb-4 leading-tight">
          {mode.title}
        </h3>

        <p className="text-sm leading-relaxed text-[#FAF7F2]/70 mb-8 font-body">
          {mode.description}
        </p>

        <div className="flex flex-wrap gap-2">
          {mode.chips.map((chip) => (
            <span
              key={chip}
              className={`px-3 py-1 text-[10px] uppercase tracking-[0.15em] font-semibold ${
                mode.accent
                  ? "bg-[#C8852A] text-[#1A1A2E]"
                  : "border border-[#FAF7F2]/20 text-[#FAF7F2]/80"
              }`}
            >
              {chip}
            </span>
          ))}
        </div>
      </div>
    </article>
  );
};
