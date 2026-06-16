import { ArrowUpRight } from "lucide-react";

const SHOWCASE = [
  {
    id: "ankara",
    label: "Ankara Power",
    sub: "Bold prints. Bolder women.",
    bg: "#C8852A",
    text: "#1A1A2E",
    pattern: "pattern-ankara",
    image:
      "https://images.unsplash.com/photo-1713845784497-fe3d7ed176d8?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDQ2NDF8MHwxfHNlYXJjaHwzfHxhZnJpY2FuJTIwZmFzaGlvbiUyMG1vZGVsfGVufDB8fHx8MTc4MTU5MDkwM3ww&ixlib=rb-4.1.0&q=85",
    tag: "Tradition",
  },
  {
    id: "kente",
    label: "Kente Royalty",
    sub: "Woven heritage, reimagined.",
    bg: "#1A1A2E",
    text: "#FAF7F2",
    pattern: "pattern-kente",
    image:
      "https://images.unsplash.com/photo-1660695828374-4ff51ac9df5d?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjY2NjV8MHwxfHNlYXJjaHwyfHxrZW50ZSUyMGZhYnJpYyUyMHBhdHRlcm58ZW58MHx8fHwxNzgxNTkwOTAzfDA&ixlib=rb-4.1.0&q=85",
    tag: "Royalty",
  },
  {
    id: "blend",
    label: "CultureBlend™",
    sub: "African roots. Global runway.",
    bg: "#E84545",
    text: "#FAF7F2",
    pattern: "pattern-dots",
    image:
      "https://images.unsplash.com/photo-1612659513025-fe37f67574d6?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDQ2NDF8MHwxfHNlYXJjaHwyfHxhZnJpY2FuJTIwZmFzaGlvbiUyMG1vZGVsfGVufDB8fHx8MTc4MTU5MDkwM3ww&ixlib=rb-4.1.0&q=85",
    tag: "Fusion",
  },
];

export const StyleShowcase = () => {
  return (
    <section
      id="designers"
      data-testid="style-showcase-section"
      className="relative py-24 lg:py-32 bg-[#FAF7F2]"
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-10">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-16 lg:mb-20">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 mb-6">
              <span className="h-px w-8 bg-[#C8852A]" />
              <span className="text-xs tracking-[0.25em] uppercase text-[#C8852A] font-semibold">
                Style showcase
              </span>
            </div>
            <h2
              className="font-display text-4xl md:text-5xl lg:text-6xl leading-[1.05] font-black tracking-tight text-[#1A1A2E]"
              data-testid="style-showcase-headline"
            >
              Three signature{" "}
              <span className="italic text-[#C8852A] font-bold">looks</span>.
            </h2>
          </div>
          <p className="text-sm md:text-base text-[#1A1A2E]/70 max-w-sm font-body leading-relaxed">
            A peek at what your wardrobe could feel like. Each look fully
            customisable by designers and stylists on the platform.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
          {SHOWCASE.map((item) => (
            <ShowcaseCard key={item.id} item={item} />
          ))}
        </div>
      </div>
    </section>
  );
};

const ShowcaseCard = ({ item }) => {
  return (
    <article
      className="group relative overflow-hidden aspect-[3/4] transition-all duration-500 hover:-translate-y-1 cursor-pointer"
      style={{ backgroundColor: item.bg }}
      data-testid={`showcase-card-${item.id}`}
    >
      {/* Background image with blend */}
      <div className="absolute inset-0">
        <img
          src={item.image}
          alt={item.label}
          className="w-full h-full object-cover opacity-60 group-hover:opacity-80 transition-opacity duration-500"
        />
        <div
          className="absolute inset-0"
          style={{
            background: `linear-gradient(to top, ${item.bg} 5%, ${item.bg}cc 35%, transparent 75%)`,
          }}
        />
      </div>

      {/* Pattern overlay */}
      <div
        className={`absolute inset-0 ${item.pattern} opacity-10 pointer-events-none`}
        style={{ color: item.text }}
        aria-hidden="true"
      />

      {/* Top tag */}
      <div
        className="absolute top-6 left-6 px-3 py-1 text-[10px] uppercase tracking-[0.2em] font-bold"
        style={{ backgroundColor: item.text, color: item.bg }}
      >
        {item.tag}
      </div>

      {/* Arrow */}
      <div
        className="absolute top-6 right-6 w-10 h-10 flex items-center justify-center border transition-transform group-hover:rotate-45"
        style={{ borderColor: item.text, color: item.text }}
      >
        <ArrowUpRight size={16} />
      </div>

      {/* Bottom content */}
      <div className="absolute bottom-0 left-0 right-0 p-8" style={{ color: item.text }}>
        <h3 className="font-display text-3xl lg:text-4xl font-black leading-tight mb-2">
          {item.label}
        </h3>
        <p className="font-display italic text-base opacity-85">{item.sub}</p>
      </div>
    </article>
  );
};
