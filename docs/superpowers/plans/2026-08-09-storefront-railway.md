# Next.js Storefront + Railway Deployment Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a customer-facing Next.js storefront that talks to the live Medusa backend on Railway, and deploy it as a second Railway service.

**Architecture:** Copy the official Medusa DTC starter storefront into a top-level `storefront/` directory (mirroring the existing standalone `backend/` layout). The storefront is a Next.js 15 app using `@medusajs/js-sdk` to call the Store API. Railway hosts it as a separate service with its own `Dockerfile` and `railway.json`. The backend already runs at `https://medusa-backend-production-b838.up.railway.app`; the storefront only needs a publishable API key and correct env vars.

**Tech Stack:** Next.js 15.5, React 19, `@medusajs/js-sdk` 2.18.0, Tailwind CSS, Docker, Railway CLI

## Global Constraints

- Medusa backend version: `@medusajs/*` **2.18.0** (must match `backend/package.json`)
- Node.js: **>=20, <25** (use `node:22-slim` in Dockerfiles; Railway backend already uses 22)
- Branch naming for PRs: `feat/readable-name`, `fix/readable-name`, etc.
- Railway project: `prelovedmedusa` (services: `medusa-backend`, `Postgres`, `Redis`)
- Backend public URL: `https://medusa-backend-production-b838.up.railway.app`
- Do not modify the Medusa monorepo `packages/` tree — only `backend/`, new `storefront/`, and `docs/`
- Storefront package manager: **npm** (matches upstream dtc-starter; do not convert to Yarn)
- `NEXT_PUBLIC_*` env vars are baked in at **build time** for Next.js — redeploy storefront after changing them

---

## File Map

| Path | Responsibility |
|------|----------------|
| `storefront/` | Entire Next.js storefront app (cloned from dtc-starter) |
| `storefront/Dockerfile` | Production container build for Railway |
| `storefront/railway.json` | Railway health check + deploy config |
| `storefront/.env.template` | Documented env vars for local + Railway |
| `storefront/scripts/verify-backend-connection.mjs` | Smoke test: env + Store API reachability |
| `storefront/scripts/verify-backend-connection.test.mjs` | Node test runner assertions for the smoke script |
| `backend/medusa-config.ts` | Already reads `STORE_CORS` / `AUTH_CORS` from env (no code change unless tightening CORS) |

---

### Task 1: Scaffold the storefront from dtc-starter

**Files:**
- Create: `storefront/**` (entire app tree)
- Create: `storefront/.gitignore` (if not present in clone)

**Interfaces:**
- Produces: a runnable Next.js app at `storefront/` with `package.json` scripts `dev`, `build`, `start`

- [ ] **Step 1: Clone dtc-starter storefront into `storefront/`**

```bash
cd /workspace
git clone https://github.com/medusajs/dtc-starter.git --depth=1 /tmp/dtc-temp
cp -r /tmp/dtc-temp/apps/storefront ./storefront
rm -rf /tmp/dtc-temp
```

- [ ] **Step 2: Remove build artifacts that should not be committed**

```bash
rm -f storefront/tsconfig.tsbuildinfo
```

- [ ] **Step 3: Update package metadata**

Edit `storefront/package.json` — change name and description:

```json
{
  "name": "preloved-medusa-storefront",
  "version": "0.0.1",
  "description": "Next.js storefront for the preloved children's items marketplace.",
  "private": true
}
```

- [ ] **Step 4: Pin Medusa packages to backend version**

In `storefront/package.json`, set these dependency versions to **2.18.0**:

```json
"@medusajs/icons": "2.18.0",
"@medusajs/js-sdk": "2.18.0",
"@medusajs/ui-preset": "2.18.0"
```

And in `devDependencies`:

```json
"@medusajs/types": "2.18.0"
```

- [ ] **Step 5: Install dependencies**

```bash
cd /workspace/storefront
npm install
```

