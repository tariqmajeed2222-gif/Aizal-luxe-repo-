# Deployment — Hostinger (Node.js apps)

The platform is three Node processes behind a reverse proxy:

| Process | Start command | Suggested port |
| --- | --- | --- |
| API (NestJS) | `node apps/api/dist/main.js` | 4000 |
| Storefront (Next.js) | `npm run start -w @aizal/storefront` | 3000 |
| Admin (Next.js) | `npm run start -w @aizal/admin` | 3001 |

Hostinger VPS with Node 20+ is recommended (managed "Node.js" hosting on shared plans cannot run three long-lived servers or a database).

## 1. Database
Create a PostgreSQL 15+ database via hPanel (or use Hostinger's managed Postgres if available). Copy its connection string to `DATABASE_URL`.

```bash
DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/DB_NAME?schema=public"
```

## 2. Install & build
```bash
git clone <repo> aizal && cd aizal
npm ci
npm run db:generate
npm run db:push          # or `prisma migrate deploy` if you generate migrations
# first environment only:
npm run db:seed          # WARNING: truncates tables — never on production data
npm run build
```

## 3. Environment
Create `.env` (root — shared by API) with production values:
```
NODE_ENV=production
DATABASE_URL="postgresql://…"
JWT_SECRET="<64-char random>"
CORS_ORIGINS="https://www.yourdomain.com,https://admin.yourdomain.com"
NEXT_PUBLIC_API_URL="https://api.yourdomain.com/api"
NEXT_PUBLIC_SITE_URL="https://www.yourdomain.com"
PAYMENT_MOCK_MODE="true"   # replace with real gateway
```
`NEXT_PUBLIC_*` values are baked at **build** time, so set them before `npm run build`.

## 4. Run with PM2
```bash
npm i -g pm2
pm2 start apps/api/dist/main.js --name aizal-api
pm2 start npm --name aizal-store -w -- start -w @aizal/storefront
pm2 start npm --name aizal-admin -w -- start -w @aizal/admin
pm2 save && pm2 startup
```

## 5. Reverse proxy (nginx)
Route `www.yourdomain.com` → :3000, `admin.yourdomain.com` → :3001, `api.yourdomain.com` → :4000.
```nginx
server {
  server_name www.yourdomain.com;
  location / { proxy_pass http://127.0.0.1:3000; proxy_set_header Host $host; proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for; proxy_set_header X-Forwarded-Proto $scheme; }
}
```
Repeat for the admin and API hosts. Issue TLS certs (hPanel/Let's Encrypt).

## 6. DNS & go-live
- The **existing live site at aizalluxe.com must not be modified, deleted, redirected, or interrupted**.
- Deploy to a staging subdomain first (e.g. `staging.yourdomain.com`) and verify.
- Cut over the primary domain **only with explicit owner approval**, updating DNS A/CNAME records.

## Production checklist (not yet done — requires real credentials)
- [ ] Real payment gateway (Stripe / PayFast / easypaisa) instead of mock
- [ ] Transactional email provider for orders and campaigns
- [ ] Object storage/CDN for product image uploads
- [ ] Automated backups for PostgreSQL
- [ ] Monitoring & log aggregation
- [ ] Additional automated test coverage (intentionally skipped in this build)
