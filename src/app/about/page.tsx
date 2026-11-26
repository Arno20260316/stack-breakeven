import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, Code2, Compass, GitBranch } from "lucide-react";
import { JsonLd } from "@/components/seo/JsonLd";

export const metadata: Metadata = {
  title: "About StackBreakEven",
  description:
    "Why StackBreakEven exists: an open-source, deterministic cloud and AI infrastructure break-even engineering atlas.",
  alternates: {
    canonical: "/about",
  },
};

export default function AboutPage() {
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    name: "About StackBreakEven",
    url: "https://stackbreakeven.com/about",
    mainEntity: {
      "@type": "Organization",
      name: "StackBreakEven",
      url: "https://stackbreakeven.com",
    },
  };

  return (
    <main className="mx-auto w-full max-w-4xl space-y-8 px-6 py-10">
      <JsonLd data={structuredData} />

      <div className="space-y-4">
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 font-mono text-xs text-zinc-400">
          <Link href="/" className="hover:text-white">
            Atlas Hub
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="text-zinc-200">About</span>
        </nav>

        <h1 className="text-3xl font-semibold tracking-tight text-white">
          About StackBreakEven
        </h1>
        <p className="text-sm leading-6 text-zinc-300">
          StackBreakEven (<code className="text-zinc-100">stackbreakeven.com</code>) is an
          independent, open-auditable cloud &amp; AI FinOps engineering tool built to answer one
          question developers actually hit in production:{" "}
          <strong className="text-white">
            &ldquo;At what exact scale does my convenience stack become an expensive trap—and what
            should I migrate to?&rdquo;
          </strong>
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <article className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-5">
          <Compass className="h-5 w-5 text-emerald-400" />
          <h2 className="mt-3 text-sm font-semibold text-white">Focused Differentiation</h2>
          <p className="mt-1.5 text-xs leading-5 text-zinc-400">
            Instead of another LLM token-price table, we focus on hidden operational multipliers:
            CDN egress overages, Auth MAU/SSO cliffs, serverless sleep boundaries, and HNSW vector
            RAM walls.
          </p>
        </article>

        <article className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-5">
          <Code2 className="h-5 w-5 text-sky-400" />
          <h2 className="mt-3 text-sm font-semibold text-white">Deterministic Engineering</h2>
          <p className="mt-1.5 text-xs leading-5 text-zinc-400">
            Built with Next.js App Router, TypeScript strict mode, Tailwind CSS, Zod v4 schema
            validation, and Vitest unit tests verifying real-world crossover points on every commit.
          </p>
        </article>

        <article className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-5">
          <GitBranch className="h-5 w-5 text-amber-400" />
          <h2 className="mt-3 text-sm font-semibold text-white">Transparent &amp; Auditable</h2>
          <p className="mt-1.5 text-xs leading-5 text-zinc-400">
            Every rate card lives in versioned JSON with{" "}
            <code className="text-zinc-200">lastVerifiedAt</code> dates and primary vendor
            pricing URLs. Spotted a vendor rate change? Contributions and corrections are always
            welcome.
          </p>
        </article>
      </div>

      <section className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-5 text-xs leading-6 text-zinc-300">
        <h2 className="text-sm font-semibold text-white">Editorial Independence</h2>
        <p className="mt-2">
          StackBreakEven participates in select infrastructure partner programs routed through{" "}
          <code className="text-zinc-100">/go/[slug]</code>. Partner availability never alters
          billing math, crossover coordinates, or ranking logic—every calculation is strictly
          determined by public vendor pricing schedules. Read our{" "}
          <Link href="/methodology" className="text-emerald-300 hover:underline">
            Pricing Methodology
          </Link>{" "}
          and{" "}
          <Link href="/privacy" className="text-emerald-300 hover:underline">
            Privacy &amp; Disclosure Policy
          </Link>
          .
        </p>
      </section>
    </main>
  );
}
