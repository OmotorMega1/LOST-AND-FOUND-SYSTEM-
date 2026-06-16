import { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Lock, Sparkles, ShieldCheck, Camera } from "lucide-react";
import { Logo } from "@/components/landing/Logo";
import { loginWithGoogle } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";

export default function LoginPage() {
  const navigate = useNavigate();
  const { user, loading } = useAuth();

  useEffect(() => {
    if (!loading && user) navigate("/dashboard", { replace: true });
  }, [loading, user, navigate]);

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#1A1A2E] flex flex-col" data-testid="login-page">
      <header className="px-6 lg:px-10 h-20 flex items-center justify-between border-b border-[#1A1A2E]/8">
        <Link to="/" className="flex items-center" data-testid="login-logo">
          <Logo />
        </Link>
        <Link
          to="/"
          className="text-xs uppercase tracking-[0.2em] text-[#1A1A2E]/55 hover:text-[#C8852A] font-semibold"
        >
          ← Back to home
        </Link>
      </header>

      <main className="flex-1 flex items-center justify-center px-6 py-16">
        <div className="w-full max-w-md">
          <div className="inline-flex items-center gap-2 mb-5">
            <span className="h-px w-8 bg-[#C8852A]" />
            <span className="text-xs tracking-[0.25em] uppercase text-[#C8852A] font-semibold">
              Get started free
            </span>
          </div>
          <h1 className="font-display text-4xl md:text-5xl font-black leading-[1.05] tracking-tight mb-3">
            Step into your <span className="italic text-[#C8852A]">studio.</span>
          </h1>
          <p className="text-sm text-[#1A1A2E]/65 mb-10">
            One click with Google. No passwords, no friction. Save your looks,
            list garments, track try-ons.
          </p>

          <button
            onClick={loginWithGoogle}
            className="w-full inline-flex items-center justify-center gap-3 bg-[#1A1A2E] text-[#FAF7F2] hover:bg-[#C8852A] hover:text-[#1A1A2E] transition-colors px-6 py-4 text-sm font-medium tracking-wide"
            data-testid="google-signin-button"
          >
            <GoogleIcon />
            Continue with Google
            <ArrowRight size={16} />
          </button>

          <div className="grid grid-cols-3 gap-3 mt-10 text-center">
            <Feature icon={<Sparkles size={14} />} label="Virtual try-on" />
            <Feature icon={<Camera size={14} />} label="Save looks" />
            <Feature icon={<ShieldCheck size={14} />} label="Secure" />
          </div>

          <p className="mt-10 text-[10px] uppercase tracking-[0.2em] text-[#1A1A2E]/40 text-center">
            By continuing you agree to the Terms &amp; Privacy.
          </p>
        </div>
      </main>
    </div>
  );
}

const Feature = ({ icon, label }) => (
  <div className="border border-[#1A1A2E]/15 p-3">
    <div className="text-[#C8852A] flex justify-center mb-2">{icon}</div>
    <div className="text-[10px] uppercase tracking-[0.18em] text-[#1A1A2E]/65 font-semibold">
      {label}
    </div>
  </div>
);

const GoogleIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
    <path
      d="M22.5 12.27c0-.79-.07-1.55-.2-2.27H12v4.31h5.92c-.26 1.37-1.05 2.53-2.23 3.31v2.74h3.6c2.11-1.94 3.33-4.81 3.33-8.09z"
      fill="#4285F4"
    />
    <path
      d="M12 23c3.01 0 5.53-1 7.37-2.7l-3.6-2.74c-1 .67-2.28 1.07-3.77 1.07-2.9 0-5.36-1.96-6.24-4.6H2.04v2.83C3.87 20.53 7.66 23 12 23z"
      fill="#34A853"
    />
    <path
      d="M5.76 14.03A6.59 6.59 0 0 1 5.42 12c0-.71.12-1.4.34-2.03V7.14H2.04A11 11 0 0 0 1 12c0 1.78.42 3.46 1.04 4.86l3.72-2.83z"
      fill="#FBBC04"
    />
    <path
      d="M12 5.4c1.64 0 3.11.56 4.27 1.66l3.2-3.2C17.53 2 15 1 12 1 7.66 1 3.87 3.47 2.04 7.14l3.72 2.83C6.64 7.36 9.1 5.4 12 5.4z"
      fill="#EA4335"
    />
  </svg>
);
