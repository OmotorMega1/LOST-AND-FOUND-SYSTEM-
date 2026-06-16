# StellarStyle AI — Product Requirements (PRD)

## Original Problem Statement
Build the complete StellarStyle AI V1 web application — Africa's first AI-powered virtual try-on fashion platform.

- Brand: Gold #C8852A, Navy #1A1A2E, Red #E84545, Ivory #FAF7F2
- Fonts: Playfair Display (display + italic accents), Inter (body)
- Tagline: "Wear it before you own it"

## Pages
1. `/` — Landing (hero + 6 sections, waitlist modal)
2. `/try-on` — 4-step virtual try-on flow
3. `/catalog` — Garment grid with style filters + search
4. `/dashboard` — Designer studio (overview / garments / upload / activity)
5. `/admin/waitlist` — Admin table + CSV export

## Architecture
**Backend** (`/app/backend/server.py`):
- `GET  /api/` — health
- `POST /api/waitlist` — email capture, case-insensitive dedup
- `GET  /api/waitlist/count`
- `GET  /api/garments?category=&style=&search=` — filterable list
- `GET  /api/garments/{id}`
- `POST /api/garments` — designer upload
- `POST /api/tryon` — creates session, bumps try_on_count, returns mock result
- `GET  /api/dashboard/stats` — total_tryons, total_garments, waitlist_total, views_week, top_garments, recent_activity
- `GET  /api/admin/waitlist` — full list
- `GET  /api/admin/waitlist/export` — streaming CSV

Seed: 14 garments inserted on startup if empty (categories: african/global/blend; tags: Ankara/Aso Ebi/Kente/Streetwear/Luxury).

**Frontend**:
- React Router with 5 routes
- Global `WaitlistProvider` context + Sonner Toaster mounted at App level
- `SiteNav` (inner pages) + `PageFrame` shared layout
- `GarmentVisual` component renders real photo OR pattern-based fallback (Ankara/Kente/Dots) over brand colors
- Editorial luxury aesthetic — sharp corners, gold accents, Playfair + Inter, hero Ken Burns zoom + dark navy gradient overlay

## What's Implemented (Dec 2025)
- All 5 pages live and functional end-to-end
- Real African fashion photos (Unsplash) on landing hero, showcase, and select catalog items
- Pattern fallbacks for unspecified garments
- Full waitlist capture with modal triggered from every CTA
- Try-on 4-step flow: drag-and-drop upload → catalog filter/select → 3-stage processing animation → result with download/share/restart
- Catalog grid + debounced search + style filters
- Dashboard sidebar nav, 4 stat cards, top performers, garment table, upload form, activity feed
- Admin waitlist table + working CSV export
- Toast notifications (sonner) across actions
- Subtle motion: Ken Burns zoom, staggered hero fade-up, scan line on processing

## Testing
- Iteration 1: 7/7 backend, 100% frontend
- Iteration 2: 17/17 backend, 100% frontend across all 5 pages

## Personas
- Style-conscious African consumers (try on Ankara/Kente/Aso Ebi instantly)
- Diaspora customers shopping local + global
- African designers uploading their pieces

## Backlog
**P0**
- Real virtual try-on engine (integrate Nano Banana / Sora)
- Designer auth + per-designer dashboard scoping
- Admin auth on `/admin/*`
**P1**
- Pricing tiers + Stripe checkout
- Email confirmation via Resend (waitlist + try-on completion)
- FAQ + testimonials + designer signup form
- Multi-language (English / French / Yoruba / Swahili)
**P2**
- Mobile camera-direct upload
- Saved looks gallery per user
- Share to social with branded watermark

## Next Action Items
- Add real auth (admin + designer)
- Integrate actual AI try-on engine
- Hook Stripe + Resend