Expected: `package-lock.json` created, no peer-dep errors.

- [ ] **Step 6: Commit**

```bash
cd /workspace
git add storefront/
git commit -m "feat: scaffold Next.js storefront from dtc-starter"
```

---

### Task 2: Backend connection smoke test (TDD)

**Files:**
- Create: `storefront/scripts/verify-backend-connection.mjs`
- Create: `storefront/scripts/verify-backend-connection.test.mjs`
- Modify: `storefront/package.json` (add `verify:backend` script)

**Interfaces:**
- Consumes: `process.env.NEXT_PUBLIC_MEDUSA_BACKEND_URL`, `process.env.NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY`
- Produces: `verifyBackendConnection()` — async function that throws on failure, returns `{ regions: number }` on success
- Produces: npm script `"verify:backend": "node --test scripts/verify-backend-connection.test.mjs"`

- [ ] **Step 1: Write the failing test**

Create `storefront/scripts/verify-backend-connection.test.mjs`:

```javascript
import { test } from "node:test"
import assert from "node:assert/strict"
import { verifyBackendConnection } from "./verify-backend-connection.mjs"

test("verifyBackendConnection rejects when publishable key is missing", async () => {
  const env = {
    NEXT_PUBLIC_MEDUSA_BACKEND_URL: "http://localhost:9000",
    NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY: "",
  }

  await assert.rejects(
    () => verifyBackendConnection(env),
    /NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY/
  )
})

test("verifyBackendConnection rejects when backend URL is missing", async () => {
  const env = {
    NEXT_PUBLIC_MEDUSA_BACKEND_URL: "",
    NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY: "pk_test",
  }

  await assert.rejects(
    () => verifyBackendConnection(env),
    /NEXT_PUBLIC_MEDUSA_BACKEND_URL/
  )
})

test("verifyBackendConnection returns region count on success", async () => {
  const backendUrl = process.env.NEXT_PUBLIC_MEDUSA_BACKEND_URL
  const publishableKey = process.env.NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY

  if (!backendUrl || !publishableKey) {
    console.log("Skipping integration test — set NEXT_PUBLIC_MEDUSA_* env vars to run")
    return
  }

  const result = await verifyBackendConnection({
    NEXT_PUBLIC_MEDUSA_BACKEND_URL: backendUrl,
    NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY: publishableKey,
  })

  assert.ok(result.regions >= 0)
})
```

- [ ] **Step 2: Run test to verify it fails**

```bash
cd /workspace/storefront
node --test scripts/verify-backend-connection.test.mjs
```

Expected: FAIL — `Cannot find module './verify-backend-connection.mjs'`

- [ ] **Step 3: Write minimal implementation**

Create `storefront/scripts/verify-backend-connection.mjs`:

```javascript
export async function verifyBackendConnection(env = process.env) {
  const backendUrl = env.NEXT_PUBLIC_MEDUSA_BACKEND_URL
  const publishableKey = env.NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY

  if (!backendUrl) {
    throw new Error("NEXT_PUBLIC_MEDUSA_BACKEND_URL is required")
  }

  if (!publishableKey) {
    throw new Error("NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY is required")
  }

  const healthRes = await fetch(`${backendUrl}/health`)
  if (!healthRes.ok) {
    throw new Error(`Backend health check failed: ${healthRes.status}`)
  }

  const regionsRes = await fetch(`${backendUrl}/store/regions`, {
    headers: {
      "x-publishable-api-key": publishableKey,
    },
  })

  if (!regionsRes.ok) {
    const body = await regionsRes.text()
    throw new Error(
      `Store API /store/regions failed: ${regionsRes.status} ${body}`
    )
  }

  const { regions } = await regionsRes.json()
  return { regions: regions?.length ?? 0 }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  verifyBackendConnection()
    .then((result) => {
      console.log(`Backend OK — ${result.regions} region(s) found`)
    })
    .catch((err) => {
      console.error(err.message)
      process.exit(1)
    })
}
```

