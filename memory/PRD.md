# StellarStyle AI — Product Requirements (PRD)

## Vision
Africa's first AI-powered virtual try-on fashion platform — V1 launching now.

## Brand
- Colors: Gold #C8852A, Navy #1A1A2E, Red #E84545, Ivory #FAF7F2
- Fonts: Playfair Display (display + italic accents), Inter (body)
- Tagline: "Wear it before you own it"

## Pages (V1)
1. `/` — Landing (hero with Ken Burns photo, fashion modes, how it works, showcase, CTA, footer)
2. `/try-on` — 4-step Nano Banana virtual try-on (anonymous OR signed-in)
3. `/catalog` — Garment grid with style filters + search
4. `/dashboard` — Designer studio (protected, Google login required)
5. `/pricing` — 3 subscription tiers
6. `/login` — Google sign-in only
7. `/billing/success` — Stripe payment confirmation (protected)

## Architecture

**Backend** (`/app/backend/server.py`):
- `GET  /api/` — health
- `POST /api/auth/session` — exchange Emergent OAuth session_id for httpOnly cookie
- `GET  /api/auth/me`
- `POST /api/auth/logout`
- `GET  /api/garments?category=&style=&search=&mine=true`
- `GET  /api/garments/{id}`
- `POST /api/garments` (auth-aware; free=5 / studio=50 / atelier+=unlimited)
- `POST /api/tryon` (multipart photo + garment_id → real Gemini Nano Banana generation)
- `GET  /api/dashboard/stats` (per-user when authed, global when anonymous)
- `GET  /api/billing/tiers`
- `POST /api/billing/checkout` (requires auth)
- `GET  /api/billing/status/{session_id}` (requires auth)
- `POST /api/webhook/stripe`

**Integrations**:
- **Gemini Nano Banana** (`gemini-3.1-flash-image-preview`) via EMERGENT_LLM_KEY — real photoreal try-on
- **Stripe** (test mode `sk_test_emergent`) — 3 subscription tiers (Studio $29, Atelier $99, House $299)
- **Emergent Google OAuth** — designer login, 7-day httpOnly cookie
- (Resend deferred — no transactional emails yet)

**Frontend**:
- React Router with 7 routes
- Global `AuthProvider` + Sonner toaster
- `ProtectedRoute` for `/dashboard` + `/billing/success`
- `AuthCallback` handles `#session_id=` URL fragment before route resolution
- `SiteNav` (signed-in user menu with tier badge + logout) for inner pages
- Mobile camera support via `capture="user"` on file input
- `GarmentVisual` renders real photo OR pattern fallback

## Subscription Tiers
| Tier | Price | Garments | Try-ons | Extras |
|------|-------|----------|---------|--------|
| Free | $0 | 5 uploads | unlimited try-ons | — |
| Studio | $29/mo | 50 | 1,000 | Email support |
| Atelier | $99/mo | unlimited | 10,000 | Analytics + priority |
| House | $299/mo | unlimited | unlimited | Custom domain + dedicated AM |

## What changed in this iteration
- **Removed waitlist** completely (modal, context, section, POST /api/waitlist, count endpoint)
- **Removed admin module** (/admin/waitlist page, AdminProtectedRoute, /api/admin/* endpoints, bcrypt/JWT admin code, admin seed)
- Replaced "Join waitlist" CTAs with two clear paths:
  - "Try it free" → `/try-on` (anonymous, immediate)
  - "Get started free" → Google OAuth → `/dashboard`
- Login page is now Google-only (no admin tab)
- SiteNav mobile drawer "Join waitlist" replaced with "Try it free"

## Next Action Items
- Hook Resend for transactional emails (welcome + try-on completion)
- Add real Stripe webhook signature verification in production mode
- Designer analytics dashboard (charts of try-ons over time)
- "Save look" feature for signed-in users (persists try-on sessions to user)
- Mobile-first photo crop/rotate before upload
- SEO: meta tags + Open Graph images + sitemap
