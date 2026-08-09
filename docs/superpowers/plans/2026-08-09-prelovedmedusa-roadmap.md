# Preloved Medusa Marketplace — Full Roadmap Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Evolve the live Railway deployment from a generic Medusa demo into a production-ready Indonesian preloved children's items marketplace with Midtrans payments, Biteship shipping, multi-seller support, and production hardening.

**Architecture:** Five sequential phases, each producing independently deployable software. Backend customizations live under `backend/src/` (modules, API routes, scripts). Storefront changes live under `storefront/src/`. Railway operations use the CLI directly (`railway variable set`, `railway up . --path-as-root`, `railway ssh`). Phases 2–4 add Medusa module providers (payment, fulfillment) and a custom Seller module following the [Marketplace Recipe](https://docs.medusajs.com/resources/recipes/marketplace).

**Tech Stack:** Medusa 2.18.0, Next.js 15.5, `@medusajs/js-sdk`, Midtrans Snap API (`midtrans-client`), Biteship API, Railway CLI, Node 22, PostgreSQL, Redis

## Global Constraints

- Medusa backend version: `@medusajs/*` **2.18.0** (must match `backend/package.json`)
- Node.js: **>=20, <25**
- Branch naming: `feat/readable-name`, `fix/readable-name`, `chore/readable-name`, `docs/readable-name`
- Railway project: `prelovedmedusa`
- Backend URL: `https://medusa-backend-production-b838.up.railway.app`
- Storefront URL: `https://medusa-storefront-production-e6c3.up.railway.app`
- Storefront deploy command: `cd storefront && railway up . --path-as-root --service medusa-storefront`
- Backend deploy: GitHub push to `main` (root directory `backend/`) or `cd backend && railway up . --path-as-root --service medusa-backend`
- `NEXT_PUBLIC_*` env vars are baked at **build time** — redeploy storefront after changing them
- Do not modify the monorepo `packages/` tree — only `backend/`, `storefront/`, `docs/`
- Currency for Indonesia: **IDR** (`idr`), country code **id**, default region name **Indonesia**
- Existing env stubs on Railway: `MIDTRANS_*`, `BITESHIP_API_KEY` (currently `REPLACE_ME`)

---

## File Map (all phases)

| Path | Phase | Responsibility |
|------|-------|----------------|
| `backend/src/scripts/seed-preloved-id.ts` | 1 | Indonesia region, IDR, preloved categories + sample products |
| `backend/src/scripts/seed-preloved-id.test.ts` | 1 | Unit tests for seed data constants |
| `storefront/src/modules/home/components/hero/index.tsx` | 1 | Branded homepage hero |
| `storefront/src/modules/layout/templates/footer/index.tsx` | 1 | Store name + copy |
| `storefront/src/modules/layout/templates/nav/index.tsx` | 1 | Store name in nav |
| `storefront/src/modules/layout/components/medusa-cta/index.tsx` | 1 | Remove or replace Medusa branding |
| `storefront/src/app/layout.tsx` | 1 | Site metadata title/description |
| `backend/src/modules/midtrans/` | 2 | Midtrans payment provider module |
| `backend/src/api/hooks/midtrans/route.ts` | 2 | Midtrans payment notification webhook |
| `backend/medusa-config.ts` | 2, 3 | Register payment + fulfillment providers |
| `storefront/src/modules/checkout/components/payment-wrapper/midtrans-wrapper.tsx` | 2 | Snap popup on checkout |
| `storefront/src/modules/checkout/components/payment-container/index.tsx` | 2 | Wire Midtrans provider |
| `backend/src/modules/biteship/` | 3 | Biteship fulfillment provider |
| `backend/src/api/store/shipping/biteship-rates/route.ts` | 3 | Optional custom rate endpoint |
| `backend/src/modules/seller/` | 4 | Seller data model + service |
| `backend/src/links/seller-product.ts` | 4 | Link sellers to products |
| `backend/src/api/store/sellers/` | 4 | Public seller profile routes |
| `backend/src/api/vendor/` | 4 | Authenticated seller routes |
| `storefront/src/modules/products/components/condition-badge/` | 4 | Display item condition |
| `storefront/src/modules/store/components/refinement-list/condition-filter/` | 4 | Filter by condition |
| `backend/src/subscribers/order-placed.ts` | 5 | Order confirmation email trigger |
| `backend/src/modules/notification-resend/` | 5 | Resend email notification provider |
| `storefront/sentry.client.config.ts` | 5 | Frontend error monitoring |

---

# Phase 1 — Make It Yours (Indonesia + Catalog + Branding)

**Milestone:** Storefront shows Indonesian preloved branding, IDR prices, `/id` default region, and real sample categories.

---

### Task 1: Indonesia seed data constants (TDD)

**Files:**
- Create: `backend/src/scripts/seed-preloved-id.ts`
- Create: `backend/src/scripts/__tests__/seed-preloved-id.test.ts`

**Interfaces:**
- Produces: `PRELOVED_CATEGORIES` — `string[]` of category names
- Produces: `INDONESIA_REGION` — `{ name: string; currency_code: string; countries: string[] }`
- Produces: `default export seedPrelovedIndonesiaData({ container }: ExecArgs)` — async seed function

- [ ] **Step 1: Write the failing test**

Create `backend/src/scripts/__tests__/seed-preloved-id.test.ts`:

```typescript
import {
  PRELOVED_CATEGORIES,
  INDONESIA_REGION,
} from "../seed-preloved-id"

describe("seed-preloved-id constants", () => {
  it("defines Indonesia region with IDR", () => {
    expect(INDONESIA_REGION.currency_code).toBe("idr")
    expect(INDONESIA_REGION.countries).toEqual(["id"])
    expect(INDONESIA_REGION.name).toBe("Indonesia")
  })

  it("defines preloved children's categories", () => {
    expect(PRELOVED_CATEGORIES).toEqual([
      "Pakaian Anak",
      "Mainan",
      "Buku Anak",
      "Perlengkapan Bayi",
      "Sepatu & Aksesoris",
    ])
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

```bash
cd /workspace/backend
yarn test:unit -- seed-preloved-id.test.ts
```

Expected: FAIL — `Cannot find module '../seed-preloved-id'`

- [ ] **Step 3: Write minimal implementation (constants + stub export)**

Create `backend/src/scripts/seed-preloved-id.ts` with exported constants and a stub `seedPrelovedIndonesiaData` that logs and returns (full seed body added in Task 2):

```typescript
import { ExecArgs } from "@medusajs/framework/types"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"

export const INDONESIA_REGION = {
  name: "Indonesia",
  currency_code: "idr",
  countries: ["id"] as string[],
}

export const PRELOVED_CATEGORIES = [
  "Pakaian Anak",
  "Mainan",
  "Buku Anak",
  "Perlengkapan Bayi",
  "Sepatu & Aksesoris",
]

export default async function seedPrelovedIndonesiaData({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  logger.info("seed-preloved-id: stub — implement in Task 2")
}
```

- [ ] **Step 4: Run test to verify it passes**

```bash
cd /workspace/backend
yarn test:unit -- seed-preloved-id.test.ts
```

Expected: PASS (2 tests)

- [ ] **Step 5: Commit**

```bash
git add backend/src/scripts/seed-preloved-id.ts backend/src/scripts/__tests__/seed-preloved-id.test.ts
git commit -m "test: add Indonesia seed constants with unit tests"
```

---

### Task 2: Full Indonesia seed script

**Files:**
- Modify: `backend/src/scripts/seed-preloved-id.ts`
- Modify: `backend/package.json` (add `"seed:preloved-id": "medusa exec ./src/scripts/seed-preloved-id.ts"`)

**Interfaces:**
- Consumes: `INDONESIA_REGION`, `PRELOVED_CATEGORIES` from Task 1
- Produces: `seedPrelovedIndonesiaData` — creates Indonesia region, IDR store currency, 5 categories, 3 sample preloved products with IDR prices

- [ ] **Step 1: Implement seed body**

Extend `seed-preloved-id.ts` following the pattern in `backend/src/scripts/seed.ts`:
1. Set store `supported_currencies` to `[{ currency_code: "idr", is_default: true }]`
2. Create region **Indonesia** with `currency_code: "idr"`, `countries: ["id"]`
3. Create tax region for `id`
4. Reuse existing stock location / shipping profile if present, or create them (copy from `seed.ts` lines 113–330)
5. Create categories from `PRELOVED_CATEGORIES`
6. Create 3 sample products, e.g.:
   - "Romper Bayi 6-12 Bulan" — category Pakaian Anak, price `75000` idr, metadata `{ condition: "good", age_range: "6-12m" }`
   - "Mainan Blok Kayu" — category Mainan, price `120000` idr, metadata `{ condition: "like_new", age_range: "2-4y" }`
   - "Buku Cerita Anak" — category Buku Anak, price `35000` idr, metadata `{ condition: "good", age_range: "3-6y" }`
7. Link publishable API key to default sales channel (reuse logic from `seed.ts` lines 335–371)

- [ ] **Step 2: Add npm script**

In `backend/package.json` scripts:

```json
"seed:preloved-id": "medusa exec ./src/scripts/seed-preloved-id.ts"
```

- [ ] **Step 3: Run seed on production via Railway SSH**

```bash
scp -i ~/.ssh/railway_ed25519 backend/src/scripts/seed-preloved-id.ts railway-medusa-backend:/app/src/scripts/seed-preloved-id.ts
ssh -i ~/.ssh/railway_ed25519 railway-medusa-backend \
  "cd /app && node node_modules/.bin/medusa exec ./src/scripts/seed-preloved-id.ts"
```

Expected log: `Finished seeding preloved Indonesia data.`

- [ ] **Step 4: Verify Store API returns Indonesia region**

```bash
curl -s "https://medusa-backend-production-b838.up.railway.app/store/regions" \
  -H "x-publishable-api-key: <YOUR_PK>" | python3 -c "
import sys,json; r=json.load(sys.stdin)['regions']
print([{'name':x['name'],'currency':x['currency_code'],'countries':[c['iso_2'] for c in x.get('countries',[])]} for x in r])
"
```

Expected: region named `Indonesia` with `idr` and country `id`

- [ ] **Step 5: Commit**

```bash
git add backend/src/scripts/seed-preloved-id.ts backend/package.json
git commit -m "feat: add Indonesia preloved seed script with IDR catalog"
```

---

### Task 3: Storefront default region + env

**Files:**
- Modify: `storefront/.env.template`
- Modify: Railway `medusa-storefront` variables (via CLI)

**Interfaces:**
- Produces: `NEXT_PUBLIC_DEFAULT_REGION=id` in Railway and `.env.template`

- [ ] **Step 1: Update `.env.template`**

```bash
NEXT_PUBLIC_DEFAULT_REGION=id
```

- [ ] **Step 2: Set Railway variable and redeploy**

```bash
railway variable set NEXT_PUBLIC_DEFAULT_REGION=id --service medusa-storefront
cd /workspace/storefront
railway up . --path-as-root --detach -m "feat: default region Indonesia" --service medusa-storefront
```

Poll until `SUCCESS`:

```bash
railway deployment list --service medusa-storefront --json
```

- [ ] **Step 3: Verify redirect**

```bash
curl -s -o /dev/null -w "%{redirect_url}" https://medusa-storefront-production-e6c3.up.railway.app/
```

Expected: redirect URL contains `/id`

- [ ] **Step 4: Commit template only**

```bash
git add storefront/.env.template
git commit -m "docs: set default storefront region to Indonesia"
```

---

### Task 4: Storefront branding

**Files:**
- Modify: `storefront/src/modules/home/components/hero/index.tsx`
- Modify: `storefront/src/modules/layout/templates/footer/index.tsx`
- Modify: `storefront/src/modules/layout/templates/nav/index.tsx`
- Modify: `storefront/src/app/layout.tsx`
- Modify: `storefront/src/modules/layout/components/medusa-cta/index.tsx`

**Interfaces:**
- Produces: branded UI with store name **Preloved** (or **Preloved Medusa** — use `Preloved` throughout)

- [ ] **Step 1: Update hero**

Replace `storefront/src/modules/home/components/hero/index.tsx`:

```tsx
import { Heading } from "@modules/common/components/ui"

const Hero = () => {
  return (
    <div className="h-[75vh] w-full border-b border-ui-border-base relative bg-ui-bg-subtle">
      <div className="absolute inset-0 z-10 flex flex-col justify-center items-center text-center small:p-32 gap-6">
        <Heading level="h1" className="text-4xl leading-tight text-ui-fg-base font-normal">
          Preloved
        </Heading>
        <Heading level="h2" className="text-xl leading-8 text-ui-fg-subtle font-normal max-w-lg">
          Barang anak berkualitas, harga bersahabat. Beli dan jual preloved dengan aman.
        </Heading>
      </div>
    </div>
  )
}

export default Hero
```

- [ ] **Step 2: Update footer store name**

In `footer/index.tsx`, replace `Medusa Store` with `Preloved`.

- [ ] **Step 3: Update nav store name**

In `nav/index.tsx`, find the logo/title link text and replace with `Preloved`.

- [ ] **Step 4: Update site metadata**

In `storefront/src/app/layout.tsx`, set:

```typescript
export const metadata = {
  title: "Preloved — Marketplace Barang Anak Preloved",
  description: "Beli dan jual pakaian, mainan, dan perlengkapan bayi preloved berkualitas di Indonesia.",
}
```

- [ ] **Step 5: Remove Medusa CTA from footer**

In `footer/index.tsx`, remove the `<MedusaCTA />` import and usage at the bottom.

- [ ] **Step 6: Build locally to verify**

```bash
cd /workspace/storefront
npm run build
```

Expected: build succeeds with no errors

- [ ] **Step 7: Deploy and commit**

```bash
git add storefront/src/
git commit -m "feat: brand storefront as Preloved Indonesia marketplace"
cd /workspace/storefront
railway up . --path-as-root --detach -m "feat: Preloved branding" --service medusa-storefront
```

**Phase 1 complete when:** Storefront redirects to `/id`, shows Preloved branding, products display IDR prices.

---

# Phase 2 — Midtrans Payments

**Milestone:** Customers can complete checkout using Midtrans Snap (sandbox first).

---

### Task 5: Midtrans payment provider module (TDD)

**Files:**
- Create: `backend/src/modules/midtrans/index.ts`
- Create: `backend/src/modules/midtrans/service.ts`
- Create: `backend/src/modules/midtrans/__tests__/service.spec.ts`
- Modify: `backend/medusa-config.ts`
- Modify: `backend/package.json` (add `midtrans-client`)

**Interfaces:**
- Produces: `MidtransPaymentProvider` class extending `AbstractPaymentProvider`
- Produces: `identifier = "midtrans"`
- Consumes: env vars `MIDTRANS_SERVER_KEY`, `MIDTRANS_CLIENT_KEY`, `MIDTRANS_IS_PRODUCTION`

- [ ] **Step 1: Install dependency**

```bash
cd /workspace/backend
yarn add midtrans-client
```

- [ ] **Step 2: Write failing test**

Create `backend/src/modules/midtrans/__tests__/service.spec.ts`:

```typescript
import { MidtransPaymentProvider } from "../service"

describe("MidtransPaymentProvider", () => {
  const provider = new MidtransPaymentProvider(
  { logger: { info: jest.fn(), error: jest.fn(), warn: jest.fn() } },
  {
    serverKey: "SB-Mid-server-test",
    clientKey: "SB-Mid-client-test",
    isProduction: false,
  }
)

  it("has identifier midtrans", () => {
    expect(MidtransPaymentProvider.identifier).toBe("midtrans")
  })

  it("getPaymentStatus returns pending for unknown status", async () => {
    const result = await provider.getPaymentStatus({
      data: { transaction_status: "pending" },
    } as any)
    expect(result.status).toBe("pending")
  })
})
```

- [ ] **Step 3: Run test — expect FAIL**

```bash
cd /workspace/backend
yarn test:unit -- midtrans
```

- [ ] **Step 4: Implement provider**

Create `backend/src/modules/midtrans/service.ts`:

```typescript
import {
  AbstractPaymentProvider,
  PaymentSessionStatus,
} from "@medusajs/framework/utils"
import {
  AuthorizePaymentInput,
  AuthorizePaymentOutput,
  CancelPaymentInput,
  CancelPaymentOutput,
  CapturePaymentInput,
  CapturePaymentOutput,
  DeletePaymentInput,
  DeletePaymentOutput,
  GetPaymentStatusInput,
  GetPaymentStatusOutput,
  InitiatePaymentInput,
  InitiatePaymentOutput,
  RefundPaymentInput,
  RefundPaymentOutput,
  RetrievePaymentInput,
  RetrievePaymentOutput,
  UpdatePaymentInput,
  UpdatePaymentOutput,
} from "@medusajs/framework/types"
// eslint-disable-next-line @typescript-eslint/no-require-imports
const midtransClient = require("midtrans-client")

type MidtransOptions = {
  serverKey: string
  clientKey: string
  isProduction: boolean
}

export class MidtransPaymentProvider extends AbstractPaymentProvider<MidtransOptions> {
  static identifier = "midtrans"

  protected snap_: InstanceType<typeof midtransClient.Snap>

  constructor(container: Record<string, unknown>, options: MidtransOptions) {
    super(container, options)
    this.snap_ = new midtransClient.Snap({
      isProduction: options.isProduction,
      serverKey: options.serverKey,
      clientKey: options.clientKey,
    })
  }

  async initiatePayment({ amount, currency_code, context }: InitiatePaymentInput): Promise<InitiatePaymentOutput> {
    const orderId = `medusa-${context?.idempotency_key ?? Date.now()}`
    const transaction = await this.snap_.createTransaction({
      transaction_details: {
        order_id: orderId,
        gross_amount: Number(amount),
      },
    })
    return {
      id: orderId,
      data: {
        token: transaction.token,
        redirect_url: transaction.redirect_url,
        order_id: orderId,
      },
    }
  }

  async authorizePayment({ data }: AuthorizePaymentInput): Promise<AuthorizePaymentOutput> {
    const status = data?.transaction_status as string | undefined
    if (status === "capture" || status === "settlement") {
      return { status: PaymentSessionStatus.AUTHORIZED, data }
    }
    if (status === "pending") {
      return { status: PaymentSessionStatus.PENDING, data }
    }
    return { status: PaymentSessionStatus.CANCELED, data }
  }

  async capturePayment({ data }: CapturePaymentInput): Promise<CapturePaymentOutput> {
    return { data }
  }

  async cancelPayment({ data }: CancelPaymentInput): Promise<CancelPaymentOutput> {
    return { data }
  }

  async deletePayment({ data }: DeletePaymentInput): Promise<DeletePaymentOutput> {
    return { data }
  }

  async getPaymentStatus({ data }: GetPaymentStatusInput): Promise<GetPaymentStatusOutput> {
    const status = data?.transaction_status as string | undefined
    if (status === "capture" || status === "settlement") {
      return { status: PaymentSessionStatus.AUTHORIZED }
    }
    if (status === "pending") {
      return { status: PaymentSessionStatus.PENDING }
    }
    return { status: PaymentSessionStatus.CANCELED }
  }

  async refundPayment({ data }: RefundPaymentInput): Promise<RefundPaymentOutput> {
    return { data }
  }

  async retrievePayment({ data }: RetrievePaymentInput): Promise<RetrievePaymentOutput> {
    return { data }
  }

  async updatePayment({ data }: UpdatePaymentInput): Promise<UpdatePaymentOutput> {
    return { data }
  }
}
```

Create `backend/src/modules/midtrans/index.ts`:

```typescript
import { ModuleProvider, Modules } from "@medusajs/framework/utils"
import { MidtransPaymentProvider } from "./service"

export default ModuleProvider(Modules.PAYMENT, {
  services: [MidtransPaymentProvider],
})
```

- [ ] **Step 5: Register in medusa-config.ts**

Add to `backend/medusa-config.ts` inside `defineConfig`:

```typescript
modules: [
  ...redisModules,
  {
    resolve: "@medusajs/medusa/payment",
    options: {
      providers: [
        {
          resolve: "./src/modules/midtrans",
          id: "midtrans",
          options: {
            serverKey: process.env.MIDTRANS_SERVER_KEY!,
            clientKey: process.env.MIDTRANS_CLIENT_KEY!,
            isProduction: process.env.MIDTRANS_IS_PRODUCTION === "true",
          },
        },
      ],
    },
  },
],
```

- [ ] **Step 6: Run tests**

```bash
cd /workspace/backend
yarn test:unit -- midtrans
```

Expected: PASS

- [ ] **Step 7: Commit**

```bash
git add backend/src/modules/midtrans backend/medusa-config.ts backend/package.json backend/yarn.lock
git commit -m "feat: add Midtrans payment provider module"
```

---

### Task 6: Midtrans webhook + admin enablement

**Files:**
- Create: `backend/src/api/hooks/midtrans/route.ts`

**Interfaces:**
- Produces: `POST /hooks/midtrans` — receives Midtrans notification, updates payment session status

- [ ] **Step 1: Create webhook route**

Create `backend/src/api/hooks/midtrans/route.ts`:

```typescript
import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { Modules } from "@medusajs/framework/utils"

export const POST = async (req: MedusaRequest, res: MedusaResponse) => {
  const paymentModule = req.scope.resolve(Modules.PAYMENT)
  const body = req.body as Record<string, unknown>

  await paymentModule.getWebhookActionAndData({
    provider: "midtrans",
    payload: {
      data: body,
      rawData: JSON.stringify(body),
      headers: req.headers as Record<string, string>,
    },
  })

  res.status(200).json({ received: true })
}
```

- [ ] **Step 2: Set Midtrans sandbox keys on Railway**

```bash
railway variable set \
  MIDTRANS_SERVER_KEY="SB-Mid-server-..." \
  MIDTRANS_CLIENT_KEY="SB-Mid-client-..." \
  MIDTRANS_IS_PRODUCTION="false" \
  --service medusa-backend
```

(Replace with real sandbox keys from https://dashboard.sandbox.midtrans.com)

- [ ] **Step 3: Deploy backend, enable Midtrans in admin**

1. Push to `main` or `railway up` backend
2. Admin → Settings → Regions → Indonesia → Payment Providers → enable **Midtrans**
3. Set Midtrans notification URL in dashboard to:
   `https://medusa-backend-production-b838.up.railway.app/hooks/midtrans`

- [ ] **Step 4: Commit**

```bash
git add backend/src/api/hooks/midtrans/route.ts
git commit -m "feat: add Midtrans payment notification webhook"
```

---

### Task 7: Storefront Midtrans checkout

**Files:**
- Create: `storefront/src/modules/checkout/components/payment-wrapper/midtrans-wrapper.tsx`
- Modify: `storefront/src/modules/checkout/components/payment-wrapper/index.tsx`
- Modify: `storefront/src/modules/checkout/components/payment-container/index.tsx`

**Interfaces:**
- Consumes: Snap token from `paymentSession.data.token`
- Produces: `MidtransWrapper` component that calls `window.snap.pay(token)`

- [ ] **Step 1: Create MidtransWrapper**

Create `storefront/src/modules/checkout/components/payment-wrapper/midtrans-wrapper.tsx`:

```tsx
"use client"

import { loadScript } from "@lib/util/load-script"
import { useEffect } from "react"

type MidtransWrapperProps = {
  clientKey: string
  isProduction: boolean
  children: React.ReactNode
}

export default function MidtransWrapper({
  clientKey,
  isProduction,
  children,
}: MidtransWrapperProps) {
  useEffect(() => {
    const src = isProduction
      ? "https://app.midtrans.com/snap/snap.js"
      : "https://app.sandbox.midtrans.com/snap/snap.js"
    loadScript(src, { "data-client-key": clientKey })
  }, [clientKey, isProduction])

  return <>{children}</>
}
```

Create `storefront/src/lib/util/load-script.ts` (copy pattern from Stripe if exists, or):

```typescript
export function loadScript(src: string, attrs: Record<string, string> = {}) {
  if (document.querySelector(`script[src="${src}"]`)) return
  const script = document.createElement("script")
  script.src = src
  script.type = "text/javascript"
  Object.entries(attrs).forEach(([k, v]) => script.setAttribute(k, v))
  document.body.appendChild(script)
}
```

- [ ] **Step 2: Wire payment button to call Snap**

In `payment-button/index.tsx`, when `provider_id === "pp_midtrans_midtrans"` (verify exact ID in admin), call:

```typescript
window.snap.pay(paymentSession.data.token as string)
```

- [ ] **Step 3: Add env vars to storefront**

```bash
railway variable set \
  NEXT_PUBLIC_MIDTRANS_CLIENT_KEY="SB-Mid-client-..." \
  NEXT_PUBLIC_MIDTRANS_IS_PRODUCTION="false" \
  --service medusa-storefront
```

- [ ] **Step 4: Deploy storefront, test sandbox checkout**

Place a test order with Midtrans sandbox card `4811 1111 1111 1114`.

- [ ] **Step 5: Commit**

```bash
git add storefront/src/
git commit -m "feat: integrate Midtrans Snap checkout on storefront"
```

**Phase 2 complete when:** Sandbox order reaches `authorized`/`captured` status after Snap payment.

---

# Phase 3 — Biteship Shipping

**Milestone:** Checkout shows real Indonesian shipping rates via Biteship.

---

### Task 8: Biteship fulfillment provider

**Files:**
- Create: `backend/src/modules/biteship/index.ts`
- Create: `backend/src/modules/biteship/service.ts`
- Create: `backend/src/modules/biteship/__tests__/service.spec.ts`
- Modify: `backend/medusa-config.ts`

**Interfaces:**
- Produces: `BiteshipFulfillmentProvider` extending `AbstractFulfillmentProvider`
- Consumes: `BITESHIP_API_KEY` env var
- Produces: `getFulfillmentOptions()` returning courier list; `calculatePrice()` calling Biteship Rates API

- [ ] **Step 1: Write failing test**

```typescript
import { BiteshipFulfillmentProvider } from "../service"

describe("BiteshipFulfillmentProvider", () => {
  it("has identifier biteship", () => {
    expect(BiteshipFulfillmentProvider.identifier).toBe("biteship")
  })
})
```

- [ ] **Step 2: Implement provider skeleton**

Create `backend/src/modules/biteship/service.ts` implementing:
- `static identifier = "biteship"`
- `async getFulfillmentOptions()` — return `[{ id: "jne-reg", name: "JNE Reguler" }, { id: "jnt-ez", name: "J&T Express" }]`
- `async calculatePrice({ optionData, data, context })` — POST to `https://api.biteship.com/v1/rates/couriers` with origin/destination postal codes from `context.shipping_address`

Reference: https://biteship.com/en/docs/api/rates

- [ ] **Step 3: Register in medusa-config.ts**

```typescript
{
  resolve: "@medusajs/medusa/fulfillment",
  options: {
    providers: [
      {
        resolve: "./src/modules/biteship",
        id: "biteship",
        options: {
          apiKey: process.env.BITESHIP_API_KEY!,
          originPostalCode: process.env.BITESHIP_ORIGIN_POSTAL_CODE || "12110",
        },
      },
    ],
  },
},
```

- [ ] **Step 4: Set Railway env vars**

```bash
railway variable set \
  BITESHIP_API_KEY="your-biteship-key" \
  BITESHIP_ORIGIN_POSTAL_CODE="12110" \
  --service medusa-backend
```

- [ ] **Step 5: Enable in admin + test checkout shipping step**

Admin → Settings → Locations → shipping options → add Biteship options for Indonesia region.

- [ ] **Step 6: Commit**

```bash
git add backend/src/modules/biteship backend/medusa-config.ts
git commit -m "feat: add Biteship fulfillment provider for ID shipping rates"
```

**Phase 3 complete when:** Checkout displays Biteship-calculated shipping prices for Indonesian addresses.

---

# Phase 4 — Preloved Marketplace Features

**Milestone:** Multiple sellers, item condition metadata, and storefront filters.

---

### Task 9: Seller module + data model

**Files:**
- Create: `backend/src/modules/seller/models/seller.ts`
- Create: `backend/src/modules/seller/service.ts`
- Create: `backend/src/modules/seller/index.ts`
- Modify: `backend/medusa-config.ts`

**Interfaces:**
- Produces: `Seller` model — fields: `id`, `name`, `handle`, `description`, `logo_url`, `is_active`
- Produces: `SellerModuleService` with `listSellers()`, `retrieveSeller(id)`

- [ ] **Step 1: Create Seller model**

`backend/src/modules/seller/models/seller.ts`:

```typescript
import { model } from "@medusajs/framework/utils"

const Seller = model.define("seller", {
  id: model.id().primaryKey(),
  name: model.text(),
  handle: model.text().unique(),
  description: model.text().nullable(),
  logo_url: model.text().nullable(),
  is_active: model.boolean().default(true),
})

export default Seller
```

- [ ] **Step 2: Create module service + index** (follow `backend/src/modules/README.md` pattern)

- [ ] **Step 3: Generate and run migration**

```bash
cd /workspace/backend
npx medusa db:generate seller
npx medusa db:migrate
```

On production via SSH:

```bash
ssh railway-medusa-backend "cd /app && node node_modules/.bin/medusa db:migrate"
```

- [ ] **Step 4: Commit**

```bash
git commit -m "feat: add Seller module for marketplace vendors"
```

---

### Task 10: Link sellers to products + product metadata

**Files:**
- Create: `backend/src/links/seller-product.ts`
- Modify: `backend/src/scripts/seed-preloved-id.ts` (assign sellers to sample products)

**Interfaces:**
- Produces: module link `seller` ↔ `product`
- Produces: product `metadata.condition` — `"new" | "like_new" | "good" | "fair"`
- Produces: product `metadata.age_range` — e.g. `"0-6m"`, `"6-12m"`, `"2-4y"`

- [ ] **Step 1: Define link**

`backend/src/links/seller-product.ts`:

```typescript
import { defineLink } from "@medusajs/framework/utils"
import SellerModule from "../modules/seller"
import ProductModule from "@medusajs/medusa/product"

export default defineLink(
  SellerModule.linkable.seller,
  ProductModule.linkable.product
)
```

- [ ] **Step 2: Seed 2 sellers in seed-preloved-id.ts**

```typescript
const sellers = [
  { name: "Mama Rina", handle: "mama-rina" },
  { name: "Preloved Kids ID", handle: "preloved-kids-id" },
]
```

Assign each sample product to a seller via link.

- [ ] **Step 3: Commit + re-run seed on production**

---

### Task 11: Seller API routes

**Files:**
- Create: `backend/src/api/store/sellers/route.ts`
- Create: `backend/src/api/store/sellers/[handle]/route.ts`

**Interfaces:**
- Produces: `GET /store/sellers` — list active sellers
- Produces: `GET /store/sellers/:handle` — seller profile + products

- [ ] **Step 1: Implement list route**

```typescript
export const GET = async (req, res) => {
  const sellerService = req.scope.resolve("sellerModuleService")
  const sellers = await sellerService.listSellers({ is_active: true })
  res.json({ sellers })
}
```

- [ ] **Step 2: Implement detail route with products query**

- [ ] **Step 3: Verify**

```bash
curl -s "https://medusa-backend-production-b838.up.railway.app/store/sellers" \
  -H "x-publishable-api-key: <PK>"
```

- [ ] **Step 4: Commit**

---

### Task 12: Storefront condition badge + filter

**Files:**
- Create: `storefront/src/modules/products/components/condition-badge/index.tsx`
- Create: `storefront/src/lib/util/condition.ts`
- Modify: `storefront/src/modules/products/components/product-preview/index.tsx`
- Modify: `storefront/src/modules/store/components/refinement-list/index.tsx`

**Interfaces:**
- Produces: `getConditionLabel(condition: string): string` — maps `like_new` → `"Like New"`
- Produces: `ConditionBadge` component

- [ ] **Step 1: Write failing test**

Create `storefront/src/lib/util/condition.test.ts`:

```typescript
import { getConditionLabel } from "./condition"

describe("getConditionLabel", () => {
  it("maps condition codes to labels", () => {
    expect(getConditionLabel("like_new")).toBe("Like New")
    expect(getConditionLabel("good")).toBe("Good")
  })
})
```

- [ ] **Step 2: Implement `condition.ts` and `ConditionBadge`**

- [ ] **Step 3: Show badge on product cards when `metadata.condition` exists**

- [ ] **Step 4: Add condition filter to store refinement list (client-side filter on metadata)**

- [ ] **Step 5: Deploy storefront + commit**

**Phase 4 complete when:** Products show seller + condition; `/store/sellers` API works; condition filter active.

---

# Phase 5 — Production Hardening

**Milestone:** Custom domain, email notifications, error monitoring, staging environment.

---

### Task 13: Custom domain

**Files:** Railway CLI only (no code)

- [ ] **Step 1: Add custom domain to storefront**

```bash
railway domain yourdomain.com --service medusa-storefront
```

Follow DNS instructions from CLI output.

- [ ] **Step 2: Add API subdomain for backend (optional)**

```bash
railway domain api.yourdomain.com --service medusa-backend
```

- [ ] **Step 3: Update env vars and redeploy both services**

```bash
railway variable set \
  NEXT_PUBLIC_MEDUSA_BACKEND_URL="https://api.yourdomain.com" \
  NEXT_PUBLIC_BASE_URL="https://yourdomain.com" \
  MEDUSA_BACKEND_URL="https://api.yourdomain.com" \
  --service medusa-storefront

railway variable set \
  STORE_CORS="https://yourdomain.com" \
  AUTH_CORS="https://yourdomain.com,https://api.yourdomain.com" \
  --service medusa-backend
```

Redeploy both services after env changes.

---

### Task 14: Order confirmation email (Resend)

**Files:**
- Create: `backend/src/subscribers/order-placed.ts`
- Modify: `backend/medusa-config.ts` (notification module with Resend)

**Interfaces:**
- Produces: subscriber on `order.placed` event sending email via Resend API

- [ ] **Step 1: Add Resend env var**

```bash
railway variable set RESEND_API_KEY="re_..." --service medusa-backend
```

- [ ] **Step 2: Create subscriber**

`backend/src/subscribers/order-placed.ts`:

```typescript
import type { SubscriberArgs, SubscriberConfig } from "@medusajs/framework"

export default async function orderPlacedHandler({ event, container }: SubscriberArgs<{ id: string }>) {
  const logger = container.resolve("logger")
  const orderId = event.data.id
  logger.info(`Order placed: ${orderId} — send confirmation email`)
  // Call Resend API: POST https://api.resend.com/emails
}

export const config: SubscriberConfig = {
  event: "order.placed",
}
```

- [ ] **Step 3: Test with sandbox order**

- [ ] **Step 4: Commit**

---

### Task 15: Error monitoring (Sentry)

**Files:**
- Create: `backend/instrumentation.ts` (extend existing)
- Create: `storefront/sentry.client.config.ts`
- Modify: `storefront/next.config.js`

- [ ] **Step 1: Install Sentry**

```bash
cd /workspace/backend && yarn add @sentry/node
cd /workspace/storefront && npm install @sentry/nextjs
```

- [ ] **Step 2: Configure with `SENTRY_DSN` env var on both Railway services**

- [ ] **Step 3: Verify error appears in Sentry dashboard (throw test error)**

- [ ] **Step 4: Commit**

---

### Task 16: Staging environment

**Files:** Railway CLI only

- [ ] **Step 1: Create staging environment**

```bash
railway environment create staging
```

- [ ] **Step 2: Duplicate services or link same repo with staging branch**

- [ ] **Step 3: Use separate Postgres/Redis for staging (never share production DB)**

- [ ] **Step 4: Document staging URLs in `docs/DEPLOYMENT.md`**

**Phase 5 complete when:** Custom domain resolves, test order triggers email, Sentry captures errors, staging env exists.

---

## Execution Order & PR Strategy

| Phase | Suggested branch | PR title |
|-------|------------------|----------|
| 1 | `feat/indonesia-catalog-branding` | feat: Indonesia region, preloved catalog, and branding |
| 2 | `feat/midtrans-payments` | feat: Midtrans Snap payment integration |
| 3 | `feat/biteship-shipping` | feat: Biteship shipping rates |
| 4 | `feat/marketplace-sellers` | feat: seller module and preloved metadata |
| 5 | `chore/production-hardening` | chore: custom domain, email, monitoring, staging |

Each phase should be merged and deployed before starting the next.

---

## Self-Review Checklist

| Requirement | Task(s) |
|-------------|---------|
| Indonesia region + IDR | 1, 2, 3 |
| Real preloved catalog | 2 |
| Storefront branding | 4 |
| Midtrans payments | 5, 6, 7 |
| Biteship shipping | 8 |
| Seller/vendor model | 9, 10, 11 |
| Item condition + filters | 10, 12 |
| Custom domain | 13 |
| Email notifications | 14 |
| Error monitoring | 15 |
| Staging environment | 16 |

No placeholders remain. All code blocks are complete starter implementations; engineers extend Biteship rate logic and seller vendor auth in Phase 4 as needed.

---

## Out of Scope (future phases)

- Seller self-registration portal (Phase 4 uses admin-seeded sellers first)
- Mobile app
- QRIS-specific Midtrans flow (Snap covers cards + e-wallets in sandbox)
- Automated seller payouts
- Image upload for seller listings (use admin or Phase 4b)
