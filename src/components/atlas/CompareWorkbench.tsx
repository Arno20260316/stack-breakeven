"use client";

import { useMemo, useState } from "react";
import { CheckSquare } from "lucide-react";
import type { WorkloadInput } from "@/lib/billing/schema";
import {
  evaluatePlanComparisonBreakEven,
  evaluateVendorPlanRef,
  resolveWorkloadWithVectors,
} from "@/lib/scenarios/evaluate";
import type { CompareScenario, SliderControl } from "@/lib/scenarios/schema";
import { BreakEvenChart } from "@/components/charts/BreakEvenChart";
import { AdSlot } from "@/components/monetization/AdSlot";
import { CostBreakdownCard } from "./CostBreakdownCard";
import { HiddenAssassinsSection } from "./HiddenAssassinsSection";
import { ProExportDrawer } from "./ProExportDrawer";
import { WorkloadSliders } from "./WorkloadSliders";

interface CompareWorkbenchProps {
  scenario: CompareScenario;
}

export function CompareWorkbench({ scenario }: CompareWorkbenchProps) {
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

  const breakdownA = useMemo(
    () => evaluateVendorPlanRef(scenario.planA, resolvedWorkload),
    [scenario.planA, resolvedWorkload],
  );
  const breakdownB = useMemo(
    () => evaluateVendorPlanRef(scenario.planB, resolvedWorkload),
    [scenario.planB, resolvedWorkload],
  );

  const breakEven = useMemo(
    () =>
      evaluatePlanComparisonBreakEven({
        planA: scenario.planA,
        planB: scenario.planB,
        baseWorkload: workload,
        sweep: scenario.sweep,
        isVectorMode: scenario.isVectorMode,
        vectorCount,
        vectorDimensions,
      }),
    [
      scenario.planA,
      scenario.planB,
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

      <BreakEvenChart
        analysis={breakEven}
        xLabel={scenario.sweep.label}
        xUnit={scenario.sweep.unit}
        currentX={currentSweepValue}
      />

      <div className="grid gap-4 md:grid-cols-2">
        <CostBreakdownCard
          breakdown={breakdownA}
          highlight="A"
          contextTag={`compare_${scenario.slug}`}
        />
        <CostBreakdownCard
          breakdown={breakdownB}
          highlight="B"
          contextTag={`compare_${scenario.slug}`}
        />
      </div>

      <AdSlot placement="comparison_mid_banner" />

      <HiddenAssassinsSection
        vendorSlugs={[scenario.planA.vendorSlug, scenario.planB.vendorSlug]}
      />

      <section className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-5">
        <div className="flex items-center gap-2">
          <CheckSquare className="h-4 w-4 text-emerald-400" />
          <h2 className="text-base font-semibold text-white">Engineering Migration Checklist</h2>
        </div>
        <ul className="mt-3 space-y-2 text-xs leading-5 text-zinc-300">
          {scenario.migrationChecklist.map((step, i) => (
            <li key={i} className="flex items-start gap-2.5">
              <span className="mt-0.5 rounded bg-zinc-800 px-1.5 py-0.5 font-mono text-[10px] text-emerald-300">
                0{i + 1}
              </span>
              <span>{step}</span>
            </li>
          ))}
        </ul>
      </section>

      <ProExportDrawer
        watchedVendors={[scenario.planA.vendorSlug, scenario.planB.vendorSlug]}
        payload={{
          schemaVersion: "1.0.0",
          generatedFromDomain: "stackbreakeven.com",
          title: scenario.title,
          workload: resolvedWorkload as WorkloadInput,
          breakdowns: [breakdownA, breakdownB],
          breakEven,
        }}
      />
    </div>
  );
}
