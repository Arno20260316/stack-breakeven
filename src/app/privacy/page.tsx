import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, Lock } from "lucide-react";

export const metadata: Metadata = {
  title: "Privacy & Affiliate Disclosure",
  description:
    "How StackBreakEven handles client-side calculations, outbound /go/ affiliate links, and optional advertising slots.",
  alternates: {
    canonical: "/privacy",
  },
};

export default function PrivacyPage() {
  return (
    <main className="mx-auto w-full max-w-4xl space-y-8 px-6 py-10">
      <div className="space-y-4">
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 font-mono text-xs text-zinc-400">
          <Link href="/" className="hover:text-white">
            Atlas Hub
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="text-zinc-200">Privacy &amp; Disclosure</span>
        </nav>

        <div className="inline-flex items-center gap-2 rounded-md border border-zinc-700 bg-zinc-900 px-2.5 py-1 font-mono text-[11px] text-zinc-300">
          <Lock className="h-3.5 w-3.5 text-emerald-400" />
          <span>Effective Date: 2026-11-26</span>
        </div>

        <h1 className="text-3xl font-semibold tracking-tight text-white">
          Privacy Policy &amp; Affiliate Disclosure
        </h1>
      </div>

      <section className="space-y-3 rounded-xl border border-zinc-800 bg-zinc-900/40 p-5 text-xs leading-6 text-zinc-300">
        <h2 className="text-sm font-semibold text-white">1. Client-Side Billing Calculations</h2>
        <p>
          All interactive sliders, break-even curve sweeps, and Markdown/CSV/JSON TCO report exports
          execute locally in your browser using deterministic TypeScript models. Your infrastructure
          metrics (MAUs, bandwidth, vector counts) are not stored in a backend database.
        </p>
        <p>
          The Pricing-Drift Alert preview form records state strictly in local browser memory during
          your session unless explicitly connected to an opt-in notification backend in a future
          release.
        </p>
      </section>

      <section className="space-y-3 rounded-xl border border-zinc-800 bg-zinc-900/40 p-5 text-xs leading-6 text-zinc-300">
        <h2 className="text-sm font-semibold text-white">
          2. Affiliate Links &amp; Partner Disclosure (<code className="text-zinc-200">/go/*</code>)
        </h2>
        <p>
          Outbound partner links formatted as <code className="text-zinc-100">/go/[slug]</code>{" "}
          (including Supabase, Railway, Cloudways, DigitalOcean, and Vultr) may include referral or
          UTM parameters. If you sign up for a paid account through those links, StackBreakEven may
          receive a referral commission at zero additional cost to you.
        </p>
        <p>
          Partner links are marked <code className="text-zinc-100">rel=&quot;sponsored nofollow&quot;</code>{" "}
          and redirect routes emit <code className="text-zinc-100">X-Robots-Tag: noindex, nofollow</code>.
          Affiliate relationships never influence our rate-card schemas or break-even verdicts.
        </p>
      </section>

      <section className="space-y-3 rounded-xl border border-zinc-800 bg-zinc-900/40 p-5 text-xs leading-6 text-zinc-300">
        <h2 className="text-sm font-semibold text-white">3. Advertising &amp; Analytics</h2>
        <p>
          StackBreakEven reserves non-intrusive ad placement wrappers (Google AdSense) which remain
          completely inactive unless configured via environment variables in production. If third-party
          advertising is enabled, standard ad-delivery cookies and consent notices apply in
          accordance with applicable regional regulations.
        </p>
      </section>
    </main>
  );
}
