import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { Logo } from "@/components/landing/Logo";
import { useWaitlist } from "@/lib/waitlist-context";

const APP_LINKS = [
  { to: "/", label: "Home" },
  { to: "/catalog", label: "Catalog" },
  { to: "/try-on", label: "Try-On" },
  { to: "/dashboard", label: "Dashboard" },
];

export const SiteNav = () => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { openModal } = useWaitlist();
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      data-testid="app-navbar"
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        scrolled
          ? "backdrop-blur-xl bg-[#FAF7F2]/90 border-b border-[#1A1A2E]/10"
          : "bg-[#FAF7F2] border-b border-[#1A1A2E]/8"
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-10 h-20 flex items-center justify-between">
        <Link to="/" className="flex items-center" data-testid="appnav-logo">
          <Logo />
        </Link>

        <nav className="hidden md:flex items-center gap-10">
          {APP_LINKS.map((link) => {
            const active = location.pathname === link.to;
            return (
              <Link
                key={link.to}
                to={link.to}
                className={`relative text-sm font-medium transition-colors duration-200 ${
                  active ? "text-[#C8852A]" : "text-[#1A1A2E] hover:text-[#C8852A]"
                }`}
                data-testid={`appnav-link-${link.label.toLowerCase().replace(/[^a-z]/g, "")}`}
              >
                {link.label}
                {active && (
                  <span className="absolute -bottom-1 left-0 right-0 h-px bg-[#C8852A]" />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-3">
          <button
            onClick={openModal}
            className="hidden md:inline-flex items-center gap-2 bg-[#1A1A2E] text-[#FAF7F2] hover:bg-[#C8852A] transition-colors duration-300 px-5 py-2.5 text-sm font-medium tracking-wide"
            data-testid="appnav-try-free"
          >
            Try it free →
          </button>
          <button
            className="md:hidden text-[#1A1A2E]"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle menu"
            data-testid="appnav-mobile-toggle"
          >
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-[#1A1A2E]/10 bg-[#FAF7F2]">
          <div className="px-6 py-5 flex flex-col gap-3">
            {APP_LINKS.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                onClick={() => setMobileOpen(false)}
                className={`text-base font-medium ${
                  location.pathname === link.to ? "text-[#C8852A]" : "text-[#1A1A2E]"
                }`}
              >
                {link.label}
              </Link>
            ))}
            <button
              onClick={() => {
                setMobileOpen(false);
                openModal();
              }}
              className="mt-2 bg-[#1A1A2E] text-[#FAF7F2] px-5 py-2.5 text-sm font-medium"
            >
              Try it free →
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
