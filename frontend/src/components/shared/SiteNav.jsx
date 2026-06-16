import { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Menu, X, LogOut, UserCircle2 } from "lucide-react";
import { Logo } from "@/components/landing/Logo";
import { useAuth } from "@/lib/auth-context";

const APP_LINKS = [
  { to: "/", label: "Home" },
  { to: "/catalog", label: "Catalog" },
  { to: "/try-on", label: "Try-On" },
  { to: "/pricing", label: "Pricing" },
  { to: "/dashboard", label: "Dashboard" },
];

export const SiteNav = () => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleLogout = async () => {
    await logout();
    setMenuOpen(false);
    setMobileOpen(false);
    navigate("/");
  };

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

        <nav className="hidden md:flex items-center gap-8">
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
          {user ? (
            <div className="hidden md:block relative">
              <button
                onClick={() => setMenuOpen(!menuOpen)}
                className="flex items-center gap-2 px-3 py-2 border border-[#1A1A2E]/20 hover:border-[#C8852A] transition-colors"
                data-testid="appnav-user-menu"
              >
                {user.picture ? (
                  <img
                    src={user.picture}
                    alt=""
                    className="w-7 h-7 object-cover"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="w-7 h-7 bg-[#C8852A] text-[#1A1A2E] flex items-center justify-center text-xs font-bold">
                    {(user.name || user.email || "?")[0].toUpperCase()}
                  </div>
                )}
                <span className="text-xs font-medium tracking-wide max-w-[120px] truncate">
                  {user.name || user.email}
                </span>
                {user.tier && user.tier !== "free" && (
                  <span className="text-[9px] uppercase tracking-[0.18em] bg-[#C8852A] text-[#1A1A2E] px-1.5 py-0.5 font-bold">
                    {user.tier}
                  </span>
                )}
              </button>
              {menuOpen && (
                <div className="absolute right-0 top-full mt-2 w-56 bg-[#FAF7F2] border border-[#1A1A2E]/15 shadow-lg z-50">
                  <div className="px-4 py-3 border-b border-[#1A1A2E]/10">
                    <div className="text-xs text-[#1A1A2E]/55 uppercase tracking-[0.15em]">
                      Signed in as
                    </div>
                    <div className="text-sm font-medium truncate mt-1">{user.email}</div>
                    <div className="text-[10px] uppercase tracking-[0.18em] text-[#C8852A] mt-1">
                      Tier: {user.tier || "free"}
                    </div>
                  </div>
                  <Link
                    to="/dashboard"
                    onClick={() => setMenuOpen(false)}
                    className="block px-4 py-3 text-sm hover:bg-[#C8852A]/10 hover:text-[#C8852A] transition-colors"
                  >
                    Dashboard
                  </Link>
                  <Link
                    to="/pricing"
                    onClick={() => setMenuOpen(false)}
                    className="block px-4 py-3 text-sm hover:bg-[#C8852A]/10 hover:text-[#C8852A] transition-colors"
                  >
                    Manage plan
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="w-full text-left px-4 py-3 text-sm border-t border-[#1A1A2E]/10 hover:bg-[#E84545] hover:text-[#FAF7F2] transition-colors flex items-center gap-2"
                    data-testid="appnav-logout"
                  >
                    <LogOut size={13} /> Log out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link
              to="/login"
              className="hidden md:inline-flex items-center gap-2 bg-[#1A1A2E] text-[#FAF7F2] hover:bg-[#C8852A] transition-colors duration-300 px-5 py-2.5 text-sm font-medium tracking-wide"
              data-testid="appnav-login"
            >
              <UserCircle2 size={14} /> Sign in
            </Link>
          )}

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
            {user ? (
              <button
                onClick={handleLogout}
                className="mt-2 bg-[#E84545] text-[#FAF7F2] px-5 py-2.5 text-sm font-medium inline-flex items-center justify-center gap-2"
              >
                <LogOut size={14} /> Log out
              </button>
            ) : (
              <Link
                to="/login"
                onClick={() => setMobileOpen(false)}
                className="mt-2 bg-[#1A1A2E] text-[#FAF7F2] px-5 py-2.5 text-sm font-medium text-center"
              >
                Sign in
              </Link>
            )}
            <Link
              to="/try-on"
              onClick={() => setMobileOpen(false)}
              className="bg-[#C8852A] text-[#1A1A2E] px-5 py-2.5 text-sm font-medium text-center"
            >
              Try it free →
            </Link>
          </div>
        </div>
      )}
    </header>
  );
};
