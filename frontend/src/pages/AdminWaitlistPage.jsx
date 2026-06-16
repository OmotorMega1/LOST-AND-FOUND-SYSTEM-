import { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "sonner";
import { Download, Mail, RefreshCw } from "lucide-react";
import { PageFrame } from "@/components/shared/PageFrame";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function AdminWaitlistPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshTick, setRefreshTick] = useState(0);

  useEffect(() => {
    let cancelled = false;
    const run = async () => {
      setLoading(true);
      try {
        const res = await axios.get(`${API}/admin/waitlist`);
        if (cancelled) return;
        setItems(res.data.items || []);
      } catch (e) {
        if (!cancelled) toast.error("Could not load waitlist.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    run();
    return () => {
      cancelled = true;
    };
  }, [refreshTick]);

  const exportCsv = () => {
    const url = `${API}/admin/waitlist/export`;
    window.open(url, "_blank");
  };

  return (
    <PageFrame contained={false}>
      <section
        className="max-w-7xl mx-auto px-6 lg:px-10 py-10 lg:py-16"
        data-testid="admin-waitlist-page"
      >
        <div className="flex items-end justify-between flex-wrap gap-4 mb-10">
          <div>
            <div className="inline-flex items-center gap-2 mb-3">
              <span className="h-px w-8 bg-[#C8852A]" />
              <span className="text-xs tracking-[0.25em] uppercase text-[#C8852A] font-semibold">
                Admin · Waitlist
              </span>
            </div>
            <h1 className="font-display text-4xl md:text-5xl font-black tracking-tight leading-[1.05]">
              Early-access <span className="italic text-[#C8852A]">signups</span>.
            </h1>
            <p className="mt-3 text-sm text-[#1A1A2E]/65">
              {loading
                ? "Loading…"
                : `${items.length} ${items.length === 1 ? "person" : "people"} on the list`}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setRefreshTick((t) => t + 1)}
              className="inline-flex items-center gap-2 border border-[#1A1A2E] text-[#1A1A2E] hover:bg-[#1A1A2E] hover:text-[#FAF7F2] transition-colors px-5 py-2.5 text-sm font-medium"
              data-testid="admin-refresh"
            >
              <RefreshCw size={14} /> Refresh
            </button>
            <button
              onClick={exportCsv}
              className="inline-flex items-center gap-2 bg-[#1A1A2E] text-[#FAF7F2] hover:bg-[#C8852A] transition-colors px-5 py-2.5 text-sm font-medium"
              data-testid="admin-export-csv"
            >
              <Download size={14} /> Export CSV
            </button>
          </div>
        </div>

        <div className="border border-[#1A1A2E]/10 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-[#1A1A2E] text-[#FAF7F2] text-[10px] uppercase tracking-[0.2em]">
                <th className="text-left px-5 py-4 font-semibold">#</th>
                <th className="text-left px-5 py-4 font-semibold">Email</th>
                <th className="text-left px-5 py-4 font-semibold">Name</th>
                <th className="text-left px-5 py-4 font-semibold">Source</th>
                <th className="text-left px-5 py-4 font-semibold">Date</th>
              </tr>
            </thead>
            <tbody>
              {loading
                ? Array.from({ length: 6 }).map((_, i) => (
                    <tr key={i} className="border-t border-[#1A1A2E]/10">
                      {Array.from({ length: 5 }).map((__, j) => (
                        <td key={j} className="px-5 py-4">
                          <div className="h-3 w-32 bg-[#1A1A2E]/10 animate-pulse" />
                        </td>
                      ))}
                    </tr>
                  ))
                : items.map((it, idx) => (
                    <tr
                      key={it.id}
                      className="border-t border-[#1A1A2E]/10 hover:bg-[#C8852A]/5"
                      data-testid={`admin-row-${it.id}`}
                    >
                      <td className="px-5 py-4 text-[#1A1A2E]/40 font-mono text-xs">
                        {String(idx + 1).padStart(3, "0")}
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <Mail size={13} className="text-[#C8852A]" />
                          <span className="font-medium">{it.email}</span>
                        </div>
                      </td>
                      <td className="px-5 py-4 text-[#1A1A2E]/80">
                        {it.name || (
                          <span className="italic text-[#1A1A2E]/40">—</span>
                        )}
                      </td>
                      <td className="px-5 py-4">
                        <span className="inline-block px-2 py-1 text-[10px] uppercase tracking-[0.18em] font-semibold bg-[#1A1A2E]/8 text-[#1A1A2E]/80">
                          {it.source || "landing"}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-[#1A1A2E]/65 text-xs">
                        {it.timestamp
                          ? new Date(it.timestamp).toLocaleString()
                          : "—"}
                      </td>
                    </tr>
                  ))}
              {!loading && items.length === 0 && (
                <tr>
                  <td
                    colSpan="5"
                    className="px-5 py-16 text-center text-sm text-[#1A1A2E]/55 italic"
                    data-testid="admin-empty"
                  >
                    No waitlist signups yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </PageFrame>
  );
}
