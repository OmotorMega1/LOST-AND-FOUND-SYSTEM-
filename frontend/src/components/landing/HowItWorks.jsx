import { Upload, Shirt, Cpu, Eye } from "lucide-react";

const STEPS = [
  {
    n: "01",
    icon: Upload,
    title: "Upload photo",
    desc: "One clear shot. Front-facing, full-body or half. That's all we need to map your silhouette.",
  },
  {
    n: "02",
    icon: Shirt,
    title: "Choose outfit",
    desc: "Browse Ankara classics, Kente weaves, Zara picks, or remix with CultureBlend™.",
  },
  {
    n: "03",
    icon: Cpu,
    title: "AI processes",
    desc: "Our model drapes fabric to your body in seconds — folds, light, shadow, all in.",
  },
  {
    n: "04",
    icon: Eye,
    title: "See yourself styled",
    desc: "Photoreal try-on. Save, share, or send to a tailor with measurements ready.",
  },
];

export const HowItWorks = () => {
  return (
    <section
      id="how-it-works"
      data-testid="how-it-works-section"
      className="relative py-24 lg:py-32 bg-[#FAF7F2]"
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-10">
        <div className="max-w-3xl mb-16 lg:mb-20">
          <div className="inline-flex items-center gap-2 mb-6">
            <span className="h-px w-8 bg-[#C8852A]" />
            <span className="text-xs tracking-[0.25em] uppercase text-[#C8852A] font-semibold">
              How it works
            </span>
          </div>
          <h2
            className="font-display text-4xl md:text-5xl lg:text-6xl leading-[1.05] font-black tracking-tight text-[#1A1A2E]"
            data-testid="how-it-works-headline"
          >
            Four steps. One{" "}
            <span className="italic text-[#C8852A] font-bold">new you</span>.
          </h2>
        </div>

        <div className="relative grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-px bg-[#1A1A2E]/10">
          {STEPS.map((step, idx) => {
            const Icon = step.icon;
            return (
              <div
                key={step.n}
                className="group relative bg-[#FAF7F2] p-8 lg:p-10 transition-all duration-300 hover:bg-[#1A1A2E] hover:text-[#FAF7F2]"
                data-testid={`how-it-works-step-${idx + 1}`}
              >
                <div className="flex items-start justify-between mb-10">
                  <span className="font-display text-5xl font-black text-[#C8852A] leading-none">
                    {step.n}
                  </span>
                  <div className="w-10 h-10 flex items-center justify-center border border-[#1A1A2E]/20 group-hover:border-[#C8852A] group-hover:text-[#C8852A] transition-colors">
                    <Icon size={18} />
                  </div>
                </div>
                <h3 className="font-display text-xl lg:text-2xl font-bold mb-3 leading-tight">
                  {step.title}
                </h3>
                <p className="text-sm leading-relaxed text-[#1A1A2E]/70 group-hover:text-[#FAF7F2]/70 font-body transition-colors">
                  {step.desc}
                </p>

                {/* Arrow between steps (hidden on mobile/wrap) */}
                {idx < STEPS.length - 1 && (
                  <div className="hidden lg:flex absolute -right-3 top-1/2 -translate-y-1/2 z-10 w-6 h-6 items-center justify-center bg-[#C8852A] text-[#1A1A2E] text-xs">
                    →
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
