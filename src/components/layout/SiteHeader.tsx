import Link from "next/link";
import { Activity, BookOpen, Calculator, GitCompareArrows, Layers } from "lucide-react";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-zinc-800/80 bg-zinc-950/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-3.5">
        <Link href="/" className="flex items-center gap-3 group">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-emerald-500/40 bg-emerald-500/10 font-mono text-sm font-bold text-emerald-400 transition group-hover:border-emerald-400">
            SB
          </span>
          <div>
            <p className="font-mono text-sm font-semibold tracking-tight text-white">
              StackBreakEven
            </p>
            <p className="text-[11px] text-zinc-400">Cloud &amp; AI Infra Break-Even Atlas</p>
          </div>
        </Link>

        <nav aria-label="Primary navigation" className="flex flex-wrap items-center gap-1.5 text-xs">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 font-medium text-zinc-300 transition hover:bg-zinc-900 hover:text-white"
          >
            <Activity className="h-3.5 w-3.5 text-emerald-400" />
            Atlas Hub
          </Link>
          <Link
            href="/calculator/egress-shock"
            className="inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 font-medium text-zinc-300 transition hover:bg-zinc-900 hover:text-white"
          >
            <Calculator className="h-3.5 w-3.5 text-sky-400" />
            Calculators
          </Link>
          <Link
            href="/compare/vercel-vs-cloudflare"
            className="inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 font-medium text-zinc-300 transition hover:bg-zinc-900 hover:text-white"
          >
            <GitCompareArrows className="h-3.5 w-3.5 text-emerald-400" />
            Comparisons
          </Link>
          <Link
            href="/stack/ai-rag-saas-starter"
            className="inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 font-medium text-zinc-300 transition hover:bg-zinc-900 hover:text-white"
          >
            <Layers className="h-3.5 w-3.5 text-amber-400" />
            Stacks
          </Link>
          <Link
            href="/methodology"
            className="inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 font-medium text-zinc-300 transition hover:bg-zinc-900 hover:text-white"
          >
            <BookOpen className="h-3.5 w-3.5 text-zinc-400" />
            Methodology
          </Link>
        </nav>
      </div>
    </header>
  );
}
