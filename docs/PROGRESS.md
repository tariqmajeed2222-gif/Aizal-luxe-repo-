# Aizal Luxe — Build Progress & Verification

Last updated: 2026-12-15

## What was built

A three-application monorepo (npm workspaces):

| App | Path | Stack | Port |
| --- | --- | --- | --- |
| Customer storefront | `apps/storefront` | Next.js 15 (App Router), React 19, Tailwind, shadcn-style UI | 3000 |
| Admin dashboard | `apps/admin` | Next.js 15 (App Router), React 19, Tailwind | 3001 |
| API + DB | `apps/api`, `packages/database` | NestJS 11, Prisma 6, PostgreSQL 17 | 4000 / 5432 |

Original "Aizal Luxe" brand identity (deep wine + cream + gold, Cormorant Garamond + Jost) — designed from scratch. Reference sites were consulted for general market understanding only; **no markup, copy, or assets were copied**.

## Storefront — implemented
- Home (hero carousel, category editorial grid, featured, new arrivals, collections, best sellers, testimonials, journal teaser)
- Shop with category/collection/size/colour/price filters, sort, pagination, mobile filter drawer
- Product detail: gallery, size selection, qty, add-to-bag, buy-now, accordions (fabric/care/shipping/returns), size guide, reviews (submit + list), related products, JSON-LD Product schema + per-product metadata
- Cart drawer + page (guest & authenticated, synced via session header / user)
- Checkout: 2-step (shipping → payment), saved addresses, card (mock) / COD, coupon code, free-shipping threshold, order summary
- Order confirmation, account area (login/register, orders + return requests, profile, addresses, change password, wishlist)
- Public order tracking, CMS pages, journal (list + article)
- Standalone Size Guide page (`/size-guide`) with standard Pakistani sizing chart (XS–XXL ↔ PK 8–18, inches + cm), how-to-measure guide and fit notes; linked from footer and the product size modal
- SEO: sitemap.ts, robots.ts, OpenGraph, per-page metadata
- Fully responsive; luxury hover/reveal animations

## Admin dashboard — implemented
- Login (role-gated: ADMIN/STAFF only), dark sidebar shell, responsive mobile drawer
- Dashboard (KPIs, monthly revenue chart, order pipeline, recent orders, low-stock, top products, recent returns)
- Products (CRUD, gallery picker, sizes, featured/new/best flags, archive/delete)
- Categories & Collections (CRUD)
- Inventory (summary, low/out tabs, quick ± adjust, movement history)
- Orders (tabs, payment filter, search, CSV export) + Order detail (status, payment, shipment tracking timeline, returns, customer, notes, timeline)
- Customers (search, stats) + Customer detail
- Returns (quick approve/reject/receive/refund + manage modal)
- Content/CMS (Banners, Pages, Journal — full CRUD)
- Marketing (Campaigns, Coupons, Subscribers + CSV export)
- Reports (Sales & Financials with date presets, revenue trend, top products, by category, by payment method; Inventory Valuation)
- Settings (Store, Commerce, Announcement, Audit Log)

All admin modules read/write through the live NestJS API and PostgreSQL.

## API — implemented (NestJS, `/api` prefix)
Auth (register/login/me/profile/password), Catalog (products, filters, categories, collections, pages, blog, banners, newsletter, coupons/validate, reviews, addresses), Cart, Orders (checkout, my orders, detail, track, returns), Admin (dashboard, products, categories, collections, inventory, customers, orders, shipments, returns, coupons, banners, pages, blog, campaigns, subscribers, reports/sales, reports/inventory, audit-logs, settings).

- JWT global guard (optional auth on public routes, role enforcement on admin), helmet, CORS, validation pipe
- Stock decremented in transaction on checkout; restocked on cancel/receive-return
- COD → PENDING; card (mock) → PAID/CONFIRMED; shipment DELIVERED marks COD paid; refund updates payment + order
- Coupons: percentage / fixed / free-shipping, min order, max discount, usage limit, expiry
- Audit log on admin mutations

## Verified end-to-end (live API, 2026-12-15)
- Customer login → add 2 variants to cart (PKR 124,500) → coupon WELCOME10 validated (10% off) → COD checkout created order `AL-2026-1008-429`, discount PKR 8,300, free shipping, cart cleared → public tracking returned the order
- Admin: order detail → status PROCESSING → shipment created (TCS, PACKED) → IN_TRANSIT → DELIVERED (order DELIVERED + COD payment marked PAID, 3 shipment events)
- Return flow: customer submitted `RET-2003` → admin APPROVED → RECEIVED (restock) → REFUNDED (order REFUNDED, payment refunded PKR 74,700)
- Inventory adjust (absolute qty) succeeded; dashboard/reports/settings/marketing endpoints all return data
- All 13 admin routes + all storefront routes return HTTP 200
- Browser screenshots captured for storefront (home, shop, product, checkout) and admin (login, dashboard, products, orders, marketing, reports, settings, cms, returns, inventory, customers)

## Intentionally not built / limitations (honest status)
1. **Automated QA suite** — skipped at the user's explicit request. Manual/API self-testing performed instead (above).
2. **Payments** — mock card only (`PAYMENT_MOCK_MODE`). No real gateway (Stripe/PayFast/easypaisa) wired; placeholders in `.env.example`.
3. **Email / campaigns** — campaigns are recorded and "sent" counter updates; no SMTP/provider delivery.
4. **File upload** — images are chosen by URL/gallery path, not browser upload; no object storage/CDN integration.
5. **Local PostgreSQL** — uses embedded-postgres for this dev machine (no system Postgres). Production should point `DATABASE_URL` at a managed/server PostgreSQL.
6. **Deployment** — not deployed to the live aizalluxe.com (requires explicit approval). Hostinger-oriented build/run notes in README.

## Running locally
```
npm run db:start      # embedded Postgres on :5432
npm run setup         # generate + push + seed (first time)
npm run dev           # API :4000, storefront :3000, admin :3001
```
Seeded admin: `admin@aizalluxe.com / Admin@123`. Seed resets all tables.
