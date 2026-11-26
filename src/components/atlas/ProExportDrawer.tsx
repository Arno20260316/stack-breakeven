"use client";

import { useState } from "react";
import { BellRing, Download, FileSpreadsheet, FileText } from "lucide-react";
import type { ProExportFormat, ProReportExportPayload } from "@/lib/pro/contracts";

interface ProExportDrawerProps {
  payload: ProReportExportPayload;
  watchedVendors: string[];
}

function buildMarkdownReport(payload: ProReportExportPayload): string {
  const lines = [
    `# ${payload.title}`,
    `Generated from ${payload.generatedFromDomain} (Schema v${payload.schemaVersion})`,
    "",
    "## Monthly Cost Summary",
    "| Vendor | Plan | Total/Mo | Verified At | Source |",
    "| :--- | :--- | ---: | :--- | :--- |",
    ...payload.breakdowns.map(
      (b) =>
        `| ${b.vendorName} | ${b.planName} | $${b.totalMonthlyUsd.toFixed(2)} | ${b.lastVerifiedAt} | ${b.pricingUrl} |`,
    ),
  ];

  if (payload.breakEven && payload.breakEven.crossovers.length > 0) {
    lines.push("", "## Break-Even Crossover Points");
    for (const c of payload.breakEven.crossovers) {
      lines.push(
        `- Crossover at ${c.xValue} (${payload.breakEven.metric}): $${c.monthlyCostUsd.toFixed(2)}/mo (${c.direction})`,
      );
    }
  }

  return lines.join("\n");
}

function buildCsvReport(payload: ProReportExportPayload): string {
  const header = "vendorSlug,vendorName,planId,planName,totalMonthlyUsd,lastVerifiedAt,pricingUrl";
  const rows = payload.breakdowns.map(
    (b) =>
      `${b.vendorSlug},"${b.vendorName}",${b.planId},"${b.planName}",${b.totalMonthlyUsd.toFixed(2)},${b.lastVerifiedAt},${b.pricingUrl}`,
  );
  return [header, ...rows].join("\n");
}

export function ProExportDrawer({ payload, watchedVendors }: ProExportDrawerProps) {
  const [alertEmail, setAlertEmail] = useState("");
  const [alertSaved, setAlertSaved] = useState(false);

  const handleDownload = (format: ProExportFormat) => {
    let content = "";
    let mime = "text/plain;charset=utf-8";
    let ext = "txt";

    if (format === "json") {
      content = JSON.stringify(payload, null, 2);
      mime = "application/json;charset=utf-8";
      ext = "json";
    } else if (format === "csv") {
      content = buildCsvReport(payload);
      mime = "text/csv;charset=utf-8";
      ext = "csv";
    } else {
      content = buildMarkdownReport(payload);
      mime = "text/markdown;charset=utf-8";
      ext = "md";
    }

    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `stackbreakeven-${payload.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.${ext}`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <div className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Download className="h-4 w-4 text-emerald-400" />
            <h3 className="text-sm font-semibold text-white">Export TCO Snapshot</h3>
          </div>
          <span className="rounded border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] text-emerald-300">
            Pro Export Contract Ready
          </span>
        </div>
        <p className="mt-2 text-xs leading-5 text-zinc-400">
          Download the current deterministic calculation, rate-card timestamps, and crossover
          payload for architecture RFCs or finance reviews.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => handleDownload("markdown")}
            className="inline-flex items-center gap-1.5 rounded-md border border-zinc-700 bg-zinc-950 px-3 py-1.5 font-mono text-xs text-zinc-200 transition hover:border-emerald-500/50 hover:text-emerald-300"
          >
            <FileText className="h-3.5 w-3.5" />
            Export .md
          </button>
          <button
            type="button"
            onClick={() => handleDownload("csv")}
            className="inline-flex items-center gap-1.5 rounded-md border border-zinc-700 bg-zinc-950 px-3 py-1.5 font-mono text-xs text-zinc-200 transition hover:border-emerald-500/50 hover:text-emerald-300"
          >
            <FileSpreadsheet className="h-3.5 w-3.5" />
            Export .csv
          </button>
          <button
            type="button"
            onClick={() => handleDownload("json")}
            className="inline-flex items-center gap-1.5 rounded-md border border-zinc-700 bg-zinc-950 px-3 py-1.5 font-mono text-xs text-zinc-200 transition hover:border-emerald-500/50 hover:text-emerald-300"
          >
            <Download className="h-3.5 w-3.5" />
            Export .json
          </button>
        </div>
      </div>

      <div className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <BellRing className="h-4 w-4 text-sky-400" />
            <h3 className="text-sm font-semibold text-white">Pricing-Drift Alert Watchdog</h3>
          </div>
          <span className="rounded border border-zinc-700 bg-zinc-950 px-2 py-0.5 font-mono text-[10px] text-zinc-400">
            Pro Preview
          </span>
        </div>
        <p className="mt-2 text-xs leading-5 text-zinc-400">
          Get notified when <span className="text-zinc-200">{watchedVendors.join(", ")}</span>{" "}
          change included quotas, egress overage rates, or MAU brackets.
        </p>
        <form
          className="mt-3 flex flex-wrap gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (alertEmail.trim()) setAlertSaved(true);
          }}
        >
          <input
            type="email"
            required
            value={alertEmail}
            onChange={(e) => {
              setAlertEmail(e.target.value);
              setAlertSaved(false);
            }}
            placeholder="eng-infra@company.com"
            aria-label="Work email for pricing drift alerts"
            className="min-w-[200px] flex-1 rounded-md border border-zinc-700 bg-zinc-950 px-3 py-1.5 text-xs text-white placeholder:text-zinc-500 focus:border-sky-400 focus:outline-none"
          />
          <button
            type="submit"
            className="rounded-md bg-sky-500/20 px-3 py-1.5 font-mono text-xs font-medium text-sky-200 ring-1 ring-sky-500/40 transition hover:bg-sky-500/30"
          >
            {alertSaved ? "Saved locally" : "Watch Changes"}
          </button>
        </form>
        {alertSaved && (
          <p className="mt-2 font-mono text-[11px] text-emerald-300">
            Watchlist preview recorded for {watchedVendors.join(", ")} (webhook backend coming in
            Pro release).
          </p>
        )}
      </div>
    </div>
  );
}
