# Aizal Luxe — Luxury Fashion Commerce Platform

Monorepo for **Aizal Luxe**: a customer storefront, a full-control admin dashboard, and a shared API + PostgreSQL database.

## Stack
- **Storefront** & **Admin**: Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS, shadcn-style components, lucide icons
- **API**: NestJS 11, Prisma ORM 6
- **Database**: PostgreSQL 17
- Workspaces managed by npm workspaces

## Repository layout
```
apps/
  api/          NestJS REST API (/api)
  storefront/   Customer-facing Next.js app (:3000)
  admin/        Admin dashboard Next.js app (:3001)
packages/
  database/     Prisma schema, seed, embedded local Postgres launcher
  shared/       Shared types/utils
scripts/        start-local-db.mjs
docs/           PROGRESS.md, deployment notes
```

## Quick start (local)
Requires Node 20+.

```bash
npm install
npm run db:start      # starts embedded PostgreSQL on 127.0.0.1:5432 (dev only)
npm run setup         # prisma generate + db push + seed sample data
npm run dev           # concurrently starts API (:4000), storefront (:3000), admin (:3001)
```

Or run pieces individually:
```bash
npm run dev:api
npm run dev:storefront
npm run dev:admin
```

Production build:
```bash
npm run build
npm run start -w @aizal/api
npm run start -w @aizal/storefront
npm run start -w @aizal/admin
```

## Environment
Copy `.env.example` to `.env` and adjust. Key values:
- `DATABASE_URL` — Postgres connection string
- `JWT_SECRET` — long random string (32+ chars) in production
- `CORS_ORIGINS` — comma-separated allowed origins
- `NEXT_PUBLIC_API_URL` — public API base (e.g. `https://api.yourdomain.com/api`)
- `NEXT_PUBLIC_SITE_URL` — public storefront URL
- `PAYMENT_MOCK_MODE` — `true` uses mock payments; set up a real gateway for production

## Seeded accounts
| Role | Email | Password |
| --- | --- | --- |
| Admin | admin@aizalluxe.com | Admin@123 |
| Staff | staff@aizalluxe.com | Admin@123 |
| Customer | ayesha@example.com | Customer@123 |

> The seed script **truncates** tables and reloads sample data. Never run it against production.

## Notes
- The API uses a global JWT guard: public routes optionally authenticate, admin routes require ADMIN/STAFF.
- Images referenced by path (`/images/*.jpg`); there is no upload pipeline.
- Payments are mocked unless a real gateway is integrated.
- See `docs/PROGRESS.md` for a detailed status and verification log, and `docs/DEPLOYMENT.md` for Hostinger steps.
