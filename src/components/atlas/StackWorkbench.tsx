"use client";

import { useMemo, useState } from "react";
import { ArrowRightLeft, Layers } from "lucide-react";
import type { WorkloadInput } from "@/lib/billing/schema";
import {
  evaluateStackBreakEven,
  evaluateStackOption,
  resolveWorkloadWithVectors,
} from "@/lib/scenarios/evaluate";
import type { SliderControl, StackScenario } from "@/lib/scenarios/schema";
import { BreakEvenChart } from "@/components/charts/BreakEvenChart";
import { AdSlot } from "@/components/monetization/AdSlot";
import { CostBreakdownCard } from "./CostBreakdownCard";
import { HiddenAssassinsSection } from "./HiddenAssassinsSection";
import { ProExportDrawer } from "./ProExportDrawer";
import { WorkloadSliders } from "./WorkloadSliders";

interface StackWorkbenchProps {
  scenario: StackScenario;
}

export function StackWorkbench({ scenario }: StackWorkbenchProps) {
  const [workload, setWorkload] = useState<Partial<WorkloadInput>>(scenario.defaultWorkload);
  const [vectorCount, setVectorCount] = useState<number>(scenario.defaultVectorCount);
  const [vectorDimensions, setVectorDimensions] = useState<number>(scenario.defaultVectorDimensions);

  const resolvedWorkload = useMemo(
    () =>
      resolveWorkloadWithVectors({
        workload,
        isVectorMode: scenario.isVectorMode,
        vectorCount,
        vectorDimensions,
      }),
    [workload, scenario.isVectorMode, vectorCount, vectorDimensions],
  );

  const evalA = useMemo(
    () => evaluateStackOption(scenario.stackA, resolvedWorkload),
    [scenario.stackA, resolvedWorkload],
  );
  const evalB = useMemo(
    () => evaluateStackOption(scenario.stackB, resolvedWorkload),
    [scenario.stackB, resolvedWorkload],
  );

  const breakEven = useMemo(
    () =>
      evaluateStackBreakEven({
        stackA: scenario.stackA,
        stackB: scenario.stackB,
        baseWorkload: workload,
        sweep: scenario.sweep,
        isVectorMode: scenario.isVectorMode,
        vectorCount,
        vectorDimensions,
      }),
    [
      scenario.stackA,
      scenario.stackB,
      workload,
      scenario.sweep,
      scenario.isVectorMode,
      vectorCount,
      vectorDimensions,
    ],
  );

  const handleSliderChange = (key: SliderControl["key"], value: number) => {
    if (key === "vectorCount") {
      setVectorCount(value);
      return;
    }
    if (key === "vectorDimensions") {
      setVectorDimensions(value);
      return;
    }
    setWorkload((prev) => ({ ...prev, [key]: value }));
  };

  const handleReset = () => {
    setWorkload(scenario.defaultWorkload);
    setVectorCount(scenario.defaultVectorCount);
    setVectorDimensions(scenario.defaultVectorDimensions);
  };

  const currentSweepValue = Number(
    (resolvedWorkload as Record<string, unknown>)[scenario.sweep.metric] ?? scenario.sweep.min,
  );

  const allBreakdowns = [...evalA.layers.map((l) => l.breakdown), ...evalB.layers.map((l) => l.breakdown)];
  const allVendorSlugs = Array.from(new Set(allBreakdowns.map((b) => b.vendorSlug)));

  const monthlySavings = Math.abs(evalA.totalMonthlyUsd - evalB.totalMonthlyUsd);
  const winnerName =
    evalA.totalMonthlyUsd <= evalB.totalMonthlyUsd ? scenario.stackA.name : scenario.stackB.name;

  return (
    <div className="space-y-8">
      <WorkloadSliders
        controls={scenario.controls}
        workload={workload}
        vectorCount={vectorCount}
        vectorDimensions={vectorDimensions}
        isVectorMode={scenario.isVectorMode}
        onChangeMetric={handleSliderChange}
        onReset={handleReset}
      />

      {/* Stack Summary Delta Banner */}
      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-xl border border-emerald-500/40 bg-zinc-900/50 p-4">
          <p className="font-mono text-[11px] uppercase tracking-wider text-emerald-300">
            Stack A · {scenario.stackA.layers.length} Layers
          </p>
          <p className="mt-1 text-sm font-semibold text-white">{scenario.stackA.name}</p>
          <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-white">
            ${evalA.totalMonthlyUsd.toLocaleString()}
            <span className="text-xs font-normal text-zinc-400">/mo</span>
          </p>
        </div>

        <div className="rounded-xl border border-sky-500/40 bg-zinc-900/50 p-4">
          <p className="font-mono text-[11px] uppercase tracking-wider text-sky-300">
            Stack B · {scenario.stackB.layers.length} Layers
          </p>
          <p className="mt-1 text-sm font-semibold text-white">{scenario.stackB.name}</p>
          <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-white">
            ${evalB.totalMonthlyUsd.toLocaleString()}
            <span className="text-xs font-normal text-zinc-400">/mo</span>
          </p>
        </div>

        <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-4">
          <p className="font-mono text-[11px] uppercase tracking-wider text-amber-300">
            Active Monthly Spread
          </p>
          <p className="mt-1 text-sm font-semibold text-white">{winnerName} leads</p>
          <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-amber-300">
            Save ${monthlySavings.toLocaleString()}
            <span className="text-xs font-normal text-zinc-400">/mo</span>
          </p>
        </div>
      </div>

      <BreakEvenChart
        analysis={breakEven}
        xLabel={scenario.sweep.label}
        xUnit={scenario.sweep.unit}
        currentX={currentSweepValue}
      />

      {/* Layer-by-Layer Breakdowns */}
      <section className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <Layers className="h-4 w-4 text-emerald-400" />
            <h2 className="text-sm font-semibold text-white">
              Stack A Breakdown ({scenario.stackA.name})
            </h2>
          </div>
          {evalA.layers.map((layer) => (
            <div key={layer.layerName} className="space-y-1">
              <p className="font-mono text-[11px] uppercase tracking-wider text-zinc-400">
                Layer: {layer.layerName}
              </p>
              <CostBreakdownCard
                breakdown={layer.breakdown}
                highlight="A"
                contextTag={`stack_${scenario.slug}`}
              />
            </div>
          ))}
        </div>

        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <Layers className="h-4 w-4 text-sky-400" />
            <h2 className="text-sm font-semibold text-white">
              Stack B Breakdown ({scenario.stackB.name})
            </h2>
          </div>
          {evalB.layers.map((layer) => (
            <div key={layer.layerName} className="space-y-1">
              <p className="font-mono text-[11px] uppercase tracking-wider text-zinc-400">
                Layer: {layer.layerName}
              </p>
              <CostBreakdownCard
                breakdown={layer.breakdown}
                highlight="B"
                contextTag={`stack_${scenario.slug}`}
              />
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-5">
        <div className="flex items-center gap-2">
          <ArrowRightLeft className="h-4 w-4 text-amber-400" />
          <h2 className="text-base font-semibold text-white">Architectural Trade-Offs</h2>
        </div>
        <ul className="mt-3 space-y-2 text-xs leading-5 text-zinc-300">
          {scenario.tradeOffs.map((item, idx) => (
            <li key={idx}>• {item}</li>
          ))}
        </ul>
      </section>

      <HiddenAssassinsSection vendorSlugs={allVendorSlugs} />

      <AdSlot placement="stack_footer_leaderboard" />

      <ProExportDrawer
        watchedVendors={allVendorSlugs}
        payload={{
          schemaVersion: "1.0.0",
          generatedFromDomain: "stackbreakeven.com",
          title: scenario.title,
          workload: resolvedWorkload as WorkloadInput,
          breakdowns: allBreakdowns,
          breakEven,
        }}
      />
    </div>
  );
}
