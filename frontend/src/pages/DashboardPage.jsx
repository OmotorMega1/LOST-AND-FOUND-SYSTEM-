import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import {
  LayoutDashboard,
  Shirt,
  Upload,
  Activity,
  Sparkles,
  PlusCircle,
  Crown,
  Image as ImageIcon,
  Pencil,
  Trash2,
  X,
  Download,
  Gauge,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { SiteNav } from "@/components/shared/SiteNav";
import { Footer } from "@/components/landing/Footer";
import { GarmentVisual } from "@/components/shared/GarmentVisual";
import { apiClient } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";

const SIDEBAR_ITEMS = [
  { key: "overview", label: "Overview", icon: LayoutDashboard },
  { key: "looks", label: "My Looks", icon: Sparkles },
  { key: "garments", label: "My garments", icon: Shirt },
  { key: "upload", label: "Upload garment", icon: Upload },
  { key: "activity", label: "Activity", icon: Activity },
];

export default function DashboardPage() {
  const { user } = useAuth();
  const [active, setActive] = useState("overview");
  const [stats, setStats] = useState(null);
  const [garments, setGarments] = useState([]);
  const [looks, setLooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshTick, setRefreshTick] = useState(0);

  useEffect(() => {
    let cancelled = false;
    const run = async () => {
      setLoading(true);
      try {
        const params = user ? { mine: true } : {};
        const requests = [
          apiClient.get("/dashboard/stats"),
          apiClient.get("/garments", { params }),
        ];
        if (user) requests.push(apiClient.get("/me/tryons"));
        const responses = await Promise.all(requests);
        if (cancelled) return;
        setStats(responses[0].data);
        setGarments(responses[1].data.items || []);
        if (user && responses[2]) setLooks(responses[2].data.items || []);
      } catch (e) {
        if (!cancelled) toast.error("Could not load dashboard data.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    run();
    return () => {
      cancelled = true;
    };
  }, [refreshTick, user]);

  const refresh = () => setRefreshTick((t) => t + 1);

  return (
    <div className="min-h-screen bg-[#FAF7F2] font-body text-[#1A1A2E]">
      <SiteNav />
      <main className="pt-20" data-testid="dashboard-page">
        <div className="max-w-7xl mx-auto px-6 lg:px-10 py-10 lg:py-14">
          <div className="mb-10 flex items-end justify-between flex-wrap gap-4">
            <div>
              <div className="inline-flex items-center gap-2 mb-3">
                <span className="h-px w-8 bg-[#C8852A]" />
                <span className="text-xs tracking-[0.25em] uppercase text-[#C8852A] font-semibold">
                  Designer Studio
                </span>
              </div>
              <h1 className="font-display text-4xl md:text-5xl font-black tracking-tight leading-[1.05]">
                Welcome back,{" "}
                <span className="italic text-[#C8852A]">
                  {user?.name?.split(" ")[0] || "designer"}
                </span>
                .
              </h1>
              <div className="mt-4 flex items-center gap-3" data-testid="dashboard-tier-badge">
                <span className="text-[10px] uppercase tracking-[0.2em] text-[#1A1A2E]/55 font-semibold">
                  Current plan
                </span>
                <span className="inline-flex items-center gap-1.5 bg-[#1A1A2E] text-[#C8852A] px-3 py-1 text-[11px] uppercase tracking-[0.18em] font-bold">
                  <Crown size={11} />
                  {user?.tier || "free"}
                </span>
                {(!user?.tier || user.tier === "free") && (
                  <Link
                    to="/pricing"
                    className="text-[11px] uppercase tracking-[0.18em] text-[#C8852A] font-semibold hover:underline"
                    data-testid="dashboard-upgrade-link"
                  >
                    Upgrade →
                  </Link>
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
            <aside className="lg:col-span-3" data-testid="dashboard-sidebar">
              <nav className="bg-[#1A1A2E] text-[#FAF7F2]">
                {SIDEBAR_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const isActive = active === item.key;
                  return (
                    <button
                      key={item.key}
                      onClick={() => setActive(item.key)}
                      className={`w-full flex items-center gap-3 px-5 py-4 text-sm font-medium tracking-wide transition-colors border-l-2 ${
                        isActive
                          ? "bg-[#0A0A14] border-[#C8852A] text-[#C8852A]"
                          : "border-transparent hover:bg-[#0A0A14] hover:border-[#C8852A]/40"
                      }`}
                      data-testid={`dashboard-nav-${item.key}`}
                    >
                      <Icon size={16} />
                      {item.label}
                    </button>
                  );
                })}
              </nav>
            </aside>

            <div className="lg:col-span-9">
              {active === "overview" && (
                <OverviewPanel stats={stats} loading={loading} />
              )}
              {active === "looks" && (
                <MyLooksPanel looks={looks} loading={loading} onChange={refresh} />
              )}
              {active === "garments" && (
                <MyGarmentsPanel
                  garments={garments}
                  loading={loading}
                  onChange={refresh}
                />
              )}
              {active === "upload" && <UploadGarmentPanel onCreated={refresh} />}
              {active === "activity" && (
                <ActivityPanel
                  recent={stats?.recent_activity || []}
                  loading={loading}
                />
              )}
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}

/* ============== Overview ============== */
const OverviewPanel = ({ stats, loading }) => {
  const monthlyUsed = stats?.tryons_this_month ?? 0;
  const monthlyLimit = stats?.tryons_quota; // null = unlimited

  const cards = [
    {
      label: "Total try-ons",
      value: stats?.total_tryons ?? 0,
      icon: Sparkles,
      hint: "Lifetime",
    },
    {
      label: "Garments uploaded",
      value: stats?.total_garments ?? 0,
      icon: Shirt,
      hint: "Active",
    },
    {
      label: "This month",
      value:
        monthlyLimit === null || monthlyLimit === undefined
          ? `${monthlyUsed}`
          : `${monthlyUsed} / ${monthlyLimit}`,
      icon: Gauge,
      hint:
        monthlyLimit === null || monthlyLimit === undefined
          ? "Unlimited tier"
          : "Resets on 1st",
      featured: true,
      progress:
        monthlyLimit === null || monthlyLimit === undefined
          ? null
          : Math.min(100, Math.round((monthlyUsed / Math.max(monthlyLimit, 1)) * 100)),
    },
  ];

  return (
    <div data-testid="dashboard-overview" className="space-y-10">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-px bg-[#1A1A2E]/10">
        {cards.map((c, i) => {
          const Icon = c.icon;
          return (
            <div
              key={i}
              className={`p-6 group transition-colors ${
                c.featured
                  ? "bg-[#1A1A2E] text-[#FAF7F2]"
                  : "bg-[#FAF7F2] hover:bg-[#1A1A2E] hover:text-[#FAF7F2]"
              }`}
              data-testid={`dashboard-stat-${i}`}
            >
              <div className="flex items-center justify-between mb-6">
                <span
                  className={`text-[10px] uppercase tracking-[0.2em] font-semibold ${
                    c.featured ? "text-[#FAF7F2]/55" : "text-[#1A1A2E]/55 group-hover:text-[#FAF7F2]/55"
                  }`}
                >
                  {c.label}
                </span>
                <Icon size={16} className="text-[#C8852A]" />
              </div>
              {loading ? (
                <div className="h-9 w-20 bg-[#1A1A2E]/10 animate-pulse" />
              ) : (
                <div className="font-display text-4xl font-black tracking-tight leading-none">
                  {c.value}
                </div>
              )}
              <div
                className={`text-[10px] uppercase tracking-[0.2em] mt-2 ${
                  c.featured
                    ? "text-[#FAF7F2]/40"
                    : "text-[#1A1A2E]/40 group-hover:text-[#FAF7F2]/40"
                }`}
              >
                {c.hint}
              </div>
              {c.progress !== null && c.progress !== undefined && !loading && (
                <div
                  className="mt-4 h-1 w-full bg-[#FAF7F2]/15 overflow-hidden"
                  data-testid="dashboard-quota-progress"
                >
                  <div
                    className="h-full bg-[#C8852A] transition-all duration-500"
                    style={{ width: `${c.progress}%` }}
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div>
        <div className="flex items-end justify-between mb-6">
          <h2 className="font-display text-2xl font-bold">Top performing</h2>
          <Link
            to="/catalog"
            className="text-xs uppercase tracking-[0.2em] text-[#C8852A] font-semibold hover:underline"
          >
            View all →
          </Link>
        </div>
        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="aspect-[3/4] bg-[#1A1A2E]/10 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {(stats?.top_garments || []).map((g) => (
              <div key={g.id} className="group">
                <GarmentVisual garment={g} className="aspect-[3/4]" />
                <p className="mt-3 font-display text-sm font-semibold truncate">
                  {g.name}
                </p>
                <p className="text-[10px] uppercase tracking-[0.18em] text-[#C8852A] mt-1">
                  {g.try_on_count} try-ons
                </p>
              </div>
            ))}
            {(stats?.top_garments || []).length === 0 && (
              <p className="col-span-full text-sm text-[#1A1A2E]/55 italic">
                No try-on data yet.
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

/* ============== My Looks ============== */
const MyLooksPanel = ({ looks, loading, onChange }) => {
  const [preview, setPreview] = useState(null);

  const handleDelete = async (id) => {
    try {
      await apiClient.delete(`/me/tryons/${id}`);
      toast.success("Look removed.");
      onChange?.();
    } catch (e) {
      toast.error("Could not delete look.");
    }
  };

  const handleDownload = (look) => {
    if (!look?.result_image) return toast.error("Nothing to download.");
    const a = document.createElement("a");
    a.href = look.result_image;
    a.download = `stellarstyle-${look.id}.jpg`;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  return (
    <div data-testid="dashboard-looks">
      <h2 className="font-display text-2xl font-bold mb-2">My looks</h2>
      <p className="text-sm text-[#1A1A2E]/65 mb-8">
        Every garment you&apos;ve tried on, saved forever to your account.
      </p>

      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="aspect-[3/4] bg-[#1A1A2E]/10 animate-pulse" />
          ))}
        </div>
      ) : looks.length === 0 ? (
        <div className="border border-dashed border-[#1A1A2E]/20 py-20 text-center">
          <ImageIcon size={28} className="mx-auto text-[#1A1A2E]/30" />
          <p className="mt-5 font-display italic text-xl text-[#1A1A2E]/65">
            No looks yet.
          </p>
          <Link
            to="/try-on"
            className="mt-6 inline-flex items-center gap-2 bg-[#1A1A2E] text-[#FAF7F2] hover:bg-[#C8852A] transition-colors px-6 py-3 text-sm font-medium"
            data-testid="looks-go-tryon"
          >
            Run your first try-on →
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
          {looks.map((look) => (
            <article
              key={look.id}
              className="group relative cursor-pointer"
              onClick={() => setPreview(look)}
              data-testid={`look-card-${look.id}`}
            >
              <div className="relative aspect-[3/4] overflow-hidden bg-[#1A1A2E]">
                {look.result_image ? (
                  <img
                    src={look.result_image}
                    alt={look.garment_name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center text-[#FAF7F2]/40">
                    <ImageIcon size={28} />
                  </div>
                )}
                <div className="absolute top-3 left-3 inline-flex items-center gap-1.5 bg-[#FAF7F2]/95 px-2 py-1 text-[9px] uppercase tracking-[0.18em] font-bold text-[#1A1A2E]">
                  <Sparkles size={10} className="text-[#C8852A]" /> AI
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDelete(look.id);
                  }}
                  className="absolute top-3 right-3 w-7 h-7 bg-[#FAF7F2]/95 text-[#1A1A2E] hover:bg-[#E84545] hover:text-[#FAF7F2] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                  aria-label="Delete look"
                  data-testid={`look-delete-${look.id}`}
                >
                  <Trash2 size={13} />
                </button>
              </div>
              <p className="mt-3 font-display text-sm font-semibold truncate">
                {look.garment_name}
              </p>
              <p className="text-[10px] uppercase tracking-[0.18em] text-[#1A1A2E]/55 mt-1">
                {look.created_at
                  ? new Date(look.created_at).toLocaleDateString()
                  : "—"}
              </p>
            </article>
          ))}
        </div>
      )}

      <Dialog open={!!preview} onOpenChange={(o) => !o && setPreview(null)}>
        <DialogContent className="bg-[#FAF7F2] rounded-none p-0 max-w-3xl border border-[#1A1A2E]/20 [&>button]:hidden">
          {preview && (
            <div className="relative" data-testid="look-preview">
              <button
                onClick={() => setPreview(null)}
                className="absolute top-3 right-3 z-10 w-8 h-8 bg-[#FAF7F2] border border-[#1A1A2E]/20 flex items-center justify-center hover:border-[#C8852A]"
                aria-label="Close"
              >
                <X size={16} />
              </button>
              <div className="grid grid-cols-1 md:grid-cols-2">
                <div className="aspect-[3/4] bg-[#1A1A2E]">
                  {preview.result_image && (
                    <img
                      src={preview.result_image}
                      alt={preview.garment_name}
                      className="w-full h-full object-cover"
                    />
                  )}
                </div>
                <div className="p-8 flex flex-col">
                  <DialogTitle className="font-display text-3xl font-black leading-tight">
                    {preview.garment_name}
                  </DialogTitle>
                  <DialogDescription className="text-xs uppercase tracking-[0.2em] text-[#C8852A] font-semibold mt-3">
                    {preview.created_at
                      ? new Date(preview.created_at).toLocaleString()
                      : "Recently"}
                  </DialogDescription>
                  <div className="mt-auto pt-8 flex flex-col gap-2">
                    <button
                      onClick={() => handleDownload(preview)}
                      className="inline-flex items-center justify-center gap-2 bg-[#1A1A2E] text-[#FAF7F2] hover:bg-[#C8852A] transition-colors px-6 py-3 text-sm font-medium"
                    >
                      <Download size={14} /> Download
                    </button>
                    <button
                      onClick={() => {
                        handleDelete(preview.id);
                        setPreview(null);
                      }}
                      className="inline-flex items-center justify-center gap-2 border border-[#E84545] text-[#E84545] hover:bg-[#E84545] hover:text-[#FAF7F2] transition-colors px-6 py-3 text-sm font-medium"
                    >
                      <Trash2 size={14} /> Remove from my looks
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

/* ============== My Garments (with edit/delete) ============== */
const MyGarmentsPanel = ({ garments, loading, onChange }) => {
  const [editing, setEditing] = useState(null);

  const handleDelete = async (g) => {
    if (!window.confirm(`Delete "${g.name}"? This cannot be undone.`)) return;
    try {
      await apiClient.delete(`/garments/${g.id}`);
      toast.success("Garment deleted.");
      onChange?.();
    } catch (e) {
      const code = e?.response?.status;
      if (code === 403) toast.error("You can only delete your own garments.");
      else toast.error("Could not delete garment.");
    }
  };

  return (
    <div data-testid="dashboard-garments">
      <h2 className="font-display text-2xl font-bold mb-6">My garments</h2>
      <div className="border border-[#1A1A2E]/10 overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-[#1A1A2E] text-[#FAF7F2] text-[10px] uppercase tracking-[0.2em]">
              <th className="text-left px-5 py-4 font-semibold">Name</th>
              <th className="text-left px-5 py-4 font-semibold">Category</th>
              <th className="text-left px-5 py-4 font-semibold">Style</th>
              <th className="text-left px-5 py-4 font-semibold">Try-ons</th>
              <th className="text-left px-5 py-4 font-semibold">Status</th>
              <th className="text-right px-5 py-4 font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading
              ? Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i} className="border-t border-[#1A1A2E]/10">
                    {Array.from({ length: 6 }).map((__, j) => (
                      <td key={j} className="px-5 py-4">
                        <div className="h-3 w-24 bg-[#1A1A2E]/10 animate-pulse" />
                      </td>
                    ))}
                  </tr>
                ))
              : garments.map((g) => (
                  <tr
                    key={g.id}
                    className="border-t border-[#1A1A2E]/10 hover:bg-[#C8852A]/5"
                    data-testid={`dashboard-row-${g.id}`}
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-12 overflow-hidden flex-shrink-0">
                          <GarmentVisual garment={g} className="w-full h-full" />
                        </div>
                        <div>
                          <div className="font-medium">{g.name}</div>
                          <div className="text-[10px] text-[#1A1A2E]/50 uppercase tracking-[0.15em]">
                            {g.designer_name}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 capitalize">{g.category}</td>
                    <td className="px-5 py-4">{g.style_tag}</td>
                    <td className="px-5 py-4 font-semibold text-[#C8852A]">
                      {g.try_on_count}
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={`inline-block px-2 py-1 text-[10px] uppercase tracking-[0.18em] font-semibold ${
                          g.status === "active"
                            ? "bg-[#1A1A2E] text-[#C8852A]"
                            : "bg-[#1A1A2E]/10 text-[#1A1A2E]/60"
                        }`}
                      >
                        {g.status}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          onClick={() => setEditing(g)}
                          className="p-2 text-[#1A1A2E]/60 hover:text-[#C8852A] transition-colors"
                          aria-label="Edit"
                          data-testid={`garment-edit-${g.id}`}
                        >
                          <Pencil size={14} />
                        </button>
                        <button
                          onClick={() => handleDelete(g)}
                          className="p-2 text-[#1A1A2E]/60 hover:text-[#E84545] transition-colors"
                          aria-label="Delete"
                          data-testid={`garment-delete-${g.id}`}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
            {!loading && garments.length === 0 && (
              <tr>
                <td
                  colSpan="6"
                  className="px-5 py-12 text-center text-sm text-[#1A1A2E]/55 italic"
                >
                  No garments yet. Upload your first.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <EditGarmentDialog
        garment={editing}
        onClose={() => setEditing(null)}
        onSaved={() => {
          setEditing(null);
          onChange?.();
        }}
      />
    </div>
  );
};

const EditGarmentDialog = ({ garment, onClose, onSaved }) => {
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (garment) {
      setForm({
        name: garment.name || "",
        category: garment.category || "african",
        style_tag: garment.style_tag || "Ankara",
        image_url: garment.image_url || "",
        designer_name: garment.designer_name || "",
        bg_color: garment.bg_color || "#C8852A",
        pattern: garment.pattern || "ankara",
        status: garment.status || "active",
      });
    } else {
      setForm(null);
    }
  }, [garment]);

  if (!garment || !form) return null;

  const updateField = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      toast.error("Name required.");
      return;
    }
    setSaving(true);
    try {
      await apiClient.put(`/garments/${garment.id}`, {
        ...form,
        image_url: form.image_url.trim() || null,
        designer_name: form.designer_name.trim() || "Designer",
      });
      toast.success("Garment updated.");
      onSaved?.();
    } catch (e) {
      const code = e?.response?.status;
      if (code === 403) toast.error("You can only edit your own garments.");
      else toast.error("Could not update.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={!!garment} onOpenChange={(o) => !o && onClose?.()}>
      <DialogContent
        className="bg-[#FAF7F2] rounded-none max-w-lg border border-[#1A1A2E]/20 [&>button]:hidden"
        data-testid="edit-garment-dialog"
      >
        <div className="relative">
          <button
            onClick={onClose}
            className="absolute top-0 right-0 w-8 h-8 flex items-center justify-center text-[#1A1A2E]/60 hover:text-[#C8852A]"
            aria-label="Close"
          >
            <X size={16} />
          </button>
          <DialogTitle className="font-display text-2xl font-black leading-tight">
            Edit garment
          </DialogTitle>
          <DialogDescription className="text-sm text-[#1A1A2E]/65 mt-2 mb-6">
            Update the details for this piece.
          </DialogDescription>
          <form onSubmit={handleSubmit} className="space-y-4">
            <Field label="Name">
              <input
                type="text"
                value={form.name}
                onChange={(e) => updateField("name", e.target.value)}
                className="w-full bg-transparent border border-[#1A1A2E]/25 px-4 py-3 text-sm focus:outline-none focus:border-[#C8852A]"
                data-testid="edit-name-input"
              />
            </Field>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Category">
                <select
                  value={form.category}
                  onChange={(e) => updateField("category", e.target.value)}
                  className="w-full bg-transparent border border-[#1A1A2E]/25 px-4 py-3 text-sm focus:outline-none focus:border-[#C8852A]"
                >
                  <option value="african">African</option>
                  <option value="global">Global</option>
                  <option value="blend">CultureBlend™</option>
                </select>
              </Field>
              <Field label="Style">
                <select
                  value={form.style_tag}
                  onChange={(e) => updateField("style_tag", e.target.value)}
                  className="w-full bg-transparent border border-[#1A1A2E]/25 px-4 py-3 text-sm focus:outline-none focus:border-[#C8852A]"
                >
                  <option>Ankara</option>
                  <option>Aso Ebi</option>
                  <option>Kente</option>
                  <option>Streetwear</option>
                  <option>Luxury</option>
                </select>
              </Field>
            </div>
            <Field label="Designer name">
              <input
                type="text"
                value={form.designer_name}
                onChange={(e) => updateField("designer_name", e.target.value)}
                className="w-full bg-transparent border border-[#1A1A2E]/25 px-4 py-3 text-sm focus:outline-none focus:border-[#C8852A]"
              />
            </Field>
            <Field label="Image URL">
              <input
                type="url"
                value={form.image_url}
                onChange={(e) => updateField("image_url", e.target.value)}
                className="w-full bg-transparent border border-[#1A1A2E]/25 px-4 py-3 text-sm focus:outline-none focus:border-[#C8852A]"
              />
            </Field>
            <Field label="Status">
              <select
                value={form.status}
                onChange={(e) => updateField("status", e.target.value)}
                className="w-full bg-transparent border border-[#1A1A2E]/25 px-4 py-3 text-sm focus:outline-none focus:border-[#C8852A]"
              >
                <option value="active">Active</option>
                <option value="draft">Draft</option>
              </select>
            </Field>
            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 border border-[#1A1A2E]/25 text-[#1A1A2E] hover:border-[#C8852A] px-5 py-3 text-sm font-medium"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="flex-1 bg-[#1A1A2E] text-[#FAF7F2] hover:bg-[#C8852A] disabled:opacity-50 px-5 py-3 text-sm font-medium"
                data-testid="edit-save-button"
              >
                {saving ? "Saving…" : "Save changes"}
              </button>
            </div>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  );
};

/* ============== Upload Garment ============== */
const UploadGarmentPanel = ({ onCreated }) => {
  const [form, setForm] = useState({
    name: "",
    category: "african",
    style_tag: "Ankara",
    image_url: "",
    designer_name: "",
    bg_color: "#C8852A",
    pattern: "ankara",
  });
  const [submitting, setSubmitting] = useState(false);

  const updateField = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      toast.error("Please enter a garment name.");
      return;
    }
    setSubmitting(true);
    try {
      await apiClient.post("/garments", {
        ...form,
        image_url: form.image_url.trim() || null,
        designer_name: form.designer_name.trim() || "Designer",
      });
      toast.success("Garment added to your catalog.");
      setForm({
        name: "",
        category: "african",
        style_tag: "Ankara",
        image_url: "",
        designer_name: "",
        bg_color: "#C8852A",
        pattern: "ankara",
      });
      onCreated?.();
    } catch (err) {
      const code = err?.response?.status;
      if (code === 402) {
        toast.error("Upload limit reached for your tier. Upgrade to add more.");
      } else {
        toast.error("Could not upload. Please try again.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div data-testid="dashboard-upload" className="max-w-2xl">
      <h2 className="font-display text-2xl font-bold mb-2">Upload a new garment</h2>
      <p className="text-sm text-[#1A1A2E]/65 mb-8">
        Add a piece to your catalog so customers can try it on instantly.
      </p>
      <form onSubmit={handleSubmit} className="space-y-5">
        <Field label="Garment name" htmlFor="g-name">
          <input
            id="g-name"
            type="text"
            value={form.name}
            onChange={(e) => updateField("name", e.target.value)}
            placeholder="e.g. Lagos Sunrise Wrap"
            className="w-full bg-transparent border border-[#1A1A2E]/25 px-4 py-3 text-sm focus:outline-none focus:border-[#C8852A] transition-colors"
            data-testid="upload-name-input"
          />
        </Field>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <Field label="Category" htmlFor="g-cat">
            <select
              id="g-cat"
              value={form.category}
              onChange={(e) => updateField("category", e.target.value)}
              className="w-full bg-transparent border border-[#1A1A2E]/25 px-4 py-3 text-sm focus:outline-none focus:border-[#C8852A] transition-colors"
              data-testid="upload-category-select"
            >
              <option value="african">African</option>
              <option value="global">Global</option>
              <option value="blend">CultureBlend™</option>
            </select>
          </Field>
          <Field label="Style tag" htmlFor="g-style">
            <select
              id="g-style"
              value={form.style_tag}
              onChange={(e) => updateField("style_tag", e.target.value)}
              className="w-full bg-transparent border border-[#1A1A2E]/25 px-4 py-3 text-sm focus:outline-none focus:border-[#C8852A] transition-colors"
              data-testid="upload-style-select"
            >
              <option>Ankara</option>
              <option>Aso Ebi</option>
              <option>Kente</option>
              <option>Streetwear</option>
              <option>Luxury</option>
            </select>
          </Field>
        </div>

        <Field label="Designer name" htmlFor="g-designer">
          <input
            id="g-designer"
            type="text"
            value={form.designer_name}
            onChange={(e) => updateField("designer_name", e.target.value)}
            placeholder="Your studio or atelier"
            className="w-full bg-transparent border border-[#1A1A2E]/25 px-4 py-3 text-sm focus:outline-none focus:border-[#C8852A] transition-colors"
            data-testid="upload-designer-input"
          />
        </Field>

        <Field label="Image URL (optional)" htmlFor="g-image">
          <input
            id="g-image"
            type="url"
            value={form.image_url}
            onChange={(e) => updateField("image_url", e.target.value)}
            placeholder="https://…"
            className="w-full bg-transparent border border-[#1A1A2E]/25 px-4 py-3 text-sm focus:outline-none focus:border-[#C8852A] transition-colors"
            data-testid="upload-image-input"
          />
          <p className="text-[11px] text-[#1A1A2E]/50 mt-2">
            Leave blank to use a pattern-based card placeholder.
          </p>
        </Field>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <Field label="Card pattern" htmlFor="g-pattern">
            <select
              id="g-pattern"
              value={form.pattern}
              onChange={(e) => updateField("pattern", e.target.value)}
              className="w-full bg-transparent border border-[#1A1A2E]/25 px-4 py-3 text-sm focus:outline-none focus:border-[#C8852A] transition-colors"
            >
              <option value="ankara">Ankara</option>
              <option value="kente">Kente</option>
              <option value="dots">Dots</option>
            </select>
          </Field>
          <Field label="Card color" htmlFor="g-color">
            <select
              id="g-color"
              value={form.bg_color}
              onChange={(e) => updateField("bg_color", e.target.value)}
              className="w-full bg-transparent border border-[#1A1A2E]/25 px-4 py-3 text-sm focus:outline-none focus:border-[#C8852A] transition-colors"
            >
              <option value="#C8852A">Gold</option>
              <option value="#1A1A2E">Navy</option>
              <option value="#E84545">Red</option>
            </select>
          </Field>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center justify-center gap-2 bg-[#1A1A2E] text-[#FAF7F2] hover:bg-[#C8852A] disabled:opacity-50 transition-colors px-8 py-3.5 text-sm font-medium"
          data-testid="upload-submit"
        >
          <PlusCircle size={16} /> {submitting ? "Uploading…" : "Add to catalog"}
        </button>
      </form>
    </div>
  );
};

const Field = ({ label, htmlFor, children }) => (
  <div>
    <label
      htmlFor={htmlFor}
      className="block text-[10px] uppercase tracking-[0.2em] text-[#1A1A2E]/60 font-semibold mb-2"
    >
      {label}
    </label>
    {children}
  </div>
);

/* ============== Activity ============== */
const ActivityPanel = ({ recent, loading }) => (
  <div data-testid="dashboard-activity">
    <h2 className="font-display text-2xl font-bold mb-6">Recent activity</h2>
    <div className="space-y-px bg-[#1A1A2E]/10">
      {loading
        ? Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="bg-[#FAF7F2] p-5">
              <div className="h-3 w-1/2 bg-[#1A1A2E]/10 animate-pulse mb-2" />
              <div className="h-2 w-1/4 bg-[#1A1A2E]/10 animate-pulse" />
            </div>
          ))
        : recent.map((r) => (
            <div
              key={r.id}
              className="bg-[#FAF7F2] p-5 flex items-center justify-between gap-4 hover:bg-[#C8852A]/5 transition-colors"
              data-testid={`activity-row-${r.id}`}
            >
              <div className="flex items-center gap-4 min-w-0">
                <div className="w-9 h-9 bg-[#C8852A]/15 flex items-center justify-center text-[#C8852A]">
                  <Sparkles size={15} />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-medium truncate">
                    Try-on completed —{" "}
                    <span className="italic font-display">{r.garment_name}</span>
                  </p>
                  <p className="text-[11px] text-[#1A1A2E]/50 uppercase tracking-[0.15em] mt-0.5">
                    {r.created_at ? new Date(r.created_at).toLocaleString() : "just now"}
                  </p>
                </div>
              </div>
              <span className="text-[10px] uppercase tracking-[0.18em] bg-[#1A1A2E] text-[#C8852A] px-2 py-1 font-semibold">
                {r.status || "complete"}
              </span>
            </div>
          ))}
      {!loading && recent.length === 0 && (
        <div className="bg-[#FAF7F2] p-10 text-center text-sm text-[#1A1A2E]/55 italic">
          No activity yet. Once customers try on your garments, you&apos;ll see it here.
        </div>
      )}
    </div>
  </div>
);
