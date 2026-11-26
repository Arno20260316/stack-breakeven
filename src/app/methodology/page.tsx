import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, BookOpen, CheckCircle2, ChevronRight, Cpu, ShieldCheck } from "lucide-react";
import { JsonLd } from "@/components/seo/JsonLd";
import { getAllVendors } from "@/lib/billing/catalog";

export const metadata: Metadata = {
  title: "Pricing Methodology & Verification Standard",
  description:
    "How StackBreakEven deterministically models cloud egress, Auth MAU cliffs, serverless CU-hours, and HNSW vector RAM footprints with Zod-validated rate cards.",
  alternates: {
    canonical: "/methodology",
  },
};

const RULE_PRIMITIVES = [
  {
    kind: "linear_overage",
    title: "Linear Quota + Overage",
    examples: "Vercel Fast Data Transfer ($0.15/GB > 1 TB), Supabase Egress ($0.09/GB > 250 GB), Cloudflare Workers ($0.30/M req > 10M), Vultr 2 TB account pool.",
  },
  {
    kind: "tiered_step_table",
    title: "Bracket Lookup Tables",
    examples: "Auth0 B2C & B2B Essentials/Professional MAU step brackets (500 -> 1k -> 2.5k -> 5k -> 10k -> 20k MAU).",
  },
  {
    kind: "threshold_addon",
    title: "Seat & Add-On Thresholds",
    examples: "Vercel Pro extra deploying seats ($20/seat) and Clerk extra Enterprise SSO connections ($75/mo beyond 1 included).",
  },
  {
    kind: "compute_hourly",
    title: "Scale-to-Zero Compute Units",
    examples: "Neon Launch ($0.106/CU-hr) and Neon Scale ($0.222/CU-hr) metered across active hours/month.",
  },
  {
    kind: "per_second_resource",
    title: "Per-Second Container Resources",
    examples: "Railway Hobby/Pro vCPU ($0.00000772/s), RAM ($0.00000386/GB-s), and Volume ($0.00000006/GB-s).",
  },
];