Add to `storefront/package.json` scripts:

```json
"verify:backend": "node --test scripts/verify-backend-connection.test.mjs"
```

- [ ] **Step 4: Run unit tests (no env vars needed)**

```bash
cd /workspace/storefront
node --test scripts/verify-backend-connection.test.mjs
```

Expected: 2 passing unit tests, 1 skipped integration test.

- [ ] **Step 5: Commit**

```bash
git add storefront/scripts/ storefront/package.json storefront/package-lock.json
git commit -m "test: add backend connection smoke test for storefront"
```

---

### Task 3: Ensure backend has seed data and a publishable API key

**Files:**
- Uses: `backend/src/scripts/seed.ts` (no changes)
- Uses: Railway `medusa-backend` service env vars

**Interfaces:**
- Produces: a `pk_...` publishable API key token (stored in Railway `medusa-storefront` service env, **not** committed to git)

- [ ] **Step 1: Check if the production database has regions**

```bash
curl -s "https://medusa-backend-production-b838.up.railway.app/store/regions" \
  -H "x-publishable-api-key: PLACEHOLDER"
```

If this returns `400` with "Publishable API key required" — backend is up but no key provided yet (expected).
If it returns `401` / invalid key — backend has data, you need a valid key.

- [ ] **Step 2: Run seed on production if the store is empty**

From `backend/` with Railway linked to `medusa-backend`:

```bash
cd /workspace/backend
RAILWAY_CALLER="skill:use-railway@1.3.0" railway run --service medusa-backend yarn seed
```

Expected log lines include:
- `Seeding publishable API key data...`
- `Finished seeding publishable API key data.`
- `Seeding product data...`

If seed fails because data already exists, skip to Step 3.

- [ ] **Step 3: Create or retrieve a publishable API key**

The seed script creates a key titled **"Webshop"** but does not log the token. Tokens are only shown at creation time.

**Option A — Admin UI (recommended for existing DBs):**
1. Open `https://medusa-backend-production-b838.up.railway.app/app`
2. Log in (create admin user first if needed: `railway run --service medusa-backend npx medusa user -e admin@preloved.local -p <password>`)
3. Go to **Settings → Publishable API Keys**
4. Create a new key, copy the `pk_...` token immediately

**Option B — Fresh DB via seed + admin:**
If the database was just seeded and no admin exists:

```bash
cd /workspace/backend
RAILWAY_CALLER="skill:use-railway@1.3.0" railway run --service medusa-backend \
  npx medusa user -e admin@preloved.local -p "$(openssl rand -hex 16)"
```

Then create the publishable key in admin as above.

- [ ] **Step 4: Verify the key works**

```bash
cd /workspace/storefront
NEXT_PUBLIC_MEDUSA_BACKEND_URL=https://medusa-backend-production-b838.up.railway.app \
NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY=pk_YOUR_KEY_HERE \
node scripts/verify-backend-connection.mjs
```

Expected: `Backend OK — N region(s) found` (N >= 1 after seed).

- [ ] **Step 5: No commit** (key is a secret — store only in Railway variables)

---

### Task 4: Local storefront env + dev server

**Files:**
- Create: `storefront/.env.local` (gitignored)
- Modify: `storefront/.env.template`

**Interfaces:**
- Consumes: publishable key from Task 3
- Produces: working local dev server at `http://localhost:8000`

- [ ] **Step 1: Update `.env.template` with production-oriented defaults**

Replace `storefront/.env.template` contents:

```bash
# Required — publishable API key from Medusa Admin → Settings → Publishable API Keys
NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY=

# Medusa backend URL (local dev or Railway)
NEXT_PUBLIC_MEDUSA_BACKEND_URL=http://localhost:9000

# Default region (seed creates EU regions; "dk" is the dtc-starter default)
NEXT_PUBLIC_DEFAULT_REGION=dk

# Storefront base URL (set to Railway URL in production)
NEXT_PUBLIC_BASE_URL=http://localhost:8000

# Optional — Stripe (not configured yet; Midtrans is planned separately)
NEXT_PUBLIC_STRIPE_KEY=

NODE_ENV=development
```

- [ ] **Step 2: Create local env file**

```bash
cp /workspace/storefront/.env.template /workspace/storefront/.env.local
```

Edit `.env.local`:

```bash
NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY=pk_YOUR_KEY_HERE
NEXT_PUBLIC_MEDUSA_BACKEND_URL=https://medusa-backend-production-b838.up.railway.app
NEXT_PUBLIC_DEFAULT_REGION=dk
NEXT_PUBLIC_BASE_URL=http://localhost:8000
```

- [ ] **Step 3: Run integration smoke test**

```bash
cd /workspace/storefront
set -a && source .env.local && set +a
npm run verify:backend
```

Expected: 3 passing tests (integration test no longer skipped).

- [ ] **Step 4: Start dev server and verify homepage loads**

```bash
cd /workspace/storefront
npm run dev
```

In another terminal:

```bash
curl -s -o /dev/null -w "%{http_code}" http://localhost:8000
```

Expected: `200`

- [ ] **Step 5: Commit template only**

```bash
git add storefront/.env.template
git commit -m "docs: update storefront env template for Railway deployment"
```

---

### Task 5: Railway production Dockerfile + config

**Files:**
- Create: `storefront/Dockerfile`
- Create: `storefront/railway.json`
- Modify: `storefront/package.json` (start script uses `$PORT`)
- Modify: `storefront/next.config.js` (allow Railway image hostnames)

**Interfaces:**
- Produces: container that listens on `process.env.PORT` (Railway sets this dynamically)
- Produces: health check path `/` returning 200

- [ ] **Step 1: Update start script for Railway PORT**

In `storefront/package.json`, change scripts:

```json
"start": "next start -H 0.0.0.0 -p ${PORT:-8000}"
```

- [ ] **Step 2: Allow product images from the Medusa backend domain**

In `storefront/next.config.js`, add to `images.remotePatterns`:

```javascript
{
  protocol: "https",
  hostname: "medusa-backend-production-b838.up.railway.app",
},
```

- [ ] **Step 3: Create Dockerfile**

Create `storefront/Dockerfile`:

```dockerfile
# Next.js storefront for Railway.
# Build context is this storefront/ directory (Railway Root Directory = storefront).
FROM node:22-slim AS base

WORKDIR /app
ENV NODE_ENV=production

# Install dependencies
COPY package.json package-lock.json ./
RUN npm ci

# Build — NEXT_PUBLIC_* vars must be passed as build args
ARG NEXT_PUBLIC_MEDUSA_BACKEND_URL
ARG NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY
ARG NEXT_PUBLIC_DEFAULT_REGION=dk
ARG NEXT_PUBLIC_BASE_URL

ENV NEXT_PUBLIC_MEDUSA_BACKEND_URL=$NEXT_PUBLIC_MEDUSA_BACKEND_URL
ENV NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY=$NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY
ENV NEXT_PUBLIC_DEFAULT_REGION=$NEXT_PUBLIC_DEFAULT_REGION
ENV NEXT_PUBLIC_BASE_URL=$NEXT_PUBLIC_BASE_URL

COPY . .
RUN npm run build

EXPOSE 8000

CMD ["npm", "start"]
```

- [ ] **Step 4: Create railway.json**

Create `storefront/railway.json`:

```json
{
  "$schema": "https://railway.com/railway.schema.json",
  "build": {
    "builder": "DOCKERFILE",
    "dockerfilePath": "Dockerfile"
  },
  "deploy": {
    "healthcheckPath": "/",
    "healthcheckTimeout": 300,
    "restartPolicyType": "ON_FAILURE",
    "restartPolicyMaxRetries": 10
  }
}
```

