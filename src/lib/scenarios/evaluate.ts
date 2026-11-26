import { getVendorBySlug } from "@/lib/billing/catalog";
import {
  estimateVectorFootprint,
  evaluatePlanCost,
  roundCurrency,
  type BreakEvenAnalysis,
  type CostBreakdown,
  type CrossoverPoint,
  type CurvePoint,
  type SweepConfig,
} from "@/lib/billing/engine";
import type { WorkloadInput } from "@/lib/billing/schema";
import type { StackOption, VendorPlanRef } from "./schema";

export interface StackLayerCost {
  layerName: string;
  notes?: string;
  breakdown: CostBreakdown;
}

export interface StackCostResult {
  stackId: string;
  stackName: string;
  layers: StackLayerCost[];
  totalMonthlyUsd: number;
  earliestVerifiedAt: string;
}

/**
 * Enriches workload with derived physical vector disk/RAM footprint when vectorCount is active.
 */
export function resolveWorkloadWithVectors(params: {
  workload: Partial<WorkloadInput>;
  isVectorMode?: boolean;
  vectorCount?: number;
  vectorDimensions?: number;
}): Partial<WorkloadInput> {
  if (!params.isVectorMode || params.vectorCount === undefined) {
    return params.workload;
  }

  const footprint = estimateVectorFootprint({
    vectorCount: params.vectorCount,
    dimensions: params.vectorDimensions ?? 1536,
  });

  return {
    ...params.workload,
    vectorStorageGb: Math.max(params.workload.vectorStorageGb ?? 0, footprint.estimatedStorageGb),
    databaseStorageGb: Math.max(
      params.workload.databaseStorageGb ?? 0,
      Math.ceil(footprint.estimatedStorageGb + 2),
    ),
    ramGb: Math.max(params.workload.ramGb ?? 1, footprint.estimatedHnswRamGb),
  };
}

function buildSweepPointWorkload(params: {
  baseWorkload: Partial<WorkloadInput>;
  metric: SweepConfig["metric"];
  x: number;
  isVectorMode?: boolean;
  vectorCount?: number;
  vectorDimensions?: number;
}): Partial<WorkloadInput> {
  const { baseWorkload, metric, x, isVectorMode, vectorCount, vectorDimensions } = params;

  if (isVectorMode && metric === "vectorStorageGb") {
    // Convert vector index storage GB directly into physical Postgres disk & HNSW RAM needs
    const derivedRamGb = Math.max(1, Number((x * (1.25 / 1.5)).toFixed(2)));
    return {
      ...baseWorkload,
      vectorStorageGb: x,
      databaseStorageGb: Math.ceil(x + 2),
      ramGb: derivedRamGb,
    };
  }

  return resolveWorkloadWithVectors({
    workload: {
      ...baseWorkload,
      [metric]: x,
    },
    isVectorMode,
    vectorCount,
    vectorDimensions,
  });
}

function detectCrossovers(points: CurvePoint[]): CrossoverPoint[] {
  const crossovers: CrossoverPoint[] = [];
  for (let i = 0; i < points.length - 1; i++) {
    const p1 = points[i];
    const p2 = points[i + 1];
    const flippedAToCheaper = p1.deltaUsd > 0 && p2.deltaUsd <= 0;
    const flippedBToCheaper = p1.deltaUsd < 0 && p2.deltaUsd >= 0;

    if (flippedAToCheaper || flippedBToCheaper) {
      const denom = p1.deltaUsd - p2.deltaUsd;
      const ratio = denom === 0 ? 0 : p1.deltaUsd / denom;
      crossovers.push({
        xValue: roundCurrency(p1.x + (p2.x - p1.x) * ratio),
        monthlyCostUsd: roundCurrency(p1.costAUsd + (p2.costAUsd - p1.costAUsd) * ratio),
        direction: flippedAToCheaper ? "A_becomes_cheaper" : "B_becomes_cheaper",
      });
    }
  }
  return crossovers;
}

export function evaluateVendorPlanRef(
  ref: VendorPlanRef,
  workload: Partial<WorkloadInput>,
): CostBreakdown {
  const vendor = getVendorBySlug(ref.vendorSlug);
  if (!vendor) {
    throw new Error(`Unknown vendor slug "${ref.vendorSlug}" in scenario.`);
  }
  const effectiveWorkload = ref.preferredComputeTierId
    ? { ...workload, preferredComputeTierId: ref.preferredComputeTierId }
    : workload;

  return evaluatePlanCost(vendor, ref.planId, effectiveWorkload);
}

/**
 * Evaluates a two-plan comparison sweep with vector storage -> pgvector RAM coupling when enabled.
 */
