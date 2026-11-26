# StackBreakEven (`stackbreakeven.com`)

**Cloud & AI Infrastructure Break-Even Atlas** — a deterministic cost-modeling web application built to uncover hidden infrastructure bill cliffs and calculate exact migration crossover points.

Instead of generic AI prose or redundant LLM token-price calculators, StackBreakEven models the four inflection points that surprise growing engineering teams:

1. **Egress & Bandwidth Shock** — `$0.15/GB` on-demand Fast Data Transfer and PaaS transfer fees vs `$0` edge egress (Cloudflare Workers/R2) and `$0.01/GB` pooled VPS nodes (DigitalOcean, Vultr, Cloudways).
2. **Auth MAU & B2B SSO Cliffs** — 25k/50k free-tier drops, `$0.02/MRU` overages, `$75/mo` Enterprise SAML taxes, and Auth0 bracket resets vs Postgres-native Supabase Auth (`100k` MAUs included).
3. **Serverless Scale-to-Zero vs Always-On Compute** — Exact active-hour crossovers where Neon `CU-hour` or Railway per-second compute flips from cheaper to pricier than fixed-instance Postgres or VPS tiers.
4. **AI Vector Storage & Multi-Tenant DB Architecture** — Float32 embedding + HNSW RAM tier staircases (`pgvector`) vs serverless Read-Unit scaling (`Pinecone`) vs database-per-tenant libSQL (`Turso`).

---

## Key Engineering Highlights

- **Zero-Fluff Deterministic Billing DSL (`Zod v4` + `TypeScript`)**
  Every calculation on the site—including chart curves, formula audits, and crossover markers—is computed by [`src/lib/billing/engine.ts`](src/lib/billing/engine.ts) from strictly validated vendor JSON rate cards under [`src/data/vendors/`](src/data/vendors/).
- **Declarative Multi-Rule Pricing Primitives**
  Models `linear_overage`, `tiered_step_table`, `threshold_addon`, `compute_hourly`, and `per_second_resource` rules, alongside `minimumMonthlySpendUsd` floors, team-level `includedUsageCreditUsd`, and `computeCreditUsd` offsets.
- **Interactive SVG Break-Even Crossover Charts**
  Custom responsive SVG trajectory plots ([`BreakEvenChart.tsx`](src/components/charts/BreakEvenChart.tsx)) with live hover scrubbing, crossover intersection detection, and physical vector-to-RAM footprint coupling.
- **Technical SEO & Honest Attribution**
  Dynamic `next/og` social cards per route, automated `sitemap.xml` and `robots.txt`, sanitized JSON-LD (`WebApplication`, `TechArticle`, `FAQPage`, `BreadcrumbList`), `lastVerifiedAt` badges, and primary vendor pricing citations.
- **Monetization & Pro Architecture**
  Clean `/go/[slug]` affiliate redirect handler (`307` + `X-Robots-Tag: noindex, nofollow` + UTM tagging), CLS-safe Google AdSense slot wrapper, and client-side Markdown/CSV/JSON TCO report exports (`ProReportExportPayload`).

---

## Project Structure

```text
src/
├── app/
│   ├── calculator/[slug]/      # Interactive multi-vendor calculators + dynamic OG
│   ├── compare/[slug]/         # Head-to-head break-even comparisons + dynamic OG
│   ├── stack/[slug]/           # Full-stack multi-layer TCO simulators + dynamic OG
│   ├── go/[slug]/route.ts      # UTM-tagged partner redirect router (noindex)
│   ├── sitemap.ts              # Dynamic XML sitemap
│   ├── robots.ts               # Crawler directives
│   └── opengraph-image.tsx     # Root Open Graph image
├── components/
│   ├── atlas/                  # Sliders, breakdown cards, hidden assassins, Pro exporter
│   ├── charts/                 # Interactive SVG Break-Even Crossover Chart
│   ├── layout/                 # Header & disclosure footer
│   ├── monetization/           # Policy-safe AdSense slot reservation
│   └── seo/                    # Sanitized JSON-LD & Satori OG template
├── data/
│   ├── affiliates.json         # /go/[slug] partner registry
│   ├── scenarios.ts            # Validated pilot calculators, comparisons & stacks
│   └── vendors/*.json          # 14 verified vendor rate cards (2026-11-26)
└── lib/
    ├── billing/                # Zod schema, deterministic engine, catalog & Vitest specs
    ├── scenarios/              # Scenario schemas, stack evaluator & tests
    ├── affiliate/              # Partner validation & URL builder
    ├── monetization/           # AdSense placement configuration
    └── pro/                    # Reserved Pro TCO export & drift alert contracts
```

---

## Local Development

### Prerequisites
- Node.js `22+` (verified on `v24.22.1`)
- npm `10+`

### Commands

```bash
# Install dependencies
npm install

# Run local development server (http://localhost:3000)
npm run dev

# Run Vitest unit tests (billing engine, schema validation, crossover solver)
npm test

# Run full verification suite (typegen + tsc + eslint + vitest + next build)
npm run check

# Preview production build locally
npm run build && npm run start
```

---

## Deployment (Vercel & Cloudflare Workers)

StackBreakEven is dual-configured for zero-friction deployment on either **Vercel** or **Cloudflare Workers**:

- **Vercel**: Connect the repository directly; `npm run build` and App Router `Cache Components` / `next/og` routes work natively.
- **Cloudflare Workers (`@opennextjs/cloudflare`)**: Pre-configured via [`wrangler.jsonc`](wrangler.jsonc), [`open-next.config.ts`](open-next.config.ts), and [`public/_headers`](public/_headers).
  ```bash
  # Build the Cloudflare Worker bundle (.open-next/)
  npm run cf:build

  # Preview locally in Wrangler (workerd)
  npm run preview

  # Deploy to Cloudflare Workers
  npm run deploy
  ```
  > Optional: to enable R2 incremental caching, create an R2 bucket (`wrangler r2 bucket create stackbreakeven-opennext-cache`) and uncomment the `r2_buckets` / `incrementalCache` lines in `wrangler.jsonc` and `open-next.config.ts`.
- **Optional Environment Variables** (see [`.env.example`](.env.example)):
  - `NEXT_PUBLIC_ADSENSE_CLIENT_ID` — Enables reserved CLS-safe `<AdSlot />` placements when configured.

---

## Verified Vendor Catalog (`lastVerifiedAt: 2026-11-26`)

Vercel · Cloudflare Workers & R2 · Railway · DigitalOcean · Vultr · Cloudways · Supabase · Neon · PlanetScale · Turso · Clerk · Auth0 · Pinecone · Qdrant Cloud.

> **Disclaimer**: Cloud pricing changes frequently. Every rate card records `lastVerifiedAt` and links directly to the vendor's official pricing documentation. For dynamic region-dependent pricing (such as Qdrant Cloud Standard), StackBreakEven explicitly flags estimates rather than fabricating fixed rates.