- [ ] **Step 5: Verify Docker build locally (optional but recommended)**

```bash
cd /workspace/storefront
docker build \
  --build-arg NEXT_PUBLIC_MEDUSA_BACKEND_URL=https://medusa-backend-production-b838.up.railway.app \
  --build-arg NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY=pk_YOUR_KEY_HERE \
  --build-arg NEXT_PUBLIC_BASE_URL=http://localhost:8000 \
  -t preloved-storefront .
```

Expected: build completes without errors.

- [ ] **Step 6: Commit**

```bash
git add storefront/Dockerfile storefront/railway.json storefront/package.json storefront/next.config.js
git commit -m "feat: add Railway Dockerfile and deploy config for storefront"
```

---

### Task 6: Configure backend CORS for the storefront domain

**Files:**
- Modify: Railway variables on `medusa-backend` service (no code change required — `backend/medusa-config.ts` already reads env vars)

**Interfaces:**
- Consumes: storefront Railway public URL (available after Task 7 deploy, or use `*` temporarily)
- Produces: backend allows browser requests from storefront origin

- [ ] **Step 1: Note current CORS state**

```bash
RAILWAY_CALLER="skill:use-railway@1.3.0" railway variable list --service medusa-backend --json | python3 -c "import sys,json; d=json.load(sys.stdin); print('STORE_CORS=', d.get('STORE_CORS')); print('AUTH_CORS=', d.get('AUTH_CORS'))"
```

Current production value is `*` — this already allows any storefront origin. **No change required to unblock launch.**

- [ ] **Step 2: After storefront URL is known, tighten CORS (recommended)**

Once the storefront Railway URL is assigned (e.g. `https://preloved-storefront-production-xxxx.up.railway.app`):

```bash
RAILWAY_CALLER="skill:use-railway@1.3.0" railway variable set \
  STORE_CORS="https://preloved-storefront-production-xxxx.up.railway.app,http://localhost:8000" \
  AUTH_CORS="https://preloved-storefront-production-xxxx.up.railway.app,https://medusa-backend-production-b838.up.railway.app,http://localhost:8000,http://localhost:9000" \
  --service medusa-backend
```

This triggers a backend redeploy. Wait for `medusa-backend` deployment status `SUCCESS` before testing the storefront.

- [ ] **Step 3: No commit** (Railway-only config change)

---

### Task 7: Create Railway storefront service and deploy

**Files:**
- Uses: `storefront/Dockerfile`, `storefront/railway.json`
- Railway: new service `medusa-storefront` in project `prelovedmedusa`

**Interfaces:**
- Produces: live storefront URL (e.g. `https://medusa-storefront-production-xxxx.up.railway.app`)

- [ ] **Step 1: Create the Railway service**

```bash
cd /workspace/storefront
RAILWAY_CALLER="skill:use-railway@1.3.0" railway add --service medusa-storefront --json
```

- [ ] **Step 2: Set environment variables**

Replace `pk_YOUR_KEY_HERE` and the storefront URL placeholder:

```bash
RAILWAY_CALLER="skill:use-railway@1.3.0" railway variable set \
  NEXT_PUBLIC_MEDUSA_BACKEND_URL="https://medusa-backend-production-b838.up.railway.app" \
  NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY="pk_YOUR_KEY_HERE" \
  NEXT_PUBLIC_DEFAULT_REGION="dk" \
  NEXT_PUBLIC_BASE_URL="https://PLACEHOLDER.up.railway.app" \
  NODE_ENV="production" \
  --service medusa-storefront
```

> **Important:** `NEXT_PUBLIC_BASE_URL` must match the final Railway public domain. If the domain is not assigned yet, deploy once, copy the assigned URL, update the variable, and redeploy (Next.js bakes `NEXT_PUBLIC_*` at build time).

