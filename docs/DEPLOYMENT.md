# Preloved Medusa — Deployment Guide

Production deployment runs on [Railway](https://railway.app) project **prelovedmedusa**.

## Services

| Service | URL |
|---------|-----|
| Backend + Admin | https://medusa-backend-production-b838.up.railway.app |
| Admin dashboard | https://medusa-backend-production-b838.up.railway.app/app |
| Storefront | https://medusa-storefront-production-e6c3.up.railway.app |

## Deploy commands

```bash
# Backend (from repo root; Railway root directory is backend/)
cd backend && railway up . --path-as-root --service medusa-backend

# Storefront
cd storefront && railway up . --path-as-root --service medusa-storefront
```

Backend also auto-deploys on push to `main` when Railway GitHub integration is enabled.

## Required environment variables

### medusa-backend

| Variable | Description |
|----------|-------------|
| `DATABASE_URL` | PostgreSQL connection string (Railway Postgres) |
| `REDIS_URL` | Redis connection string (Railway Redis) |
| `STORE_CORS` | Storefront origin(s), comma-separated |
| `ADMIN_CORS` | Admin origin(s) |
| `AUTH_CORS` | Auth origin(s) |
| `JWT_SECRET` | Random secret for JWT signing |
| `COOKIE_SECRET` | Random secret for cookies |
| `MIDTRANS_SERVER_KEY` | Midtrans server key (sandbox or production) |
| `MIDTRANS_CLIENT_KEY` | Midtrans client key |
| `MIDTRANS_IS_PRODUCTION` | `true` or `false` |
| `BITESHIP_API_KEY` | Biteship API key |
| `BITESHIP_ORIGIN_POSTAL_CODE` | Origin postal code (default `12110`) |
| `RESEND_API_KEY` | Resend API key for order emails |
| `RESEND_FROM_EMAIL` | Sender address (must be verified in Resend) |
| `SENTRY_DSN` | Sentry DSN for backend error monitoring |

### medusa-storefront

| Variable | Description |
|----------|-------------|
| `NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY` | Publishable API key from Medusa Admin |
| `NEXT_PUBLIC_MEDUSA_BACKEND_URL` | Backend URL |
| `NEXT_PUBLIC_BASE_URL` | Storefront public URL |
| `NEXT_PUBLIC_DEFAULT_REGION` | Default region code (`id`) |
| `NEXT_PUBLIC_MIDTRANS_CLIENT_KEY` | Midtrans client key |
| `NEXT_PUBLIC_MIDTRANS_IS_PRODUCTION` | `true` or `false` |
| `NEXT_PUBLIC_SENTRY_DSN` | Sentry DSN for frontend error monitoring |

`NEXT_PUBLIC_*` variables are baked at **build time** — redeploy the storefront after changing them.

## Custom domain (Task 13)

```bash
# Storefront
railway domain yourdomain.com --service medusa-storefront

# Backend API (optional)
railway domain api.yourdomain.com --service medusa-backend
```

After DNS propagates, update env vars and redeploy:

```bash
railway variable set \
  NEXT_PUBLIC_MEDUSA_BACKEND_URL="https://api.yourdomain.com" \
  NEXT_PUBLIC_BASE_URL="https://yourdomain.com" \
  --service medusa-storefront

railway variable set \
  STORE_CORS="https://yourdomain.com" \
  AUTH_CORS="https://yourdomain.com,https://api.yourdomain.com" \
  --service medusa-backend
```

## Staging environment (Task 16)

```bash
railway environment create staging
```

Provision **separate** Postgres and Redis instances for staging — never share production databases.

Suggested staging workflow:

1. Create `staging` environment in Railway
2. Link the same GitHub repo; optionally deploy from a `staging` branch
3. Run migrations: `railway ssh --service medusa-backend -- "cd /app && node node_modules/.bin/medusa db:migrate"`
4. Seed: `railway ssh --service medusa-backend -- "cd /app && node node_modules/.bin/medusa exec ./src/scripts/seed-preloved-id.ts"`
5. Record staging URLs in this document

## Production scripts via SSH

`railway run` cannot reach `postgres.railway.internal` from local machines. Use SSH:

```bash
ssh railway-medusa-backend "cd /app && node node_modules/.bin/medusa exec ./src/scripts/seed-preloved-id.ts"
```

## Post-deploy checklist

1. Run `medusa db:migrate` on backend (automatic on deploy if configured)
2. Enable Midtrans payment provider on Indonesia region (Admin → Settings → Regions)
3. Set Midtrans notification URL: `https://<backend-url>/hooks/midtrans`
4. Add Biteship shipping options for Indonesia (Admin → Settings → Locations)
5. Verify storefront redirects to `/id`
6. Place a sandbox test order to confirm email + Sentry
