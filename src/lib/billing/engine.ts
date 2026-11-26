import type {
  ComputeTier,
  PricingRule,
  VendorCatalogEntry,
  VendorPlan,
  WorkloadInput,
  WorkloadMetricKey,
} from "./schema";
import { WorkloadInputSchema } from "./schema";

export interface MeteredLineItem {
  ruleId: string;
  label: string;
  metric: string;
  actualUnits: number;
  includedUnits: number;
  billableUnits: number;
  unitPriceUsd: number | null;
  grossUsd: number;
  creditEligible: boolean;
  formula: string;
}

export interface CostWarning {
  code:
    | "HARD_LIMIT_EXCEEDED"
    | "CUSTOM_QUOTE_REQUIRED"
    | "COMPUTE_TIER_UNDERSIZED"
    | "ESTIMATED_PRICING"
    | "FREE_TIER_AUTO_PAUSE";
  message: string;
}

export interface CostBreakdown {
  vendorSlug: string;
  vendorName: string;
  planId: string;
  planName: string;
  pricingConfidence: VendorPlan["pricingConfidence"];
  lastVerifiedAt: string;
  pricingUrl: string;
  baseFeeUsd: number;
  selectedComputeTier: ComputeTier | null;
  computeTierGrossUsd: number;
  computeCreditAppliedUsd: number;
  computeTierNetUsd: number;
  usageCreditAppliedUsd: number;
  minimumMonthlySpendUsd: number;
  minimumFloorApplied: boolean;
  lineItems: MeteredLineItem[];
  totalMonthlyUsd: number;
  warnings: CostWarning[];
}

export interface SweepConfig {
  metric: WorkloadMetricKey;
  min: number;
  max: number;
  steps: number;
}

export interface CurvePoint {
  x: number;
  costAUsd: number;
  costBUsd: number;
  deltaUsd: number;
}

export interface CrossoverPoint {
  xValue: number;
  monthlyCostUsd: number;
  direction: "A_becomes_cheaper" | "B_becomes_cheaper";
}

export interface BreakEvenAnalysis {
  metric: WorkloadMetricKey;
  planA: { vendorSlug: string; vendorName: string; planId: string; planName: string };
  planB: { vendorSlug: string; vendorName: string; planId: string; planName: string };
  points: CurvePoint[];
  crossovers: CrossoverPoint[];
}

export interface VectorFootprintEstimate {
  vectorCount: number;
  dimensions: number;
  bytesPerDimension: number;
  indexOverheadMultiplier: number;
  rawVectorsGb: number;
  estimatedStorageGb: number;
  estimatedHnswRamGb: number;
}

