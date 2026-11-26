import { ArrowUpRight, ShieldAlert } from "lucide-react";
import { getVendorBySlug } from "@/lib/billing/catalog";
import type { HiddenAssassin } from "@/lib/billing/schema";

interface HiddenAssassinsSectionProps {
  vendorSlugs: string[];
}

const SEVERITY_BADGE: Record<HiddenAssassin["impactSeverity"], string> = {
  high: "border-rose-500/40 bg-rose-500/10 text-rose-300",
  medium: "border-amber-500/40 bg-amber-500/10 text-amber-300",
  low: "border-zinc-700 bg-zinc-800 text-zinc-300",
};

export function HiddenAssassinsSection({ vendorSlugs }: HiddenAssassinsSectionProps) {
  const uniqueSlugs = Array.from(new Set(vendorSlugs));
  const traps = uniqueSlugs.flatMap((slug) => {
    const vendor = getVendorBySlug(slug);
    if (!vendor) return [];
    return vendor.hiddenAssassins.map((trap) => ({
      vendorName: vendor.name,
      lastVerifiedAt: vendor.lastVerifiedAt,
      trap,
    }));
  });

  if (traps.length === 0) return null;

  return (
    <section className="space-y-3">
      <div className="flex items-center gap-2">
        <ShieldAlert className="h-4 w-4 text-rose-400" />
        <h2 className="text-base font-semibold text-white">
          Verified Hidden Bill Assassins &amp; Rate-Card Traps
        </h2>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        {traps.map(({ vendorName, lastVerifiedAt, trap }) => (
          <article
            key={trap.id}
            className="flex flex-col justify-between rounded-xl border border-zinc-800 bg-zinc-900/40 p-4"
          >
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-xs font-semibold text-zinc-200">
                  {vendorName}
                </span>
                <span
                  className={`rounded border px-2 py-0.5 font-mono text-[10px] uppercase ${SEVERITY_BADGE[trap.impactSeverity]}`}
                >
                  {trap.impactSeverity} impact
                </span>
              </div>
              <h3 className="mt-2 text-sm font-semibold text-white">{trap.title}</h3>
              <p className="mt-1.5 text-xs leading-5 text-zinc-300">{trap.triggerSummary}</p>
            </div>

            <div className="mt-3 flex items-center justify-between border-t border-zinc-800/80 pt-2.5 font-mono text-[11px] text-zinc-400">
              <span>Verified {lastVerifiedAt}</span>
              <a
                href={trap.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-zinc-300 hover:text-emerald-300"
              >
                Primary source
                <ArrowUpRight className="h-3 w-3" />
              </a>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
