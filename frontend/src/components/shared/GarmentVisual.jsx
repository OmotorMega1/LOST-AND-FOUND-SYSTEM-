// Visual placeholder for garments that don't have a real photo.
// Uses Ankara/Kente/dots patterns over brand colors.
import { Shirt } from "lucide-react";

export const GarmentVisual = ({ garment, className = "" }) => {
  const { image_url, pattern = "ankara", bg_color = "#C8852A", name, style_tag } = garment || {};

  if (image_url) {
    return (
      <div className={`relative overflow-hidden ${className}`}>
        <img
          src={image_url}
          alt={name}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
        <div
          className={`absolute inset-0 pattern-${pattern} opacity-[0.06] text-white pointer-events-none`}
          aria-hidden="true"
        />
      </div>
    );
  }

  // Pattern-only placeholder
  const isDarkBg = ["#1A1A2E", "#0A0A14"].includes(bg_color);
  const fg = isDarkBg ? "#FAF7F2" : "#1A1A2E";
  const accent = isDarkBg ? "#C8852A" : "#FAF7F2";

  return (
    <div
      className={`relative overflow-hidden flex flex-col items-center justify-center ${className}`}
      style={{ backgroundColor: bg_color }}
    >
      <div
        className={`absolute inset-0 pattern-${pattern} opacity-15`}
        style={{ color: fg }}
        aria-hidden="true"
      />
      <div
        className="absolute inset-0"
        style={{
          background: `linear-gradient(135deg, transparent 50%, ${bg_color}DD 100%)`,
        }}
      />
      <div className="relative flex flex-col items-center gap-3 px-6 text-center transition-transform duration-700 group-hover:scale-105">
        <div
          className="w-12 h-12 flex items-center justify-center border"
          style={{ borderColor: accent, color: accent }}
        >
          <Shirt size={20} />
        </div>
        <div
          className="font-display text-lg font-bold leading-tight"
          style={{ color: fg }}
        >
          {style_tag}
        </div>
      </div>
    </div>
  );
};
