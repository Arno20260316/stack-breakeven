"use client";

import { useState } from "react";
import { AlertTriangle, ArrowUpRight, CheckCircle2, ChevronDown, ChevronUp } from "lucide-react";
import type { CostBreakdown } from "@/lib/billing/engine";
import { getVendorBySlug } from "@/lib/billing/catalog";

interface CostBreakdownCardProps {
  breakdown: CostBreakdown;
  highlight?: "A" | "B" | "winner";
  contextTag: string;
}

export function CostBreakdownCard({
  breakdown,
  highlight,
  contextTag,
}: CostBreakdownCardProps) {
  const [expanded, setExpanded] = useState(false);
  const vendor = getVendorBySlug(breakdown.vendorSlug);

  const ringClass =
    highlight === "A"
      ? "border-emerald-500/40"
      : highlight === "B"
        ? "border-sky-500/40"
        : highlight === "winner"
          ? "border-emerald-500/50"
          : "border-zinc-800";

  return (
    <article className={`flex flex-col justify-between rounded-xl border bg-zinc-900/50 p-5 ${ringClass}`}>
      <div>
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-semibold text-white">{breakdown.vendorName}</h3>
              {breakdown.pricingConfidence === "calculator_estimate" && (
                <span className="rounded border border-amber-500/40 bg-amber-500/10 px-1.5 py-0.5 font-mono text-[10px] text-amber-300">
                  Estimate
                </span>
              )}
            </div>
            <p className="font-mono text-xs text-zinc-400">{breakdown.planName}</p>
          </div>

          <div className="text-right">
            <p className="font-mono text-2xl font-bold tabular-nums text-white">
              ${breakdown.totalMonthlyUsd.toLocaleString()}
              <span className="text-xs font-normal text-zinc-400">/mo</span>
            </p>
            <span className="inline-flex items-center gap-1 font-mono text-[10px] text-emerald-400">
              <CheckCircle2 className="h-3 w-3" />
              Verified {breakdown.lastVerifiedAt}
            </span>
          </div>
        </div>

        {/* Summary Chips */}
        <div className="mt-4 flex flex-wrap gap-2 font-mono text-[11px] text-zinc-300">
          <span className="rounded bg-zinc-950 px-2 py-1">
            Base: ${breakdown.baseFeeUsd.toFixed(2)}
          </span>
          {breakdown.selectedComputeTier && (
            <span className="rounded bg-zinc-950 px-2 py-1">
              Tier: {breakdown.selectedComputeTier.label} (${breakdown.computeTierNetUsd.toFixed(2)} net)
            </span>
          )}
          {breakdown.usageCreditAppliedUsd > 0 && (
            <span className="rounded bg-emerald-950/60 px-2 py-1 text-emerald-300">
              Credit applied: -${breakdown.usageCreditAppliedUsd.toFixed(2)}
            </span>
          )}
          {breakdown.minimumFloorApplied && (
            <span className="rounded bg-amber-950/60 px-2 py-1 text-amber-200">
              Min spend floor: ${breakdown.minimumMonthlySpendUsd.toFixed(2)}
            </span>
          )}
        </div>

        {/* Warnings */}
        {breakdown.warnings.length > 0 && (
          <div className="mt-3 space-y-1.5">
            {breakdown.warnings.map((w, idx) => (
              <div
                key={`${w.code}-${idx}`}
                className="flex items-start gap-2 rounded-md border border-amber-500/30 bg-amber-500/10 px-2.5 py-2 text-xs text-amber-200"
              >
                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" />
                <span>{w.message}</span>
              </div>
            ))}
          </div>
        )}

        {/* Deterministic Formula Audit Toggle */}
        <div className="mt-4">
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            className="inline-flex items-center gap-1 font-mono text-xs text-zinc-300 hover:text-white"
          >
            {expanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
            {expanded ? "Hide formula audit" : `Inspect formula audit (${breakdown.lineItems.length} rules)`}
          </button>

          {expanded && (
            <div className="mt-2.5 space-y-2 rounded-lg border border-zinc-800 bg-zinc-950/90 p-3">
              {breakdown.lineItems.length === 0 ? (
                <p className="font-mono text-[11px] text-zinc-400">
                  Fixed-tier plan; cost determined solely by base subscription &amp; compute SKU.
                </p>
              ) : (
                breakdown.lineItems.map((item) => (
                  <div
                    key={item.ruleId}
                    className="flex flex-col gap-0.5 border-b border-zinc-800/70 pb-2 last:border-0 last:pb-0"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-medium text-zinc-200">{item.label}</span>
                      <span className="font-mono tabular-nums text-white">
                        ${item.grossUsd.toFixed(2)}
                      </span>
                    </div>
                    <p className="font-mono text-[11px] text-zinc-400">{item.formula}</p>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>

      {/* Footer Actions & Official Citations */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-zinc-800/80 pt-3.5 text-xs">
        <a
          href={breakdown.pricingUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-zinc-300 hover:text-emerald-300"
        >
          Official rate card
          <ArrowUpRight className="h-3.5 w-3.5" />
        </a>

        {vendor?.affiliate.hasAffiliate && vendor.affiliate.goSlug && (
          <a
            href={`/go/${vendor.affiliate.goSlug}?ctx=${encodeURIComponent(contextTag)}`}
            rel="sponsored nofollow"
            className="inline-flex items-center gap-1 rounded-md border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-1 font-mono text-[11px] font-medium text-emerald-300 transition hover:bg-emerald-500/20"
          >
            Try {breakdown.vendorName}
            <ArrowUpRight className="h-3 w-3" />
          </a>
        )}
      </div>
    </article>
  );
}
