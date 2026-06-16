import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "sonner";
import { Search, ArrowUpRight, Sparkles } from "lucide-react";
import { PageFrame } from "@/components/shared/PageFrame";
import { GarmentVisual } from "@/components/shared/GarmentVisual";
import { apiClient } from "@/lib/api";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const STYLE_FILTERS = [
  { key: "all", label: "All" },
  { key: "Ankara", label: "Ankara" },
  { key: "Aso Ebi", label: "Aso Ebi" },
  { key: "Kente", label: "Kente" },
  { key: "Streetwear", label: "Streetwear" },
  { key: "Luxury", label: "Luxury" },
];

export default function CatalogPage() {
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [style, setStyle] = useState("all");
  const [search, setSearch] = useState("");
  const [debounced, setDebounced] = useState("");

  // Debounce search
  useEffect(() => {
    const t = setTimeout(() => setDebounced(search), 300);
    return () => clearTimeout(t);
  }, [search]);

  useEffect(() => {
    const fetchItems = async () => {
      setLoading(true);
      try {
        const params = {};
        if (style !== "all") params.style = style;
        if (debounced) params.search = debounced;
        const res = await apiClient.get("/garments", { params });
        setItems(res.data.items || []);
      } catch (e) {
        toast.error("Could not load catalog.");
      } finally {
        setLoading(false);
      }
    };
    fetchItems();
  }, [style, debounced]);

  const handleTryOn = (g) => {
    navigate(`/try-on?garment=${g.id}`);
  };

  return (
    <PageFrame contained={false}>
      <section
        className="max-w-7xl mx-auto px-6 lg:px-10 py-10 lg:py-16"
        data-testid="catalog-page"
      >
        {/* Header */}
        <div className="mb-10 lg:mb-14">
          <div className="inline-flex items-center gap-2 mb-4">
            <span className="h-px w-8 bg-[#C8852A]" />
            <span className="text-xs tracking-[0.25em] uppercase text-[#C8852A] font-semibold">
              Garment Catalog
            </span>
          </div>
          <div className="flex items-end flex-wrap gap-6 justify-between">
            <h1
              className="font-display text-4xl md:text-5xl lg:text-6xl font-black tracking-tight leading-[1.05]"
              data-testid="catalog-headline"
            >
              Find your <span className="italic text-[#C8852A]">next look</span>.
            </h1>
            <p className="text-sm text-[#1A1A2E]/65 max-w-sm">
              Curated pieces from African designers and global houses. Tap to
              try any of them on instantly.
            </p>
          </div>
        </div>

        {/* Search + Filters */}
        <div className="mb-8 flex flex-col gap-5">
          <div className="relative">
            <Search
              size={16}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-[#1A1A2E]/50"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search garments…"
              className="w-full bg-transparent border border-[#1A1A2E]/20 pl-11 pr-4 py-3 text-sm focus:outline-none focus:border-[#C8852A] transition-colors"
              data-testid="catalog-search"
            />
          </div>

          <div className="flex flex-wrap gap-2" data-testid="catalog-filters">
            {STYLE_FILTERS.map((s) => (
              <button
                key={s.key}
                onClick={() => setStyle(s.key)}
                className={`px-4 py-2 text-xs font-medium tracking-wide border transition-colors ${
                  style === s.key
                    ? "bg-[#1A1A2E] text-[#FAF7F2] border-[#1A1A2E]"
                    : "bg-transparent text-[#1A1A2E] border-[#1A1A2E]/25 hover:border-[#C8852A] hover:text-[#C8852A]"
                }`}
                data-testid={`catalog-filter-${s.key.replace(/\s/g, "")}`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        {/* Grid */}
        {loading ? (
          <SkeletonGrid />
        ) : items.length === 0 ? (
          <EmptyState />
        ) : (
          <div
            className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6 lg:gap-8"
            data-testid="catalog-grid"
          >
            {items.map((g) => (
              <GarmentCard key={g.id} g={g} onTry={() => handleTryOn(g)} />
            ))}
          </div>
        )}
      </section>
    </PageFrame>
  );
}

const GarmentCard = ({ g, onTry }) => (
  <article
    className="group flex flex-col transition-all duration-300 hover:-translate-y-1"
    data-testid={`catalog-card-${g.id}`}
  >
    <div className="relative overflow-hidden">
      <GarmentVisual garment={g} className="aspect-[3/4]" />
      <div className="absolute top-3 left-3 bg-[#FAF7F2]/95 backdrop-blur-sm px-2.5 py-1 text-[9px] uppercase tracking-[0.2em] font-bold text-[#1A1A2E]">
        {g.style_tag}
      </div>
      <button
        onClick={onTry}
        className="absolute inset-x-0 bottom-0 bg-[#1A1A2E] text-[#FAF7F2] hover:bg-[#C8852A] hover:text-[#1A1A2E] transition-colors translate-y-full group-hover:translate-y-0 duration-300 px-4 py-3 text-xs font-medium tracking-wide flex items-center justify-center gap-2"
        data-testid={`catalog-try-${g.id}`}
      >
        Try this on <Sparkles size={13} />
      </button>
    </div>
    <div className="mt-4 flex items-start justify-between gap-3">
      <div className="min-w-0">
        <h3 className="font-display text-base font-bold leading-tight truncate">
          {g.name}
        </h3>
        <p className="text-xs text-[#1A1A2E]/55 mt-1 truncate">
          by {g.designer_name}
        </p>
      </div>
      <button
        onClick={onTry}
        className="shrink-0 w-8 h-8 flex items-center justify-center border border-[#1A1A2E]/25 hover:border-[#C8852A] hover:text-[#C8852A] transition-colors"
        aria-label="Try on"
      >
        <ArrowUpRight size={14} />
      </button>
    </div>
  </article>
);

const SkeletonGrid = () => (
  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6 lg:gap-8">
    {Array.from({ length: 8 }).map((_, i) => (
      <div key={i}>
        <div className="aspect-[3/4] bg-[#1A1A2E]/8 animate-pulse" />
        <div className="h-4 mt-4 w-3/4 bg-[#1A1A2E]/10 animate-pulse" />
        <div className="h-3 mt-2 w-1/2 bg-[#1A1A2E]/10 animate-pulse" />
      </div>
    ))}
  </div>
);

const EmptyState = () => (
  <div
    className="text-center py-24 border border-dashed border-[#1A1A2E]/20"
    data-testid="catalog-empty"
  >
    <p className="font-display italic text-2xl text-[#1A1A2E]/70">
      Nothing matches that yet.
    </p>
    <p className="text-sm text-[#1A1A2E]/55 mt-2">
      Try a different filter or search term.
    </p>
  </div>
);