export function roundCurrency(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

/**
 * Estimates vector disk and HNSW RAM footprint deterministically from vector count & dimensions.
 */
export function estimateVectorFootprint(params: {
  vectorCount: number;
  dimensions?: number;
  bytesPerDimension?: number;
  indexOverheadMultiplier?: number;
}): VectorFootprintEstimate {
  const dimensions = params.dimensions ?? 1536;
  const bytesPerDimension = params.bytesPerDimension ?? 4;
  const indexOverheadMultiplier = params.indexOverheadMultiplier ?? 1.5;

  const rawBytes = params.vectorCount * dimensions * bytesPerDimension;
  const rawVectorsGb = rawBytes / 1024 ** 3;
  const estimatedStorageGb = rawVectorsGb * indexOverheadMultiplier;
  const estimatedHnswRamGb = rawVectorsGb * 1.25;

  return {
    vectorCount: params.vectorCount,
    dimensions,
    bytesPerDimension,
    indexOverheadMultiplier,
    rawVectorsGb: roundCurrency(rawVectorsGb),
    estimatedStorageGb: roundCurrency(estimatedStorageGb),
    estimatedHnswRamGb: roundCurrency(estimatedHnswRamGb),
  };
}

function selectComputeTier(
  tiers: ComputeTier[],
  workload: WorkloadInput,
  warnings: CostWarning[],
): ComputeTier | null {
  if (tiers.length === 0) return null;

  const sorted = [...tiers].sort((a, b) => a.monthlyUsd - b.monthlyUsd);

  if (workload.preferredComputeTierId) {
    const explicit = sorted.find((t) => t.id === workload.preferredComputeTierId);
    if (explicit) return explicit;
  }

  const fit = sorted.find(
    (tier) =>
      tier.ramGb >= workload.ramGb &&
      tier.vcpu >= workload.vcpuCount &&
      (tier.storageGb === undefined || tier.storageGb >= workload.databaseStorageGb),
  );

  if (fit) return fit;

  const largest = sorted[sorted.length - 1];
  warnings.push({
    code: "COMPUTE_TIER_UNDERSIZED",
    message: `Workload (${workload.vcpuCount} vCPU, ${workload.ramGb} GB RAM, ${workload.databaseStorageGb} GB storage) exceeds largest modeled tier (${largest.label}).`,
  });
  return largest;
}

function evaluateRule(
  rule: PricingRule,
  workload: WorkloadInput,
  selectedTier: ComputeTier | null,
  warnings: CostWarning[],
): MeteredLineItem {
  switch (rule.kind) {
    case "linear_overage": {
      const actualUnits = workload[rule.metric];
      const baseIncluded =
        rule.useComputeTierEgressAllowance && selectedTier?.includedEgressGb !== undefined
          ? selectedTier.includedEgressGb
          : rule.includedUnits;
      const includedUnits = baseIncluded + rule.accountPoolBonusUnits;
      const billableUnits = Math.max(0, actualUnits - includedUnits);
      const grossUsd = billableUnits * rule.pricePerUnitUsd;

      if (rule.hardLimitUnits !== undefined && actualUnits > rule.hardLimitUnits) {
        warnings.push({
          code: "HARD_LIMIT_EXCEEDED",
          message: `${rule.label}: ${actualUnits} ${rule.unitLabel} exceeds plan hard ceiling (${rule.hardLimitUnits} ${rule.unitLabel}).`,
        });
      }

      return {
        ruleId: rule.id,
        label: rule.label,
        metric: rule.metric,
        actualUnits,
        includedUnits,
        billableUnits,
        unitPriceUsd: rule.pricePerUnitUsd,
        grossUsd,
        creditEligible: rule.creditEligible,
        formula: `max(0, ${actualUnits} - ${includedUnits}) × $${rule.pricePerUnitUsd}/${rule.unitLabel}`,
      };
    }

    case "tiered_step_table": {
      const actualUnits = workload[rule.metric];
      const sortedSteps = [...rule.steps].sort((a, b) => a.upTo - b.upTo);
      const matched = sortedSteps.find((step) => actualUnits <= step.upTo);

      if (matched) {
        return {
          ruleId: rule.id,
          label: rule.label,
          metric: rule.metric,
          actualUnits,
          includedUnits: matched.upTo,
          billableUnits: actualUnits,
          unitPriceUsd: null,
          grossUsd: matched.monthlyUsd,
          creditEligible: rule.creditEligible,
          formula: `bracket <= ${matched.upTo} ${rule.unitLabel} → $${matched.monthlyUsd}/mo`,
        };
      }

      const maxStep = sortedSteps[sortedSteps.length - 1];
      if (rule.overagePerUnitAfterMaxUsd !== undefined) {
        const extra = actualUnits - maxStep.upTo;
        const grossUsd = maxStep.monthlyUsd + extra * rule.overagePerUnitAfterMaxUsd;
        return {
          ruleId: rule.id,
          label: rule.label,
          metric: rule.metric,
          actualUnits,
          includedUnits: maxStep.upTo,
          billableUnits: extra,
          unitPriceUsd: rule.overagePerUnitAfterMaxUsd,
          grossUsd,
          creditEligible: rule.creditEligible,
          formula: `$${maxStep.monthlyUsd} + ${extra} × $${rule.overagePerUnitAfterMaxUsd}/${rule.unitLabel}`,
        };
      }

      if (rule.requiresCustomQuoteAfterMax) {
        warnings.push({
          code: "CUSTOM_QUOTE_REQUIRED",
          message: `${rule.label}: ${actualUnits} ${rule.unitLabel} exceeds published self-serve ceiling (${maxStep.upTo}); enterprise pricing required.`,
        });
      }

      return {
        ruleId: rule.id,
        label: rule.label,
        metric: rule.metric,
        actualUnits,
        includedUnits: maxStep.upTo,
        billableUnits: actualUnits - maxStep.upTo,
        unitPriceUsd: null,
        grossUsd: maxStep.monthlyUsd,
        creditEligible: rule.creditEligible,
        formula: `above ${maxStep.upTo} ${rule.unitLabel} (self-serve cap $${maxStep.monthlyUsd}/mo)`,
      };
    }

    case "threshold_addon": {
      const actualUnits = workload[rule.metric];
      const billableUnits = Math.max(0, actualUnits - rule.includedCount);
      const grossUsd = billableUnits * rule.pricePerExtraUnitUsd;

      return {
        ruleId: rule.id,
        label: rule.label,
        metric: rule.metric,
        actualUnits,
        includedUnits: rule.includedCount,
        billableUnits,
        unitPriceUsd: rule.pricePerExtraUnitUsd,
        grossUsd,
        creditEligible: rule.creditEligible,
        formula: `max(0, ${actualUnits} - ${rule.includedCount}) × $${rule.pricePerExtraUnitUsd}/${rule.unitLabel}`,
      };
    }

    case "compute_hourly": {
      const activeHours = workload[rule.hoursMetric];
      const cu = workload[rule.unitsMetric];
      const totalCuHours = activeHours * cu;
      const billableCuHours = Math.max(0, totalCuHours - rule.includedCuHours);
      const grossUsd = billableCuHours * rule.pricePerCuHourUsd;

      if (rule.hardLimitCuHours !== undefined && totalCuHours > rule.hardLimitCuHours) {
        warnings.push({
          code: "HARD_LIMIT_EXCEEDED",
          message: `${rule.label}: ${totalCuHours.toFixed(1)} CU-hours exceeds free allowance (${rule.hardLimitCuHours} CU-hours).`,
        });
      }

      return {
        ruleId: rule.id,
        label: rule.label,
        metric: "computeUnits*activeHours",
        actualUnits: totalCuHours,
        includedUnits: rule.includedCuHours,
        billableUnits: billableCuHours,
        unitPriceUsd: rule.pricePerCuHourUsd,
        grossUsd,
        creditEligible: rule.creditEligible,
        formula: `max(0, ${cu} CU × ${activeHours}h - ${rule.includedCuHours}) × $${rule.pricePerCuHourUsd}/CU-hr`,
      };
    }

    case "per_second_resource": {
      const units = workload[rule.metric];
      const hours = rule.hoursMetric ? workload[rule.hoursMetric] : (rule.fixedHoursPerMonth ?? 730);
      const seconds = hours * 3600;
      const grossUsd = units * seconds * rule.pricePerUnitSecondUsd;

      return {
        ruleId: rule.id,
        label: rule.label,
        metric: rule.metric,
        actualUnits: units,
        includedUnits: 0,
        billableUnits: units,
        unitPriceUsd: rule.pricePerUnitSecondUsd,
        grossUsd,
        creditEligible: rule.creditEligible,
        formula: `${units} × ${hours}h × 3600s × $${rule.pricePerUnitSecondUsd}/s`,
      };
    }
  }
}

/**
 * Evaluates exact monthly cost breakdown for a given vendor plan and workload.
 */
export function evaluatePlanCost(
  vendor: VendorCatalogEntry,
  planId: string,
  rawWorkload: Partial<WorkloadInput>,
): CostBreakdown {
  const plan = vendor.plans.find((p) => p.id === planId);
  if (!plan) {
    throw new Error(`Plan "${planId}" not found on vendor "${vendor.slug}".`);
  }

  const workload = WorkloadInputSchema.parse(rawWorkload);
  const warnings: CostWarning[] = [];

  if (plan.pricingConfidence === "calculator_estimate") {
    warnings.push({
      code: "ESTIMATED_PRICING",
      message: `${vendor.name} (${plan.name}) uses dynamic cloud/region calculator pricing; verify exact cluster quote on vendor console.`,
    });
  }

  const selectedComputeTier = selectComputeTier(plan.computeTiers, workload, warnings);
  const computeTierGrossUsd = selectedComputeTier?.monthlyUsd ?? 0;
  const computeCreditAppliedUsd = Math.min(computeTierGrossUsd, plan.computeCreditUsd);
  const computeTierNetUsd = computeTierGrossUsd - computeCreditAppliedUsd;

  const lineItems = plan.rules.map((rule) =>
    evaluateRule(rule, workload, selectedComputeTier, warnings),
  );

  const creditEligibleTotal = lineItems
    .filter((item) => item.creditEligible)
    .reduce((acc, item) => acc + item.grossUsd, 0);

  const nonCreditTotal = lineItems
    .filter((item) => !item.creditEligible)
    .reduce((acc, item) => acc + item.grossUsd, 0);

  const usageCreditAppliedUsd = Math.min(creditEligibleTotal, plan.includedUsageCreditUsd);
  const netMeteredUsd = creditEligibleTotal - usageCreditAppliedUsd + nonCreditTotal;

  const subtotalBeforeFloor = plan.baseMonthlyUsd + computeTierNetUsd + netMeteredUsd;
  const minimumFloorApplied = subtotalBeforeFloor < plan.minimumMonthlySpendUsd;
  const totalMonthlyUsd = Math.max(plan.minimumMonthlySpendUsd, subtotalBeforeFloor);

  return {
    vendorSlug: vendor.slug,
    vendorName: vendor.name,
    planId: plan.id,
    planName: plan.name,
    pricingConfidence: plan.pricingConfidence,
    lastVerifiedAt: vendor.lastVerifiedAt,
    pricingUrl: vendor.pricingUrl,
    baseFeeUsd: roundCurrency(plan.baseMonthlyUsd),
    selectedComputeTier,
    computeTierGrossUsd: roundCurrency(computeTierGrossUsd),
    computeCreditAppliedUsd: roundCurrency(computeCreditAppliedUsd),
    computeTierNetUsd: roundCurrency(computeTierNetUsd),
    usageCreditAppliedUsd: roundCurrency(usageCreditAppliedUsd),
    minimumMonthlySpendUsd: roundCurrency(plan.minimumMonthlySpendUsd),
    minimumFloorApplied,
    lineItems: lineItems.map((item) => ({
      ...item,
      grossUsd: roundCurrency(item.grossUsd),
    })),
    totalMonthlyUsd: roundCurrency(totalMonthlyUsd),
    warnings,
  };
}

/**
 * Generates deterministic cost curves for two vendor plans over a workload sweep
 * and locates exact crossover points where the cost winner flips.
 */
export function evaluateBreakEvenComparison(params: {
  vendorA: VendorCatalogEntry;
  planAId: string;
  vendorB: VendorCatalogEntry;
  planBId: string;
  baseWorkload: Partial<WorkloadInput>;
  sweep: SweepConfig;
}): BreakEvenAnalysis {
  const { vendorA, planAId, vendorB, planBId, baseWorkload, sweep } = params;
  const planA = vendorA.plans.find((p) => p.id === planAId);
  const planB = vendorB.plans.find((p) => p.id === planBId);
  if (!planA || !planB) {
    throw new Error(`Invalid plan selection for break-even comparison.`);
  }

  const steps = Math.max(2, sweep.steps);
  const span = sweep.max - sweep.min;
  const points: CurvePoint[] = [];

  for (let i = 0; i <= steps; i++) {
    const x = sweep.min + (span * i) / steps;
    const workloadAtX: Partial<WorkloadInput> = {
      ...baseWorkload,
      [sweep.metric]: x,
    };

    const resA = evaluatePlanCost(vendorA, planAId, workloadAtX);
    const resB = evaluatePlanCost(vendorB, planBId, workloadAtX);
    const delta = roundCurrency(resA.totalMonthlyUsd - resB.totalMonthlyUsd);

    points.push({
      x: Number(x.toFixed(4)),
      costAUsd: resA.totalMonthlyUsd,
      costBUsd: resB.totalMonthlyUsd,
      deltaUsd: delta,
    });
  }

  const crossovers: CrossoverPoint[] = [];
  for (let i = 0; i < points.length - 1; i++) {
    const p1 = points[i];
    const p2 = points[i + 1];

    const flippedAToCheaper = p1.deltaUsd > 0 && p2.deltaUsd <= 0;
    const flippedBToCheaper = p1.deltaUsd < 0 && p2.deltaUsd >= 0;

    if (flippedAToCheaper || flippedBToCheaper) {
      const denom = p1.deltaUsd - p2.deltaUsd;
      const ratio = denom === 0 ? 0 : p1.deltaUsd / denom;
      const xValue = p1.x + (p2.x - p1.x) * ratio;
      const costAtCross = p1.costAUsd + (p2.costAUsd - p1.costAUsd) * ratio;

      crossovers.push({
        xValue: roundCurrency(xValue),
        monthlyCostUsd: roundCurrency(costAtCross),
        direction: flippedAToCheaper ? "A_becomes_cheaper" : "B_becomes_cheaper",
      });
    }
  }

  return {
    metric: sweep.metric,
    planA: {
      vendorSlug: vendorA.slug,
      vendorName: vendorA.name,
      planId: planA.id,
      planName: planA.name,
    },
    planB: {
      vendorSlug: vendorB.slug,
      vendorName: vendorB.name,
      planId: planB.id,
      planName: planB.name,
    },
    points,
    crossovers,
  };
}
