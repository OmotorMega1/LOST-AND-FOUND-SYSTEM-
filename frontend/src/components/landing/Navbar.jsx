import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { Logo } from "./Logo";

const NAV_LINKS = [
  { label: "How it works", href: "#how-it-works" },
  { label: "Fashion modes", href: "#fashion-modes" },
  { label: "For designers", href: "#designers" },
  { label: "Pricing", href: "/pricing", external: true },
];

export const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleAnchor = (href) => {
    setMobileOpen(false);
    const el = document.querySelector(href);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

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
          {NAV_LINKS.map((link) =>
            link.external ? (
              <Link
                key={link.href}
                to={link.href}
                className={`text-sm font-medium ${linkText} hover:text-[#C8852A] transition-colors duration-200 relative group`}
                data-testid={`nav-link-${link.href.replace(/[^a-z]/gi, "")}`}
              >
                {link.label}
                <span className="absolute left-0 -bottom-1 h-px w-0 bg-[#C8852A] transition-all duration-300 group-hover:w-full" />
              </Link>
            ) : (
              <a
                key={link.href}
                href={link.href}
                onClick={(e) => {
                  e.preventDefault();
                  handleAnchor(link.href);
                }}
                className={`text-sm font-medium ${linkText} hover:text-[#C8852A] transition-colors duration-200 relative group`}
                data-testid={`nav-link-${link.href.replace("#", "")}`}
              >
                {link.label}
                <span className="absolute left-0 -bottom-1 h-px w-0 bg-[#C8852A] transition-all duration-300 group-hover:w-full" />
              </a>
            )
          )}
        </nav>

        <div className="flex items-center gap-3">
          <Link
            to="/try-on"
            className={`hidden md:inline-flex items-center gap-2 ${ctaClasses} transition-colors duration-300 px-6 py-3 text-sm font-medium tracking-wide`}
            data-testid="navbar-try-free-button"
          >
            Try it free
            <span aria-hidden="true">→</span>
          </Link>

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

      {mobileOpen && (
        <div
          className="md:hidden border-t border-[#1A1A2E]/10 bg-[#FAF7F2]"
          data-testid="navbar-mobile-menu"
        >
          <div className="px-6 py-6 flex flex-col gap-4">
            {NAV_LINKS.map((link) =>
              link.external ? (
                <Link
                  key={link.href}
                  to={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="text-base font-medium text-[#1A1A2E] hover:text-[#C8852A]"
                >
                  {link.label}
                </Link>
              ) : (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={(e) => {
                    e.preventDefault();
                    handleAnchor(link.href);
                  }}
                  className="text-base font-medium text-[#1A1A2E] hover:text-[#C8852A]"
                >
                  {link.label}
                </a>
              )
            )}
            <Link
              to="/try-on"
              onClick={() => setMobileOpen(false)}
              className="mt-2 bg-[#1A1A2E] text-[#FAF7F2] px-6 py-3 text-sm font-medium text-center"
              data-testid="mobile-try-free-button"
            >
              Try it free →
            </Link>
          </div>
        </div>
      )}
    </header>
  );
};
