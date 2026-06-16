import { useEffect, useRef, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { apiClient } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";

// REMINDER: DO NOT HARDCODE THE URL, OR ADD ANY FALLBACKS OR REDIRECT URLS, THIS BREAKS THE AUTH
export const AuthCallback = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { setUser, refresh } = useAuth();
  const hasProcessed = useRef(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (hasProcessed.current) return;
    hasProcessed.current = true;

    const hash = location.hash || window.location.hash || "";
    const match = hash.match(/session_id=([^&]+)/);
    if (!match) {
      navigate("/login", { replace: true });
      return;
    }
    const sessionId = decodeURIComponent(match[1]);

    (async () => {
      try {
        const res = await apiClient.post(
          "/auth/session",
          {},
          { headers: { "X-Session-ID": sessionId } }
        );
        const u = res.data?.user || null;
        setUser(u);
        // Clear the hash and navigate to dashboard
        window.history.replaceState(
          null,
          "",
          window.location.pathname + window.location.search
        );
        await refresh();
        toast.success(`Welcome, ${u?.name || "designer"}.`);
        navigate("/dashboard", { replace: true, state: { user: u } });
      } catch (e) {
        setError("Could not complete sign-in.");
        toast.error("Sign-in failed. Try again.");
        setTimeout(() => navigate("/login", { replace: true }), 1500);
      }
    })();
  }, [location.hash, navigate, refresh, setUser]);

  return (
    <div className="min-h-screen bg-[#FAF7F2] flex items-center justify-center" data-testid="auth-callback">
      <div className="text-center">
        <Loader2 size={28} className="animate-spin text-[#C8852A] mx-auto" />
        <p className="mt-5 font-display italic text-[#1A1A2E]/70">
          {error || "Signing you in…"}
        </p>
      </div>
    </div>
  );
};