export function evaluatePlanComparisonBreakEven(params: {
  planA: VendorPlanRef;
  planB: VendorPlanRef;
  baseWorkload: Partial<WorkloadInput>;
  sweep: SweepConfig;
  isVectorMode?: boolean;
  vectorCount?: number;
  vectorDimensions?: number;
}): BreakEvenAnalysis {
  const { planA, planB, baseWorkload, sweep, isVectorMode, vectorCount, vectorDimensions } = params;
  const vendorA = getVendorBySlug(planA.vendorSlug);
  const vendorB = getVendorBySlug(planB.vendorSlug);
  if (!vendorA || !vendorB) {
    throw new Error("Invalid vendor slug in comparison break-even calculation.");
  }
  const resolvedPlanA = vendorA.plans.find((p) => p.id === planA.planId);
  const resolvedPlanB = vendorB.plans.find((p) => p.id === planB.planId);
  if (!resolvedPlanA || !resolvedPlanB) {
    throw new Error("Invalid plan ID in comparison break-even calculation.");
  }

  const steps = Math.max(2, sweep.steps);
  const span = sweep.max - sweep.min;
  const points: CurvePoint[] = [];

  for (let i = 0; i <= steps; i++) {
    const x = sweep.min + (span * i) / steps;
    const workloadAtX = buildSweepPointWorkload({
      baseWorkload,
      metric: sweep.metric,
      x,
      isVectorMode,
      vectorCount,
      vectorDimensions,
    });

    const evalA = evaluateVendorPlanRef(planA, workloadAtX);
    const evalB = evaluateVendorPlanRef(planB, workloadAtX);
    const delta = roundCurrency(evalA.totalMonthlyUsd - evalB.totalMonthlyUsd);

    points.push({
      x: Number(x.toFixed(4)),
      costAUsd: evalA.totalMonthlyUsd,
      costBUsd: evalB.totalMonthlyUsd,
      deltaUsd: delta,
    });
  }

  return {
    metric: sweep.metric,
    planA: {
      vendorSlug: vendorA.slug,
      vendorName: planA.labelOverride ?? vendorA.name,
      planId: resolvedPlanA.id,
      planName: resolvedPlanA.name,
    },
    planB: {
      vendorSlug: vendorB.slug,
      vendorName: planB.labelOverride ?? vendorB.name,
      planId: resolvedPlanB.id,
      planName: resolvedPlanB.name,
    },
    points,
    crossovers: detectCrossovers(points),
  };
}

export function evaluateStackOption(
  stack: StackOption,
  workload: Partial<WorkloadInput>,
): StackCostResult {
  const layers: StackLayerCost[] = stack.layers.map((layer) => ({
    layerName: layer.layerName,
    notes: layer.notes,
    breakdown: evaluateVendorPlanRef(layer.planRef, workload),
  }));

  const totalMonthlyUsd = roundCurrency(
    layers.reduce((sum, item) => sum + item.breakdown.totalMonthlyUsd, 0),
  );

  const verifiedDates = layers.map((l) => l.breakdown.lastVerifiedAt).sort();

  return {
    stackId: stack.id,
    stackName: stack.name,
    layers,
    totalMonthlyUsd,
    earliestVerifiedAt: verifiedDates[0] ?? "2026-11-26",
  };
}

export function evaluateStackBreakEven(params: {
  stackA: StackOption;
  stackB: StackOption;
  baseWorkload: Partial<WorkloadInput>;
  sweep: SweepConfig;
  isVectorMode?: boolean;
  vectorCount?: number;
  vectorDimensions?: number;
}): BreakEvenAnalysis {
  const { stackA, stackB, baseWorkload, sweep, isVectorMode, vectorCount, vectorDimensions } =
    params;
  const steps = Math.max(2, sweep.steps);
  const span = sweep.max - sweep.min;
  const points: CurvePoint[] = [];

  for (let i = 0; i <= steps; i++) {
    const x = sweep.min + (span * i) / steps;
    const workloadAtX = buildSweepPointWorkload({
      baseWorkload,
      metric: sweep.metric,
      x,
      isVectorMode,
      vectorCount,
      vectorDimensions,
    });

    const evalA = evaluateStackOption(stackA, workloadAtX);
    const evalB = evaluateStackOption(stackB, workloadAtX);
    const delta = roundCurrency(evalA.totalMonthlyUsd - evalB.totalMonthlyUsd);

    points.push({
      x: Number(x.toFixed(4)),
      costAUsd: evalA.totalMonthlyUsd,
      costBUsd: evalB.totalMonthlyUsd,
      deltaUsd: delta,
    });
  }

  return {
    metric: sweep.metric,
    planA: {
      vendorSlug: stackA.id,
      vendorName: stackA.name,
      planId: stackA.id,
      planName: `${stackA.layers.length} layers`,
    },
    planB: {
      vendorSlug: stackB.id,
      vendorName: stackB.name,
      planId: stackB.id,
      planName: `${stackB.layers.length} layers`,
    },
    points,
    crossovers: detectCrossovers(points),
  };
}
