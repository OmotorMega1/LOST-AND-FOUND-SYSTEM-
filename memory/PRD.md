# StellarStyle AI — Product Requirements (PRD)

## Original Problem Statement
Build a landing page for **StellarStyle AI** — Africa's first AI-powered virtual try-on fashion platform.
- Brand: Gold #C8852A, Deep Navy #1A1A2E, Red #E84545, Ivory #FAF7F2
- Fonts: Playfair Display (display + italic accents), Inter (body)
- Tagline: "Wear it before you own it"
- 7 sections: Navbar, Hero with mock try-on UI, Fashion Modes (dark navy), How it works, Style Showcase, CTA, Footer

## User Choices (verbatim)
- Imagery: Mix of pattern overlays + a few hero photos
- "Try it free" CTA: Open a Join waitlist email capture modal (backend-persisted)
- Animations: Subtle — hover states + fade-ins only
- Scope: Strictly the 7 sections in the brief

## Architecture
- **Stack**: FastAPI + MongoDB (Motor) + React 19 + Tailwind + shadcn/ui (Dialog) + lucide-react
- **Backend** (`/app/backend/server.py`):
  - `GET  /api/` — health check
  - `POST /api/waitlist` — email capture, case-insensitive dedup, returns success/already-on-list message
  - `GET  /api/waitlist/count` — public counter
  - Pydantic `EmailStr` validation, UUID ids, ISO datetimes
- **Frontend**:
  - Single route `/` → `LandingPage` (`/app/frontend/src/pages/LandingPage.jsx`)
  - Shared `WaitlistProvider` context — all CTAs trigger the same global modal
  - Components: Navbar, Hero (mock try-on card w/ tabs), FashionModes, HowItWorks, StyleShowcase, CTASection, Footer, WaitlistModal, Logo
  - Real African fashion photos from Unsplash for hero + showcase; SVG/CSS Ankara/Kente/dot patterns as low-opacity overlays

## What's Implemented (2025-12)
- Backend: waitlist endpoint with EmailStr validation, idempotent re-submits, count endpoint
- Frontend: all 7 sections built with editorial luxury typography, gold accents, sharp corners
- Hero mock try-on UI with switchable garment tabs (Ankara / Aso Ebi / Kente) and floating helper badges
- Fashion Modes 3-card grid on navy with CultureBlend™ Proprietary ribbon
- How it works 4-step grid with gold step numbers + hover invert
- Style Showcase 3 cards with image + color overlay + Ankara/Kente/dot pattern
- Waitlist modal (shadcn Dialog) with success state + 422 error array handling
- Sticky glassmorphism navbar with smooth-scroll links + mobile menu
- Custom selection + scrollbar styling

## Personas
- Style-conscious African consumers shopping locally + globally
- African designers wanting digital try-on for clients
- Diaspora customers wanting authentic Ankara/Kente/Aso Ebi

## Backlog (next phases)
**P0**
- Designer-facing dashboard (login → upload garments → analytics)
- Actual try-on engine integration (Sora/Nano Banana virtual try-on)
**P1**
- FAQ + testimonials sections
- Multi-language (English / French / Yoruba / Swahili)
- SEO meta tags + Open Graph images
- Pricing tiers (Free / Stylist / Designer)
**P2**
- Newsletter integration (Resend/SendGrid)
- Admin view for waitlist exports

## Next Action Items
- Hook waitlist into a real ESP for confirmation emails
- Build the actual try-on app behind the CTA
