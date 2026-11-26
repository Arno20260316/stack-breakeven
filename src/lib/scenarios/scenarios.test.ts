import { describe, expect, it } from "vitest";
import { getAllCalculators, getAllComparisons, getAllStacks } from "@/data/scenarios";
import {
  evaluatePlanComparisonBreakEven,
  evaluateStackBreakEven,
  evaluateStackOption,
  evaluateVendorPlanRef,
  resolveWorkloadWithVectors,
} from "./evaluate";

describe("Scenario Catalog Integrity & Evaluation", () => {
  it("validates all pilot calculators, comparisons, and stacks against live vendor catalog", () => {
    const calculators = getAllCalculators();
    const comparisons = getAllComparisons();
    const stacks = getAllStacks();

    expect(calculators.length).toBe(4);
    expect(comparisons.length).toBe(6);
    expect(stacks.length).toBe(3);

    for (const calc of calculators) {
      const workload = resolveWorkloadWithVectors({
        workload: calc.defaultWorkload,
        isVectorMode: calc.isVectorMode,
        vectorCount: calc.defaultVectorCount,
        vectorDimensions: calc.defaultVectorDimensions,
      });
      for (const candidate of calc.compareCandidates) {
        const res = evaluateVendorPlanRef(candidate, workload);
        expect(res.totalMonthlyUsd).toBeGreaterThanOrEqual(0);
      }
    }

    for (const cmp of comparisons) {
      const workload = resolveWorkloadWithVectors({
        workload: cmp.defaultWorkload,
        isVectorMode: cmp.isVectorMode,
        vectorCount: cmp.defaultVectorCount,
        vectorDimensions: cmp.defaultVectorDimensions,
      });
      const resA = evaluateVendorPlanRef(cmp.planA, workload);
      const resB = evaluateVendorPlanRef(cmp.planB, workload);
      expect(resA.totalMonthlyUsd).toBeGreaterThanOrEqual(0);
      expect(resB.totalMonthlyUsd).toBeGreaterThanOrEqual(0);
    }

    for (const stack of stacks) {
      const workload = resolveWorkloadWithVectors({
        workload: stack.defaultWorkload,
        isVectorMode: stack.isVectorMode,
        vectorCount: stack.defaultVectorCount,
        vectorDimensions: stack.defaultVectorDimensions,
      });
      const evalA = evaluateStackOption(stack.stackA, workload);
      const evalB = evaluateStackOption(stack.stackB, workload);
      expect(evalA.totalMonthlyUsd).toBeGreaterThan(0);
      expect(evalB.totalMonthlyUsd).toBeGreaterThan(0);
    }
  });

  it("computes multi-tenant AI stack crossover when Turso writes scale past 100M", () => {
    const stack = getAllStacks().find((s) => s.slug === "multi-tenant-ai-workspace")!;
    const analysis = evaluateStackBreakEven({
      stackA: stack.stackA,
      stackB: stack.stackB,
      baseWorkload: stack.defaultWorkload,
      sweep: stack.sweep,
    });

    expect(analysis.points.length).toBe(40);
    // At low writes (10M), Turso + CF ($34) beats Supabase + Railway (~$90+)
    expect(analysis.points[0].costAUsd).toBeLessThan(analysis.points[0].costBUsd);
    // Above 100M writes, Turso + CF climbs at $0.80/M writes and crosses over
    expect(analysis.crossovers.length).toBe(1);
    expect(analysis.crossovers[0].direction).toBe("B_becomes_cheaper");
  });

  it("models Pinecone vs Supabase pgvector HNSW RAM cliff crossover across vector storage GB", () => {
    const cmp = getAllComparisons().find((c) => c.slug === "pinecone-vs-pgvector")!;
    const analysis = evaluatePlanComparisonBreakEven({
      planA: cmp.planA,
      planB: cmp.planB,
      baseWorkload: cmp.defaultWorkload,
      sweep: cmp.sweep,
      isVectorMode: cmp.isVectorMode,
      vectorCount: cmp.defaultVectorCount,
      vectorDimensions: cmp.defaultVectorDimensions,
    });

    // At 1 GB vector index, Supabase pgvector ($30/mo Small) beats Pinecone ($50 floor)
    expect(analysis.points[0].costBUsd).toBeLessThan(analysis.points[0].costAUsd);
    // At 80 GB vector index, pgvector requires 32 GB RAM ($410+ compute) while Pinecone scales smoothly
    const tail = analysis.points[analysis.points.length - 1];
    expect(tail.costAUsd).toBeLessThan(tail.costBUsd);
    expect(analysis.crossovers.length).toBeGreaterThanOrEqual(1);
  });
});
