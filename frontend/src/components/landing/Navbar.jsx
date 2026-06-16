import { useState, useEffect } from "react";
import { Menu, X } from "lucide-react";
import { Logo } from "./Logo";
import { useWaitlist } from "@/lib/waitlist-context";

const NAV_LINKS = [
  { label: "How it works", href: "#how-it-works" },
  { label: "Fashion modes", href: "#fashion-modes" },
  { label: "For designers", href: "#designers" },
  { label: "Pricing", href: "#pricing" },
];

export const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { openModal } = useWaitlist();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleClick = (href) => {
    setMobileOpen(false);
    const el = document.querySelector(href);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  // At top: over dark hero → light text. Scrolled: glass + dark text.
  const linkText = scrolled ? "text-[#1A1A2E]" : "text-[#FAF7F2]";
  const ctaClasses = scrolled
    ? "bg-[#1A1A2E] text-[#FAF7F2] hover:bg-[#C8852A]"
    : "bg-[#C8852A] text-[#1A1A2E] hover:bg-[#FAF7F2]";
  const mobileBtnColor = scrolled ? "text-[#1A1A2E]" : "text-[#FAF7F2]";

  return (
    <header
      data-testid="site-navbar"
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? "backdrop-blur-xl bg-[#FAF7F2]/85 border-b border-[#1A1A2E]/10"
          : "bg-transparent"
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-10 h-20 flex items-center justify-between">
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          className="flex items-center"
          data-testid="navbar-logo-link"
        >
          <Logo light={!scrolled} />
        </a>

        <nav className="hidden md:flex items-center gap-10">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={(e) => {
                e.preventDefault();
                handleClick(link.href);
              }}
              className={`text-sm font-medium ${linkText} hover:text-[#C8852A] transition-colors duration-200 relative group`}
              data-testid={`nav-link-${link.href.replace("#", "")}`}
            >
              {link.label}
              <span className="absolute left-0 -bottom-1 h-px w-0 bg-[#C8852A] transition-all duration-300 group-hover:w-full" />
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <button
            onClick={openModal}
            className={`hidden md:inline-flex items-center gap-2 ${ctaClasses} transition-colors duration-300 px-6 py-3 text-sm font-medium tracking-wide`}
            data-testid="navbar-try-free-button"
          >
            Try it free
            <span aria-hidden="true">→</span>
          </button>

          <button
            className={`md:hidden ${mobileBtnColor}`}
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle menu"
            data-testid="navbar-mobile-toggle"
          >
            {mobileOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div
          className="md:hidden border-t border-[#1A1A2E]/10 bg-[#FAF7F2]"
          data-testid="navbar-mobile-menu"
        >
          <div className="px-6 py-6 flex flex-col gap-4">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={(e) => {
                  e.preventDefault();
                  handleClick(link.href);
                }}
                className="text-base font-medium text-[#1A1A2E] hover:text-[#C8852A]"
                data-testid={`mobile-nav-link-${link.href.replace("#", "")}`}
              >
                {link.label}
              </a>
            ))}
            <button
              onClick={() => {
                setMobileOpen(false);
                openModal();
              }}
              className="mt-2 bg-[#1A1A2E] text-[#FAF7F2] px-6 py-3 text-sm font-medium"
              data-testid="mobile-try-free-button"
            >
              Try it free →
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
