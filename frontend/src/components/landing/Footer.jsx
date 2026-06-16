import { Instagram, Twitter, Linkedin } from "lucide-react";
import { Logo } from "./Logo";

export const Footer = () => {
  return (
    <footer
      data-testid="site-footer"
      className="relative bg-[#1A1A2E] text-[#FAF7F2] py-20 overflow-hidden"
    >
      <div
        className="absolute inset-0 pattern-dots opacity-[0.04] text-[#C8852A] pointer-events-none"
        aria-hidden="true"
      />

      <div className="relative max-w-7xl mx-auto px-6 lg:px-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 items-start">
          <div className="md:col-span-7">
            <Logo light />
            <p
              className="mt-6 font-display italic text-2xl md:text-3xl leading-snug max-w-2xl text-[#FAF7F2]/90"
              data-testid="footer-tagline"
            >
              Africa&apos;s first full AI fashion-tech platform.
            </p>
            <p className="mt-4 text-sm text-[#FAF7F2]/50 max-w-md font-body leading-relaxed">
              Wear it before you own it. Built in Lagos, Nairobi, and Accra —
              for the world.
            </p>
          </div>

          <div className="md:col-span-5 grid grid-cols-2 gap-8">
            <div>
              <div className="text-xs uppercase tracking-[0.25em] text-[#C8852A] font-semibold mb-5">
                Platform
              </div>
              <ul className="space-y-3 text-sm text-[#FAF7F2]/75 font-body">
                <li>
                  <a href="#how-it-works" className="hover:text-[#C8852A] transition-colors">
                    How it works
                  </a>
                </li>
                <li>
                  <a href="#fashion-modes" className="hover:text-[#C8852A] transition-colors">
                    Fashion modes
                  </a>
                </li>
                <li>
                  <a href="#designers" className="hover:text-[#C8852A] transition-colors">
                    For designers
                  </a>
                </li>
                <li>
                  <a href="#pricing" className="hover:text-[#C8852A] transition-colors">
                    Pricing
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <div className="text-xs uppercase tracking-[0.25em] text-[#C8852A] font-semibold mb-5">
                Company
              </div>
              <ul className="space-y-3 text-sm text-[#FAF7F2]/75 font-body">
                <li>About</li>
                <li>Press</li>
                <li>Careers</li>
                <li>Contact</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-16 pt-8 border-t border-[#FAF7F2]/10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <p className="text-xs text-[#FAF7F2]/40 font-body tracking-wide">
            © {new Date().getFullYear()} StellarStyle AI. Crafted with intent.
          </p>
          <div className="flex items-center gap-5 text-[#FAF7F2]/60">
            <a href="#" aria-label="Instagram" className="hover:text-[#C8852A] transition-colors" data-testid="footer-social-instagram">
              <Instagram size={18} />
            </a>
            <a href="#" aria-label="Twitter" className="hover:text-[#C8852A] transition-colors" data-testid="footer-social-twitter">
              <Twitter size={18} />
            </a>
            <a href="#" aria-label="LinkedIn" className="hover:text-[#C8852A] transition-colors" data-testid="footer-social-linkedin">
              <Linkedin size={18} />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};
