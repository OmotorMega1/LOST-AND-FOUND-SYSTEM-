import { useState } from "react";
import axios from "axios";
import { CheckCircle2, Loader2, X } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { useWaitlist } from "@/lib/waitlist-context";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export const WaitlistModal = () => {
  const { open, closeModal, setOpen } = useWaitlist();
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const reset = () => {
    setEmail("");
    setName("");
    setLoading(false);
    setSuccess(false);
    setMessage("");
    setError("");
  };

  const handleClose = (next) => {
    setOpen(next);
    if (!next) {
      setTimeout(reset, 250);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!email || !email.includes("@")) {
      setError("Please enter a valid email.");
      return;
    }
    setLoading(true);
    try {
      const res = await axios.post(`${API}/waitlist`, {
        email: email.trim(),
        name: name.trim() || null,
        source: "landing",
      });
      setSuccess(true);
      setMessage(res.data.message || "You're on the list.");
    } catch (err) {
      const data = err?.response?.data;
      let detail = data?.detail;
      if (Array.isArray(detail)) {
        detail = detail[0]?.msg || "Please enter a valid email address.";
      }
      setError(
        typeof detail === "string"
          ? detail
          : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent
        data-testid="waitlist-modal"
        className="bg-[#FAF7F2] border border-[#1A1A2E]/20 rounded-none p-0 max-w-md text-[#1A1A2E] shadow-2xl [&>button]:hidden"
      >
        <div className="relative">
          {/* Decorative pattern */}
          <div
            className="absolute top-0 right-0 w-32 h-32 pattern-ankara opacity-[0.06] text-[#C8852A] pointer-events-none"
            aria-hidden="true"
          />

          {/* Close button */}
          <button
            onClick={() => handleClose(false)}
            className="absolute top-4 right-4 z-10 w-8 h-8 flex items-center justify-center text-[#1A1A2E]/60 hover:text-[#C8852A] transition-colors"
            aria-label="Close"
            data-testid="waitlist-close-button"
          >
            <X size={18} />
          </button>

          <div className="px-8 pt-10 pb-8 relative">
            <div className="inline-flex items-center gap-2 mb-5">
              <span className="h-px w-6 bg-[#C8852A]" />
              <span className="text-[10px] tracking-[0.25em] uppercase text-[#C8852A] font-semibold">
                Early access
              </span>
            </div>

            {success ? (
              <div data-testid="waitlist-success">
                <div className="w-12 h-12 bg-[#C8852A] flex items-center justify-center mb-5 text-[#1A1A2E]">
                  <CheckCircle2 size={22} />
                </div>
                <DialogTitle className="font-display text-3xl font-black leading-tight mb-3 text-[#1A1A2E]">
                  You&apos;re <span className="italic text-[#C8852A]">in.</span>
                </DialogTitle>
                <DialogDescription className="text-sm text-[#1A1A2E]/70 leading-relaxed font-body">
                  {message}
                </DialogDescription>
                <button
                  onClick={() => handleClose(false)}
                  className="mt-8 w-full bg-[#1A1A2E] text-[#FAF7F2] hover:bg-[#C8852A] transition-colors px-6 py-3 text-sm font-medium tracking-wide"
                  data-testid="waitlist-done-button"
                >
                  Done
                </button>
              </div>
            ) : (
              <>
                <DialogTitle className="font-display text-3xl md:text-4xl font-black leading-[1.05] mb-3 text-[#1A1A2E]">
                  Join the{" "}
                  <span className="italic text-[#C8852A]">waitlist.</span>
                </DialogTitle>
                <DialogDescription className="text-sm text-[#1A1A2E]/70 leading-relaxed font-body mb-7">
                  Be first to try StellarStyle AI when we open invites. No
                  spam — just one heads-up email.
                </DialogDescription>

                <form onSubmit={handleSubmit} className="space-y-4" data-testid="waitlist-form">
                  <div>
                    <label
                      htmlFor="waitlist-name"
                      className="block text-[10px] uppercase tracking-[0.2em] text-[#1A1A2E]/60 font-semibold mb-2"
                    >
                      Name <span className="opacity-50 normal-case tracking-normal">(optional)</span>
                    </label>
                    <input
                      id="waitlist-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Adaeze"
                      className="w-full bg-transparent border border-[#1A1A2E]/20 px-4 py-3 text-sm text-[#1A1A2E] placeholder-[#1A1A2E]/35 focus:outline-none focus:border-[#C8852A] transition-colors"
                      data-testid="waitlist-name-input"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="waitlist-email"
                      className="block text-[10px] uppercase tracking-[0.2em] text-[#1A1A2E]/60 font-semibold mb-2"
                    >
                      Email
                    </label>
                    <input
                      id="waitlist-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@stellarstyle.ai"
                      className="w-full bg-transparent border border-[#1A1A2E]/20 px-4 py-3 text-sm text-[#1A1A2E] placeholder-[#1A1A2E]/35 focus:outline-none focus:border-[#C8852A] transition-colors"
                      data-testid="waitlist-email-input"
                    />
                  </div>

                  {error && (
                    <div
                      className="text-xs text-[#E84545] font-medium"
                      data-testid="waitlist-error"
                    >
                      {error}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full inline-flex items-center justify-center gap-2 bg-[#1A1A2E] text-[#FAF7F2] hover:bg-[#C8852A] transition-colors px-6 py-3.5 text-sm font-medium tracking-wide disabled:opacity-60 disabled:cursor-not-allowed"
                    data-testid="waitlist-submit-button"
                  >
                    {loading ? (
                      <>
                        <Loader2 size={16} className="animate-spin" />
                        Joining…
                      </>
                    ) : (
                      <>
                        Join the waitlist
                        <span aria-hidden="true">→</span>
                      </>
                    )}
                  </button>

                  <p className="text-[10px] text-[#1A1A2E]/45 text-center pt-2 leading-relaxed">
                    By joining you agree to receive product updates. Unsubscribe anytime.
                  </p>
                </form>
              </>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
