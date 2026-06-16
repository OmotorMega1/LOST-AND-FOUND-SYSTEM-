import { useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import { Check, Loader2, AlertTriangle, ArrowRight } from "lucide-react";
import { toast } from "sonner";
import { PageFrame } from "@/components/shared/PageFrame";
import { apiClient } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";

const MAX_POLLS = 8;
const POLL_INTERVAL = 2000;

export default function BillingSuccessPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const sessionId = searchParams.get("session_id");
  const { refresh } = useAuth();

  const [status, setStatus] = useState("pending"); // pending | paid | expired | error
  const [data, setData] = useState(null);
  const polled = useRef(0);

  useEffect(() => {
    if (!sessionId) {
      setStatus("error");
      return;
    }
    let cancelled = false;

    const poll = async () => {
      if (cancelled) return;
      try {
        const res = await apiClient.get(`/billing/status/${sessionId}`);
        if (cancelled) return;
        setData(res.data);
        if (res.data.payment_status === "paid") {
          setStatus("paid");
          await refresh();
          toast.success("Subscription active. Welcome to the next tier.");
          return;
        }
        if (res.data.status === "expired") {
          setStatus("expired");
          return;
        }
        polled.current += 1;
        if (polled.current < MAX_POLLS) {
          setTimeout(poll, POLL_INTERVAL);
        } else {
          setStatus("error");
        }
      } catch (e) {
        polled.current += 1;
        if (polled.current < MAX_POLLS) {
          setTimeout(poll, POLL_INTERVAL);
        } else {
          if (!cancelled) setStatus("error");
        }
      }
    };
    poll();
    return () => {
      cancelled = true;
    };
  }, [sessionId, refresh]);

  return (
    <PageFrame contained={false}>
      <section
        className="max-w-2xl mx-auto px-6 py-20 text-center"
        data-testid="billing-success-page"
      >
        {status === "pending" && (
          <>
            <Loader2 size={28} className="animate-spin text-[#C8852A] mx-auto" />
            <h1 className="mt-8 font-display text-3xl md:text-4xl font-black tracking-tight">
              Confirming your payment…
            </h1>
            <p className="mt-3 text-sm text-[#1A1A2E]/65">
              Hang tight, this usually takes a few seconds.
            </p>
          </>
        )}

        {status === "paid" && (
          <>
            <div className="w-14 h-14 bg-[#C8852A] text-[#1A1A2E] flex items-center justify-center mx-auto">
              <Check size={24} />
            </div>
            <h1 className="mt-8 font-display text-4xl md:text-5xl font-black tracking-tight leading-[1.05]">
              You&apos;re <span className="italic text-[#C8852A]">in.</span>
            </h1>
            <p className="mt-4 text-sm md:text-base text-[#1A1A2E]/70">
              Your {data?.package_id ? <strong>{data.package_id}</strong> : "subscription"} plan is active.
              Head back to your studio to enjoy the new perks.
            </p>
            <Link
              to="/dashboard"
              className="mt-10 inline-flex items-center justify-center gap-2 bg-[#1A1A2E] text-[#FAF7F2] hover:bg-[#C8852A] transition-colors px-8 py-3.5 text-sm font-medium"
              data-testid="billing-back-dashboard"
            >
              Back to dashboard <ArrowRight size={15} />
            </Link>
          </>
        )}

        {(status === "expired" || status === "error") && (
          <>
            <div className="w-14 h-14 border-2 border-[#E84545] text-[#E84545] flex items-center justify-center mx-auto">
              <AlertTriangle size={24} />
            </div>
            <h1 className="mt-8 font-display text-3xl md:text-4xl font-black tracking-tight">
              {status === "expired" ? "Session expired." : "Couldn't confirm payment."}
            </h1>
            <p className="mt-3 text-sm text-[#1A1A2E]/65">
              No charge was made. You can try again any time.
            </p>
            <button
              onClick={() => navigate("/pricing")}
              className="mt-10 inline-flex items-center justify-center gap-2 bg-[#1A1A2E] text-[#FAF7F2] hover:bg-[#C8852A] transition-colors px-8 py-3.5 text-sm font-medium"
              data-testid="billing-back-pricing"
            >
              Back to pricing
            </button>
          </>
        )}
      </section>
    </PageFrame>
  );
}
