import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, ChevronRight, Layers } from "lucide-react";
import { StackWorkbench } from "@/components/atlas/StackWorkbench";
import { RouteSkeleton } from "@/components/layout/RouteSkeleton";
import { JsonLd } from "@/components/seo/JsonLd";
import { getAllStacks, getStackBySlug } from "@/data/scenarios";

export function generateStaticParams() {
  return getAllStacks().map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const scenario = getStackBySlug(slug);
  if (!scenario) return {};

  return {
    title: scenario.title,
    description: scenario.summary,
    alternates: {
      canonical: `/stack/${scenario.slug}`,
    },
    openGraph: {
      title: `${scenario.title} | StackBreakEven`,
      description: scenario.summary,
      url: `https://stackbreakeven.com/stack/${scenario.slug}`,
      type: "article",
    },
  };
}

async function StackContent({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const scenario = getStackBySlug(slug);
  if (!scenario) {
    notFound();
  }

  const allStacks = getAllStacks();

  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "TechArticle",
        headline: scenario.title,
        description: scenario.summary,
        dateModified: "2026-11-26",
        mainEntityOfPage: `https://stackbreakeven.com/stack/${scenario.slug}`,
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Atlas Hub", item: "https://stackbreakeven.com/" },
          {
            "@type": "ListItem",
            position: 2,
            name: scenario.shortTitle,
            item: `https://stackbreakeven.com/stack/${scenario.slug}`,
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
          <span className="text-amber-300">Stack Profiles</span>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="text-zinc-200">{scenario.shortTitle}</span>
        </nav>

        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-3xl space-y-2">
            <div className="inline-flex items-center gap-2 rounded-md border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 font-mono text-[11px] text-amber-300">
              <Layers className="h-3.5 w-3.5" />
              <span>{scenario.categoryTag}</span>
            </div>
            <h1 className="text-2xl font-semibold tracking-tight text-white md:text-3xl">
              {scenario.title}
            </h1>
            <p className="text-sm leading-6 text-zinc-300">{scenario.architectureThesis}</p>
          </div>

          <div className="rounded-lg border border-zinc-800 bg-zinc-900/60 px-3.5 py-2 font-mono text-xs">
            <span className="inline-flex items-center gap-1.5 text-emerald-300">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Multi-layer verified 2026-11-26
            </span>
          </div>
        </div>
      </div>

      <StackWorkbench scenario={scenario} />

      <section className="space-y-3 rounded-xl border border-zinc-800 bg-zinc-900/40 p-5">
        <h2 className="text-base font-semibold text-white">Architecture FAQ</h2>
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
          Other Production Stack Profiles
        </h2>
        <div className="flex flex-wrap gap-2">
          {allStacks
            .filter((item) => item.slug !== scenario.slug)
            .map((item) => (
              <Link
                key={item.slug}
                href={`/stack/${item.slug}`}
                className="rounded-lg border border-zinc-800 bg-zinc-900/50 px-3 py-2 text-xs text-zinc-200 transition hover:border-amber-500/40 hover:text-amber-300"
              >
                {item.shortTitle}
              </Link>
            ))}
        </div>
      </section>
    </main>
  );
}

export default function StackPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<RouteSkeleton label="Loading Stack Architecture..." />}>
      <StackContent params={params} />
    </Suspense>
  );
}