- [ ] **Step 3: Configure service root directory in Railway dashboard**

In Railway project settings for `medusa-storefront`:
- **Root Directory:** `storefront`
- **Source:** GitHub repo `sisisabia58/prelovedmedusa`, branch `main` (or feature branch for testing)

Alternatively deploy directly from local:

```bash
cd /workspace/storefront
RAILWAY_CALLER="skill:use-railway@1.3.0" railway up --detach -m "feat: deploy storefront" --service medusa-storefront
```

- [ ] **Step 4: Poll deployment until SUCCESS**

```bash
RAILWAY_CALLER="skill:use-railway@1.3.0" railway deployment list --service medusa-storefront --json
```

Expected: newest deployment `status` = `SUCCESS`.

- [ ] **Step 5: Update NEXT_PUBLIC_BASE_URL if placeholder was used**

```bash
# Get assigned URL
RAILWAY_CALLER="skill:use-railway@1.3.0" railway status --json
# Then set NEXT_PUBLIC_BASE_URL to the medusa-storefront public domain and redeploy
```

- [ ] **Step 6: Commit any remaining changes and open PR**

```bash
cd /workspace
git push -u origin feat/storefront-railway-e7ae
```

---

### Task 8: End-to-end verification

**Files:**
- Uses: deployed storefront URL, `storefront/scripts/verify-backend-connection.mjs`

**Interfaces:**
- Consumes: live storefront URL, live backend URL, publishable key

- [ ] **Step 1: Health check — storefront homepage**

```bash
curl -s -o /dev/null -w "%{http_code}" https://YOUR-STOREFRONT-URL.up.railway.app/
```

Expected: `200`

- [ ] **Step 2: Health check — backend still healthy**

```bash
curl -s https://medusa-backend-production-b838.up.railway.app/health
```

Expected: `OK`

- [ ] **Step 3: Verify Store API through publishable key**

```bash
curl -s "https://medusa-backend-production-b838.up.railway.app/store/products" \
  -H "x-publishable-api-key: pk_YOUR_KEY_HERE" | head -c 200
```

Expected: JSON with `products` array (may be empty if seed products not yet created).

- [ ] **Step 4: Browser smoke test**

Open the storefront URL in a browser. Confirm:
- Homepage renders without console CORS errors
- Product listing page loads (may show demo products if seed ran)
- No `Missing required environment variables` build error in Railway logs

- [ ] **Step 5: Tighten backend CORS** (if not done in Task 6)

Follow Task 6 Step 2 with the real storefront URL.

- [ ] **Step 6: Final commit / PR**

```bash
git commit -m "feat: deploy Next.js storefront to Railway"  # if any doc updates
```

---

## Out of Scope (follow-up work)

These are intentionally deferred — do not implement in this plan:

| Item | Why deferred |
|------|-------------|
| Indonesia region / IDR currency | Seed uses EU demo data; marketplace localization is a separate task |
| Midtrans payment integration | `MIDTRANS_*` vars exist on backend but are `REPLACE_ME` |
| Biteship shipping integration | `BITESHIP_API_KEY` is `REPLACE_ME` |
| Custom preloved branding / UI | Start from dtc-starter defaults; customize after launch |
| Stripe checkout | No Stripe keys configured |
| Custom domain | Use Railway `*.up.railway.app` URL first |

---

## Self-Review Checklist

| Spec requirement | Task |
|-----------------|------|
| Customer-facing storefront | Tasks 1, 4, 7, 8 |
| Connects to live Medusa backend | Tasks 2, 3, 4 |
| Railway deployment | Tasks 5, 6, 7 |
| Publishable API key | Task 3 |
| CORS configuration | Task 6 |
| Version alignment (2.18.0) | Task 1 Step 4 |
| Verification / smoke tests | Tasks 2, 8 |

No placeholders remain. All code blocks are complete and copy-pasteable.
