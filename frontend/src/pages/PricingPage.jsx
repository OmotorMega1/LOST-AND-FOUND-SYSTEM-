import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { Check, Sparkles, Loader2, ArrowRight } from "lucide-react";
import { PageFrame } from "@/components/shared/PageFrame";
import { apiClient } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";

const TIER_ORDER = ["studio", "atelier", "house"];

export default function PricingPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [tiers, setTiers] = useState(null);
  const [busyTier, setBusyTier] = useState(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await apiClient.get("/billing/tiers");
        if (!cancelled) setTiers(res.data.tiers);
      } catch (e) {
        toast.error("Could not load pricing.");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleSelect = async (tierKey) => {
    if (!user) {
      toast.message("Please sign in first.");
      navigate("/login?tab=designer");
      return;
    }
    if (user.tier === tierKey) {
      toast.success("You're already on this plan.");
      return;
    }
    setBusyTier(tierKey);
    try {
      const res = await apiClient.post("/billing/checkout", {
        package_id: tierKey,
        origin_url: window.location.origin,
      });
      if (res.data?.url) {
        window.location.href = res.data.url;
      } else {
        toast.error("Could not start checkout.");
      }
    } catch (e) {
      const detail = e?.response?.data?.detail || "Could not start checkout.";
      toast.error(typeof detail === "string" ? detail : "Could not start checkout.");
    } finally {
      setBusyTier(null);
    }
  };

  return (
    <PageFrame contained={false}>
      <section
        className="max-w-7xl mx-auto px-6 lg:px-10 py-10 lg:py-16"
        data-testid="pricing-page"
      >
        <div className="text-center max-w-3xl mx-auto mb-14">
          <div className="inline-flex items-center gap-2 mb-5 justify-center">
            <span className="h-px w-8 bg-[#C8852A]" />
            <span className="text-xs tracking-[0.25em] uppercase text-[#C8852A] font-semibold">
              Designer plans
            </span>
            <span className="h-px w-8 bg-[#C8852A]" />
          </div>
          <h1 className="font-display text-4xl md:text-5xl lg:text-6xl font-black tracking-tight leading-[1.05]">
            Pricing that <span className="italic text-[#C8852A]">scales</span> with you.
          </h1>
          <p className="mt-5 text-sm md:text-base text-[#1A1A2E]/65">
            Start free. Upgrade when your customers start trying on faster than you can sketch.
          </p>
        </div>

        {!tiers ? (
          <div className="flex justify-center py-12">
            <Loader2 size={24} className="animate-spin text-[#C8852A]" />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-px bg-[#1A1A2E]/15">
            {TIER_ORDER.map((key, idx) => {
              const t = tiers[key];
              if (!t) return null;
              const isFeatured = key === "atelier";
              const isCurrent = user?.tier === key;
              return (
                <div
                  key={key}
                  className={`relative p-8 lg:p-10 ${
                    isFeatured ? "bg-[#1A1A2E] text-[#FAF7F2]" : "bg-[#FAF7F2] text-[#1A1A2E]"
                  }`}
                  data-testid={`tier-card-${key}`}
                >
                  {isFeatured && (
                    <div className="absolute top-0 right-0 bg-[#C8852A] text-[#1A1A2E] text-[9px] uppercase tracking-[0.2em] font-bold px-3 py-1.5">
                      Most popular
                    </div>
                  )}
                  {isCurrent && (
                    <div className="absolute top-0 left-0 bg-[#C8852A] text-[#1A1A2E] text-[9px] uppercase tracking-[0.2em] font-bold px-3 py-1.5">
                      Current plan
                    </div>
                  )}
                  <div className="text-[10px] uppercase tracking-[0.25em] font-semibold text-[#C8852A]">
                    {t.name}
                  </div>
                  <div className="mt-5 flex items-baseline gap-2">
                    <span className="font-display text-5xl md:text-6xl font-black tracking-tight leading-none">
                      ${Math.round(t.price)}
                    </span>
                    <span className="text-xs uppercase tracking-[0.2em] opacity-65">
                      / month
                    </span>
                  </div>
                  <ul className={`mt-8 space-y-3 ${isFeatured ? "text-[#FAF7F2]/85" : "text-[#1A1A2E]/80"}`}>
                    {(t.features || []).map((f) => (
                      <li key={f} className="flex items-start gap-2 text-sm">
                        <Check size={14} className="text-[#C8852A] mt-0.5 shrink-0" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                  <button
                    onClick={() => handleSelect(key)}
                    disabled={busyTier === key || isCurrent}
                    className={`mt-10 w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-medium tracking-wide transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${
                      isFeatured
                        ? "bg-[#C8852A] text-[#1A1A2E] hover:bg-[#FAF7F2]"
                        : "bg-[#1A1A2E] text-[#FAF7F2] hover:bg-[#C8852A] hover:text-[#1A1A2E]"
                    }`}
                    data-testid={`tier-cta-${key}`}
                  >
                    {busyTier === key ? (
                      <>
                        <Loader2 size={16} className="animate-spin" /> Redirecting…
                      </>
                    ) : isCurrent ? (
                      "Current plan"
                    ) : (
                      <>
                        {user ? `Upgrade to ${t.name}` : `Choose ${t.name}`} <ArrowRight size={15} />
                      </>
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        )}

        <div className="mt-16 text-center text-xs text-[#1A1A2E]/45 max-w-xl mx-auto">
          <p className="inline-flex items-center gap-1.5">
            <Sparkles size={11} className="text-[#C8852A]" />
            Test mode — use card 4242 4242 4242 4242, any future expiry, any CVC.
          </p>
        </div>
      </section>
    </PageFrame>
  );
}
