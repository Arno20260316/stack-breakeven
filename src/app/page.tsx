import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Calculator,
  CheckCircle2,
  Database,
  GitCompareArrows,
  Layers,
  ShieldAlert,
  Terminal,
} from "lucide-react";
import { JsonLd } from "@/components/seo/JsonLd";
import { getAllCalculators, getAllComparisons, getAllStacks } from "@/data/scenarios";
import { getAllAffiliatePartners } from "@/lib/affiliate/registry";
import { getAllVendors, getVendorBySlug } from "@/lib/billing/catalog";
import { evaluateBreakEvenComparison, evaluatePlanCost } from "@/lib/billing/engine";

const CATEGORY_LABELS: Record<string, string> = {
  compute_hosting: "Compute & Hosting",
  database: "Databases",
  auth: "Authentication",
  vector_db: "Vector Databases",
  managed_paas: "Managed PaaS",
  object_storage: "Object Storage",
};

export default function HomePage() {
  const vendors = getAllVendors();
  const affiliates = getAllAffiliatePartners();
  const calculators = getAllCalculators();
  const comparisons = getAllComparisons();
  const stacks = getAllStacks();

  const vercel = getVendorBySlug("vercel")!;
  const cloudflare = getVendorBySlug("cloudflare")!;
  const neon = getVendorBySlug("neon")!;
  const supabase = getVendorBySlug("supabase")!;
  const clerk = getVendorBySlug("clerk")!;
  const auth0 = getVendorBySlug("auth0")!;

  const egressAt3Tb = {
    vercel: evaluatePlanCost(vercel, "pro-ondemand", { seats: 1, egressGb: 3000 }),
    cloudflare: evaluatePlanCost(cloudflare, "workers-paid", {
      egressGb: 3000,
      requestsMillions: 8,
      cpuMsMillions: 20,
    }),
  };

  const authAt10k = {
    supabase: evaluatePlanCost(supabase, "pro", { mau: 10000, ramGb: 1 }),
    clerk: evaluatePlanCost(clerk, "pro", { mau: 10000, enterpriseSsoConnections: 1 }),
    auth0: evaluatePlanCost(auth0, "b2c-essentials", { mau: 10000 }),
  };

  const neonVsSupabase = evaluateBreakEvenComparison({
    vendorA: neon,
    planAId: "launch",
    vendorB: supabase,
    planBId: "pro",
    baseWorkload: { computeUnits: 1, databaseStorageGb: 10, ramGb: 2, vcpuCount: 1 },
    sweep: { metric: "activeHoursPerMonth", min: 0, max: 730, steps: 73 },
  });

  const crossoverHours = neonVsSupabase.crossovers[0];

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "StackBreakEven",
    url: "https://stackbreakeven.com",
    description:
      "Deterministic TypeScript billing atlas comparing cloud egress, Auth MAU cliffs, serverless vs always-on compute, and AI vector storage.",
  };

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-12 px-6 py-10">
      <JsonLd data={structuredData} />

      {/* Hero Section */}
      <section className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6 md:p-10">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center gap-2 rounded-md border border-zinc-700 bg-zinc-950 px-3 py-1 font-mono text-xs text-zinc-300">
            <Terminal className="h-3.5 w-3.5 text-emerald-400" />
            <span>Deterministic TypeScript + Zod Billing Engine · {vendors.length} Vendors</span>
          </div>
          <span className="font-mono text-xs text-emerald-300">
            Rate Cards Verified 2026-11-26
          </span>
        </div>

        <h1 className="mt-5 max-w-4xl text-3xl font-semibold tracking-tight text-white md:text-5xl">
          Find the Exact Break-Even Point Before Cloud Bill Assassins Hit
        </h1>
        <p className="mt-4 max-w-3xl text-sm leading-6 text-zinc-300 md:text-base">
          StackBreakEven skips generic LLM token wrappers to model the real inflection points of
          production cloud &amp; AI stacks: <strong className="text-white">$0.15/GB egress spikes</strong>,{" "}
          <strong className="text-white">Auth MAU &amp; SSO cliffs</strong>,{" "}
          <strong className="text-white">scale-to-zero vs always-on Postgres</strong>, and{" "}
          <strong className="text-white">vector HNSW RAM walls</strong>.
        </p>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/calculator/egress-shock"
            className="inline-flex items-center gap-2 rounded-lg bg-emerald-500 px-4 py-2.5 text-xs font-semibold text-zinc-950 transition hover:bg-emerald-400"
          >
            Open Egress Calculator
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/stack/ai-rag-saas-starter"
            className="inline-flex items-center gap-2 rounded-lg border border-zinc-700 bg-zinc-950 px-4 py-2.5 text-xs font-semibold text-zinc-100 transition hover:border-zinc-500"
          >
            Simulate Full AI RAG Stack
          </Link>
        </div>

        {/* Live Engine Telemetry Cards */}
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          <Link
            href="/compare/vercel-vs-cloudflare"
            className="group rounded-xl border border-zinc-800 bg-zinc-950/70 p-4 transition hover:border-emerald-500/40"
          >
            <p className="font-mono text-[11px] uppercase tracking-wider text-zinc-400">
              3 TB Egress Shock
            </p>
            <p className="mt-2 font-mono text-lg font-semibold tabular-nums text-white">
              Vercel ${egressAt3Tb.vercel.totalMonthlyUsd}/mo vs Cloudflare $
              {egressAt3Tb.cloudflare.totalMonthlyUsd}/mo
            </p>
            <p className="mt-1 text-xs text-zinc-400 group-hover:text-zinc-300">
              On-demand Fast Data Transfer ($0.15/GB &gt; 1 TB) vs $0 edge egress.
            </p>
          </Link>

          <Link
            href="/compare/auth0-vs-clerk"
            className="group rounded-xl border border-zinc-800 bg-zinc-950/70 p-4 transition hover:border-emerald-500/40"
          >
            <p className="font-mono text-[11px] uppercase tracking-wider text-zinc-400">
              10k MAU Auth Cliff
            </p>
            <p className="mt-2 font-mono text-lg font-semibold tabular-nums text-white">
              Supabase ${authAt10k.supabase.totalMonthlyUsd} · Clerk ${authAt10k.clerk.totalMonthlyUsd} ·
              Auth0 ${authAt10k.auth0.totalMonthlyUsd}/mo
            </p>
            <p className="mt-1 text-xs text-zinc-400 group-hover:text-zinc-300">
              Auth0 B2C Essentials resets baseline to 500 MAU when paid features unlock.
            </p>
          </Link>

          <Link
            href="/compare/neon-vs-supabase"
            className="group rounded-xl border border-zinc-800 bg-zinc-950/70 p-4 transition hover:border-emerald-500/40"
          >
            <p className="font-mono text-[11px] uppercase tracking-wider text-zinc-400">
              Serverless Crossover
            </p>
            <p className="mt-2 font-mono text-lg font-semibold tabular-nums text-white">
              {crossoverHours ? `~${Math.round(crossoverHours.xValue)} active hrs/mo` : "N/A"}
            </p>
            <p className="mt-1 text-xs text-zinc-400 group-hover:text-zinc-300">
              1 CU Neon Launch ($0.106/CU-hr) crosses Supabase Pro Small (~$30.25/mo).
            </p>
          </Link>
        </div>
      </section>

      {/* Pilot Calculators */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Calculator className="h-4 w-4 text-sky-400" />
          <h2 className="text-lg font-semibold text-white">Interactive Break-Even Calculators</h2>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {calculators.map((calc) => (
            <Link
              key={calc.slug}
              href={`/calculator/${calc.slug}`}
              className="group flex flex-col justify-between rounded-xl border border-zinc-800 bg-zinc-900/40 p-5 transition hover:border-sky-500/40"
            >
              <div>
                <span className="font-mono text-[11px] uppercase tracking-wider text-sky-300">
                  {calc.categoryTag}
                </span>
                <h3 className="mt-1.5 text-base font-semibold text-white group-hover:text-sky-200">
                  {calc.title}
                </h3>
                <p className="mt-2 text-xs leading-5 text-zinc-400">{calc.summary}</p>
              </div>
              <span className="mt-4 inline-flex items-center gap-1 font-mono text-xs text-sky-300">
                /calculator/{calc.slug}
                <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Pilot Head-to-Head Comparisons */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <GitCompareArrows className="h-4 w-4 text-emerald-400" />
          <h2 className="text-lg font-semibold text-white">Head-to-Head Vendor Comparisons</h2>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {comparisons.map((cmp) => (
            <Link
              key={cmp.slug}
              href={`/compare/${cmp.slug}`}
              className="group flex flex-col justify-between rounded-xl border border-zinc-800 bg-zinc-900/40 p-5 transition hover:border-emerald-500/40"
            >
              <div>
                <span className="font-mono text-[11px] uppercase tracking-wider text-emerald-300">
                  {cmp.categoryTag}
                </span>
                <h3 className="mt-1.5 text-sm font-semibold text-white group-hover:text-emerald-200">
                  {cmp.shortTitle}
                </h3>
                <p className="mt-2 text-xs leading-5 text-zinc-400">{cmp.summary}</p>
              </div>
              <span className="mt-4 inline-flex items-center gap-1 font-mono text-xs text-emerald-300">
                /compare/{cmp.slug}
                <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Pilot Full-Stack Profiles */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Layers className="h-4 w-4 text-amber-400" />
          <h2 className="text-lg font-semibold text-white">Full-Stack Architecture Profiles</h2>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {stacks.map((stack) => (
            <Link
              key={stack.slug}
              href={`/stack/${stack.slug}`}
              className="group flex flex-col justify-between rounded-xl border border-zinc-800 bg-zinc-900/40 p-5 transition hover:border-amber-500/40"
            >
              <div>
                <span className="font-mono text-[11px] uppercase tracking-wider text-amber-300">
                  {stack.categoryTag}
                </span>
                <h3 className="mt-1.5 text-sm font-semibold text-white group-hover:text-amber-200">
                  {stack.shortTitle}
                </h3>
                <p className="mt-2 text-xs leading-5 text-zinc-400">{stack.summary}</p>
              </div>
              <span className="mt-4 inline-flex items-center gap-1 font-mono text-xs text-amber-300">
                /stack/{stack.slug}
                <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Verified Vendor Catalog */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Database className="h-4 w-4 text-emerald-400" />
            <h2 className="text-lg font-semibold text-white">
              Verified Rate-Card Directory ({vendors.length} Vendors)
            </h2>
          </div>
          <span className="font-mono text-xs text-zinc-400">
            Zod-validated JSON · Primary citations attached
          </span>
        </div>

        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {vendors.map((vendor) => (
            <article
              key={vendor.slug}
              className="flex flex-col justify-between rounded-xl border border-zinc-800 bg-zinc-900/40 p-4"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-semibold text-white">{vendor.name}</h3>
                    <p className="font-mono text-[11px] text-zinc-400">
                      {CATEGORY_LABELS[vendor.category] ?? vendor.category}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded bg-zinc-800 px-2 py-0.5 font-mono text-[10px] text-emerald-300">
                    <CheckCircle2 className="h-3 w-3" />
                    {vendor.lastVerifiedAt}
                  </span>
                </div>

                <p className="mt-2.5 text-xs leading-5 text-zinc-300">{vendor.tagline}</p>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {vendor.plans.map((plan) => (
                    <span
                      key={plan.id}
                      className="rounded border border-zinc-800 bg-zinc-950 px-2 py-0.5 font-mono text-[10px] text-zinc-300"
                    >
                      {plan.id}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-zinc-800/80 pt-3 text-xs">
                <a
                  href={vendor.pricingUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-zinc-300 hover:text-emerald-300"
                >
                  Official pricing
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
                {vendor.affiliate.hasAffiliate && vendor.affiliate.goSlug ? (
                  <a
                    href={`/go/${vendor.affiliate.goSlug}?ctx=hub_catalog`}
                    rel="sponsored nofollow"
                    className="font-mono text-[11px] text-emerald-400 hover:underline"
                  >
                    /go/{vendor.affiliate.goSlug}
                  </a>
                ) : (
                  <span className="inline-flex items-center gap-1 font-mono text-[11px] text-zinc-500">
                    <ShieldAlert className="h-3 w-3" />
                    {vendor.hiddenAssassins.length} traps
                  </span>
                )}
              </div>
            </article>
          ))}
        </div>

        {/* Partner Route Summary */}
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/30 p-4 text-xs text-zinc-400">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span>
              Managed Partner Redirects (<code className="text-zinc-200">/go/[slug]</code>,{" "}
              <code className="text-zinc-200">noindex</code>):
            </span>
            <div className="flex flex-wrap gap-2">
              {affiliates.map((partner) => (
                <a
                  key={partner.slug}
                  href={`/go/${partner.slug}?ctx=hub_footer`}
                  rel="sponsored nofollow"
                  className="rounded border border-zinc-800 bg-zinc-950 px-2.5 py-1 font-mono text-[11px] text-zinc-300 hover:border-emerald-500/40 hover:text-emerald-300"
                >
                  /go/{partner.slug}
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