export default function MethodologyPage() {
  const vendors = getAllVendors();

  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "TechArticle",
        headline: "StackBreakEven Deterministic Billing Methodology",
        dateModified: "2026-11-26",
        mainEntityOfPage: "https://stackbreakeven.com/methodology",
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Atlas Hub", item: "https://stackbreakeven.com/" },
          {
            "@type": "ListItem",
            position: 2,
            name: "Methodology",
            item: "https://stackbreakeven.com/methodology",
          },
        ],
      },
    ],
  };

  return (
    <main className="mx-auto w-full max-w-5xl space-y-10 px-6 py-10">
      <JsonLd data={structuredData} />

      <div className="space-y-4">
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 font-mono text-xs text-zinc-400">
          <Link href="/" className="hover:text-white">
            Atlas Hub
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="text-zinc-200">Methodology</span>
        </nav>

        <div className="inline-flex items-center gap-2 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 font-mono text-[11px] text-emerald-300">
          <BookOpen className="h-3.5 w-3.5" />
          <span>Audit &amp; Verification Standard</span>
        </div>

        <h1 className="text-3xl font-semibold tracking-tight text-white md:text-4xl">
          Deterministic Billing Methodology
        </h1>
        <p className="max-w-3xl text-sm leading-6 text-zinc-300">
          StackBreakEven refuses hardcoded prose tables or LLM-guessed prices. Every monthly figure
          and crossover coordinate on this site is computed by a pure TypeScript engine executing
          Zod-validated JSON rate cards checked against official vendor pricing pages.
        </p>
      </div>

      {/* Pricing Rule DSL */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Cpu className="h-4 w-4 text-sky-400" />
          <h2 className="text-lg font-semibold text-white">1. Declarative Pricing Rule Primitives</h2>
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          {RULE_PRIMITIVES.map((item) => (
            <article
              key={item.kind}
              className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-4"
            >
              <p className="font-mono text-xs text-emerald-300">{item.kind}</p>
              <h3 className="mt-1 text-sm font-semibold text-white">{item.title}</h3>
              <p className="mt-1.5 text-xs leading-5 text-zinc-400">{item.examples}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Credits & Floors */}
      <section className="space-y-3 rounded-xl border border-zinc-800 bg-zinc-900/40 p-5">
        <h2 className="text-base font-semibold text-white">
          2. Credits, Compute Tiers &amp; Minimum Spend Floors
        </h2>
        <ul className="space-y-2 text-xs leading-6 text-zinc-300">
          <li>
            • <strong className="text-white">Team Usage Credits</strong> (
            <code className="text-emerald-300">includedUsageCreditUsd</code>): Vercel Pro ($20/team)
            and Railway Hobby/Pro ($5 / $20) offset credit-eligible metered usage before additional
            overages apply, while extra Vercel deploying seats ($20/seat) stay non-credit-eligible.
          </li>
          <li>
            • <strong className="text-white">Compute-Only Credits</strong> (
            <code className="text-emerald-300">computeCreditUsd</code>): Supabase Pro ($25/mo)
            includes $10/mo dedicated solely to offsetting the first compute tier (covering a
            $10/mo Micro instance, or reducing Small $15 → $5/mo).
          </li>
          <li>
            • <strong className="text-white">Minimum Spend Commitments</strong> (
            <code className="text-emerald-300">minimumMonthlySpendUsd</code>): Pinecone Standard
            enforces a $50/mo usage minimum floor even at tiny storage/RU volume.
          </li>
          <li>
            • <strong className="text-white">Vector Footprint Coupling</strong>: Float32 embeddings
            are modeled at <code className="text-sky-300">4 bytes × dimensions</code>, scaled by{" "}
            <code className="text-sky-300">1.5×</code> for Postgres index/WAL disk overhead and{" "}
            <code className="text-sky-300">1.25×</code> for HNSW working-set RAM so{" "}
            <code className="text-sky-300">pgvector</code> compute tier jumps surface realistically.
          </li>
        </ul>
      </section>

      {/* Confidence Levels */}
      <section className="space-y-3 rounded-xl border border-zinc-800 bg-zinc-900/40 p-5">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-emerald-400" />
          <h2 className="text-base font-semibold text-white">
            3. Pricing Confidence Badges &amp; Primary Source Registry ({vendors.length} Vendors)
          </h2>
        </div>
        <p className="text-xs leading-5 text-zinc-400">
          Vendors that do not publish flat public unit rates (such as Qdrant Cloud Standard, whose
          hourly cluster rate varies by cloud provider and region) are explicitly marked as{" "}
          <code className="text-amber-300">calculator_estimate</code> rather than presented as fixed
          rate cards.
        </p>

        <div className="mt-3 overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-zinc-800 font-mono text-[11px] text-zinc-400">
                <th className="py-2 pr-4">Vendor</th>
                <th className="py-2 pr-4">Confidence</th>
                <th className="py-2 pr-4">Verified At</th>
                <th className="py-2">Official Source</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/70">
              {vendors.map((v) => {
                const conf = v.plans[0]?.pricingConfidence ?? "verified_rate_card";
                return (
                  <tr key={v.slug}>
                    <td className="py-2.5 pr-4 font-medium text-zinc-100">{v.name}</td>
                    <td className="py-2.5 pr-4 font-mono text-[11px] text-zinc-300">{conf}</td>
                    <td className="py-2.5 pr-4 font-mono text-[11px] text-emerald-300">
                      <span className="inline-flex items-center gap-1">
                        <CheckCircle2 className="h-3 w-3" />
                        {v.lastVerifiedAt}
                      </span>
                    </td>
                    <td className="py-2.5">
                      <a
                        href={v.pricingUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-mono text-[11px] text-sky-300 hover:underline"
                      >
                        {v.pricingUrl}
                        <ArrowUpRight className="h-3 w-3" />
                      </a>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
