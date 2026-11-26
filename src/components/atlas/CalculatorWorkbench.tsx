"use client";

import { useMemo, useState } from "react";
import type { WorkloadInput } from "@/lib/billing/schema";
import { getVendorBySlug } from "@/lib/billing/catalog";
import {
  evaluatePlanComparisonBreakEven,
  evaluateVendorPlanRef,
  resolveWorkloadWithVectors,
} from "@/lib/scenarios/evaluate";
import type { CalculatorScenario, SliderControl, VendorPlanRef } from "@/lib/scenarios/schema";
import { BreakEvenChart } from "@/components/charts/BreakEvenChart";
import { AdSlot } from "@/components/monetization/AdSlot";
import { CostBreakdownCard } from "./CostBreakdownCard";
import { HiddenAssassinsSection } from "./HiddenAssassinsSection";
import { ProExportDrawer } from "./ProExportDrawer";
import { WorkloadSliders } from "./WorkloadSliders";

interface CalculatorWorkbenchProps {
  scenario: CalculatorScenario;
}

function formatPlanRefLabel(ref: VendorPlanRef): string {
  if (ref.labelOverride) return ref.labelOverride;
  const vendor = getVendorBySlug(ref.vendorSlug);
  const plan = vendor?.plans.find((p) => p.id === ref.planId);
  return vendor && plan ? `${vendor.name} — ${plan.name}` : `${ref.vendorSlug}:${ref.planId}`;
}

export function CalculatorWorkbench({ scenario }: CalculatorWorkbenchProps) {
  const [workload, setWorkload] = useState<Partial<WorkloadInput>>(scenario.defaultWorkload);
  const [vectorCount, setVectorCount] = useState<number>(scenario.defaultVectorCount);
  const [vectorDimensions, setVectorDimensions] = useState<number>(scenario.defaultVectorDimensions);

  const [pairAKey, setPairAKey] = useState<string>(
    `${scenario.primaryPair[0].vendorSlug}:${scenario.primaryPair[0].planId}`,
  );
  const [pairBKey, setPairBKey] = useState<string>(
    `${scenario.primaryPair[1].vendorSlug}:${scenario.primaryPair[1].planId}`,
  );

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

  const planA =
    scenario.compareCandidates.find((c) => `${c.vendorSlug}:${c.planId}` === pairAKey) ??
    scenario.primaryPair[0];
  const planB =
    scenario.compareCandidates.find((c) => `${c.vendorSlug}:${c.planId}` === pairBKey) ??
    scenario.primaryPair[1];

  const candidateBreakdowns = useMemo(
    () => scenario.compareCandidates.map((ref) => evaluateVendorPlanRef(ref, resolvedWorkload)),
    [scenario.compareCandidates, resolvedWorkload],
  );

  const cheapestSlug = useMemo(() => {
    const sorted = [...candidateBreakdowns].sort((a, b) => a.totalMonthlyUsd - b.totalMonthlyUsd);
    return sorted[0] ? `${sorted[0].vendorSlug}:${sorted[0].planId}` : "";
  }, [candidateBreakdowns]);

  const breakEven = useMemo(
    () =>
      evaluatePlanComparisonBreakEven({
        planA,
        planB,
        baseWorkload: workload,
        sweep: scenario.sweep,
        isVectorMode: scenario.isVectorMode,
        vectorCount,
        vectorDimensions,
      }),
    [planA, planB, workload, scenario.sweep, scenario.isVectorMode, vectorCount, vectorDimensions],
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

      {/* Curve Pair Selector + Break-Even Chart */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-800 bg-zinc-900/40 px-4 py-3 text-xs">
          <span className="font-mono text-zinc-300">Plot Crossover Curves:</span>
          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex items-center gap-2 text-emerald-300">
              <span className="font-mono">Curve A</span>
              <select
                value={pairAKey}
                onChange={(e) => setPairAKey(e.target.value)}
                className="rounded-md border border-zinc-700 bg-zinc-950 px-2.5 py-1 text-xs text-white focus:border-emerald-400 focus:outline-none"
              >
                {scenario.compareCandidates.map((ref) => {
                  const key = `${ref.vendorSlug}:${ref.planId}`;
                  return (
                    <option key={key} value={key}>
                      {formatPlanRefLabel(ref)}
                    </option>
                  );
                })}
              </select>
            </label>

            <span className="font-mono text-zinc-500">vs</span>

            <label className="inline-flex items-center gap-2 text-sky-300">
              <span className="font-mono">Curve B</span>
              <select
                value={pairBKey}
                onChange={(e) => setPairBKey(e.target.value)}
                className="rounded-md border border-zinc-700 bg-zinc-950 px-2.5 py-1 text-xs text-white focus:border-sky-400 focus:outline-none"
              >
                {scenario.compareCandidates.map((ref) => {
                  const key = `${ref.vendorSlug}:${ref.planId}`;
                  return (
                    <option key={key} value={key}>
                      {formatPlanRefLabel(ref)}
                    </option>
                  );
                })}
              </select>
            </label>
          </div>
        </div>

        <BreakEvenChart
          analysis={breakEven}
          xLabel={scenario.sweep.label}
          xUnit={scenario.sweep.unit}
          currentX={currentSweepValue}
        />
      </section>

      {/* Multi-Vendor Breakdown Grid + Reserved Sidebar AdSlot */}
      <section className="grid gap-6 lg:grid-cols-[1fr_280px]">
        <div className="grid gap-4 md:grid-cols-2">
          {candidateBreakdowns.map((b) => {
            const key = `${b.vendorSlug}:${b.planId}`;
            const highlight =
              key === pairAKey
                ? "A"
                : key === pairBKey
                  ? "B"
                  : key === cheapestSlug
                    ? "winner"
                    : undefined;
            return (
              <CostBreakdownCard
                key={key}
                breakdown={b}
                highlight={highlight}
                contextTag={`calc_${scenario.slug}`}
              />
            );
          })}
        </div>

        <aside className="space-y-4">
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-4">
            <h3 className="font-mono text-xs uppercase tracking-wider text-zinc-300">
              Deterministic Methodology
            </h3>
            <p className="mt-2 text-xs leading-5 text-zinc-400">{scenario.methodologyNote}</p>
          </div>
          <AdSlot placement="calculator_sidebar" />
        </aside>
      </section>

      <HiddenAssassinsSection
        vendorSlugs={scenario.compareCandidates.map((c) => c.vendorSlug)}
      />

      <ProExportDrawer
        watchedVendors={Array.from(
          new Set(scenario.compareCandidates.map((c) => c.vendorSlug)),
        )}
        payload={{
          schemaVersion: "1.0.0",
          generatedFromDomain: "stackbreakeven.com",
          title: scenario.title,
          workload: resolvedWorkload as WorkloadInput,
          breakdowns: candidateBreakdowns,
          breakEven,
        }}
      />
    </div>
  );
}
