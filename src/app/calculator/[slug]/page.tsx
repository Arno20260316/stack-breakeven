import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Calculator, CheckCircle2, ChevronRight } from "lucide-react";
import { CalculatorWorkbench } from "@/components/atlas/CalculatorWorkbench";
import { RouteSkeleton } from "@/components/layout/RouteSkeleton";
import { JsonLd } from "@/components/seo/JsonLd";
import { getAllCalculators, getCalculatorBySlug } from "@/data/scenarios";
import { getVendorBySlug } from "@/lib/billing/catalog";

export function generateStaticParams() {
  return getAllCalculators().map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const scenario = getCalculatorBySlug(slug);
  if (!scenario) return {};

  return {
    title: scenario.title,
    description: scenario.summary,
    alternates: {
      canonical: `/calculator/${scenario.slug}`,
    },
    openGraph: {
      title: `${scenario.title} | StackBreakEven`,
      description: scenario.summary,
      url: `https://stackbreakeven.com/calculator/${scenario.slug}`,
      type: "website",
    },
  };
}

async function CalculatorContent({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const scenario = getCalculatorBySlug(slug);
  if (!scenario) {
    notFound();
  }

  const allCalculators = getAllCalculators();
  const verifiedDates = scenario.compareCandidates
    .map((c) => getVendorBySlug(c.vendorSlug)?.lastVerifiedAt)
    .filter((d): d is string => Boolean(d))
    .sort();
  const latestVerifiedAt = verifiedDates[verifiedDates.length - 1] ?? "2026-11-26";

  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        name: scenario.title,
        url: `https://stackbreakeven.com/calculator/${scenario.slug}`,
        applicationCategory: "FinanceApplication",
        operatingSystem: "Any",
        description: scenario.summary,
        dateModified: latestVerifiedAt,
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Atlas Hub", item: "https://stackbreakeven.com/" },
          {
            "@type": "ListItem",
            position: 2,
            name: scenario.shortTitle,
            item: `https://stackbreakeven.com/calculator/${scenario.slug}`,
          },
        ],
      },
      {
        "@type": "FAQPage",
        mainEntity: scenario.faqs.map((faq) => ({
          "@type": "Question",
          name: faq.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: faq.answer,
          },
        })),
      },
    ],
  };

  return (
    <main className="mx-auto w-full max-w-6xl space-y-8 px-6 py-8">
      <JsonLd data={structuredData} />

      <div className="space-y-4">
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 font-mono text-xs text-zinc-400">
          <Link href="/" className="hover:text-white">
            Atlas Hub
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="text-sky-300">Calculators</span>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="text-zinc-200">{scenario.shortTitle}</span>
        </nav>

        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-3xl space-y-2">
            <div className="inline-flex items-center gap-2 rounded-md border border-sky-500/30 bg-sky-500/10 px-2.5 py-1 font-mono text-[11px] text-sky-300">
              <Calculator className="h-3.5 w-3.5" />
              <span>{scenario.categoryTag}</span>
            </div>
            <h1 className="text-2xl font-semibold tracking-tight text-white md:text-3xl">
              {scenario.title}
            </h1>
            <p className="text-sm leading-6 text-zinc-300">{scenario.painPoint}</p>
          </div>

          <div className="rounded-lg border border-zinc-800 bg-zinc-900/60 px-3.5 py-2 font-mono text-xs">
            <span className="inline-flex items-center gap-1.5 text-emerald-300">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Rate cards verified {latestVerifiedAt}
            </span>
          </div>
        </div>
      </div>

      <CalculatorWorkbench scenario={scenario} />

      <section className="space-y-3 rounded-xl border border-zinc-800 bg-zinc-900/40 p-5">
        <h2 className="text-base font-semibold text-white">Engineering FAQ</h2>
        <div className="grid gap-4 md:grid-cols-2">
          {scenario.faqs.map((faq, idx) => (
            <div key={idx} className="space-y-1.5">
              <h3 className="text-sm font-medium text-zinc-100">{faq.question}</h3>
              <p className="text-xs leading-5 text-zinc-400">{faq.answer}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-3 border-t border-zinc-800/80 pt-6">
        <h2 className="font-mono text-xs uppercase tracking-wider text-zinc-400">
          Other Break-Even Calculators
        </h2>
        <div className="flex flex-wrap gap-2">
          {allCalculators
            .filter((item) => item.slug !== scenario.slug)
            .map((item) => (
              <Link
                key={item.slug}
                href={`/calculator/${item.slug}`}
                className="rounded-lg border border-zinc-800 bg-zinc-900/50 px-3 py-2 text-xs text-zinc-200 transition hover:border-sky-500/40 hover:text-sky-300"
              >
                {item.shortTitle}
              </Link>
            ))}
        </div>
      </section>
    </main>
  );
}

export default function CalculatorPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<RouteSkeleton label="Loading Break-Even Calculator..." />}>
      <CalculatorContent params={params} />
    </Suspense>
  );
}
