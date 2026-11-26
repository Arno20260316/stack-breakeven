# StackBreakEven Engineering Architecture

`stackbreakeven.com` is built with **Next.js (App Router)**, **TypeScript (strict)**, **Tailwind CSS v4**, and **Zod v4**.

## Anti-Scaled-Content-Abuse Core Principle

Pages are never backed by static prose or heuristic guesswork. Every dollar figure, crossover threshold, and warning originates from a **deterministic TypeScript billing engine** (`src/lib/billing/engine.ts`) executing declarative, Zod-validated pricing JSON records (`src/data/vendors/*.json`) with explicit `lastVerifiedAt` dates and primary vendor pricing citations.

## Directory Layout

```text
src/
├── app/
│   ├── go/[slug]/route.ts          # 307 partner redirect handler (noindex, UTM-tagged)
│   ├── robots.ts                   # Crawler directives (/go & /api excluded)
│   ├── layout.tsx                  # Root layout & stackbreakeven.com metadataBase
│   └── page.tsx                    # Step 1 verification hub
│   # Planned Step 2+: /stack/[slug], /compare/[slug], /calculator/[slug], sitemap.ts, opengraph-image.tsx
├── components/
│   └── monetization/AdSlot.tsx     # CLS-safe Google AdSense slot wrapper
├── data/
│   ├── affiliates.json             # /go/[slug] partner registry
│   └── vendors/*.json              # Verified official vendor rate cards & tier tables
└── lib/
    ├── billing/
    │   ├── schema.ts               # Zod v4 DSL (linear overage, step brackets, CU-hr, per-second)
    │   ├── engine.ts               # Cost evaluator, vector RAM estimator, break-even crossover solver
    │   ├── catalog.ts              # Validated vendor loader
    │   └── engine.test.ts          # Deterministic unit test suite
    ├── affiliate/                  # Partner schema & UTM builder
    ├── monetization/               # AdSense placement config
    └── pro/                        # Reserved TCO export & pricing-drift alert contracts
```

## Pricing DSL Rule Primitives

| Rule Kind | Models Real-World Billing For |
| :--- | :--- |
| `linear_overage` | Egress GB, MAU/MRU overages, DB storage, Fluid Compute, Cloudflare Workers requests/CPU-ms |
| `tiered_step_table` | Auth0 B2C/B2B MAU brackets & discrete capacity blocks |
| `threshold_addon` | Deploying seats (Vercel) & extra Enterprise SSO connections (Clerk) |
| `compute_hourly` | Scale-to-zero CU-hours (Neon Launch/Scale) |
| `per_second_resource` | Per-second vCPU, RAM, and persistent volume billing (Railway) |

Plans also support `minimumMonthlySpendUsd` (Pinecone `$50`, Railway `$5/$20`), `includedUsageCreditUsd` (Vercel/Railway `$20`), `computeCreditUsd` (Supabase `$10`), and discrete `computeTiers` (Supabase Micro–2XL, DO Droplets/App Platform, Vultr, Cloudways, PlanetScale).
