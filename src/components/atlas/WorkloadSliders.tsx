"use client";

import { RotateCcw } from "lucide-react";
import { estimateVectorFootprint } from "@/lib/billing/engine";
import type { WorkloadInput } from "@/lib/billing/schema";
import type { SliderControl } from "@/lib/scenarios/schema";

interface WorkloadSlidersProps {
  controls: SliderControl[];
  workload: Partial<WorkloadInput>;
  vectorCount: number;
  vectorDimensions: number;
  isVectorMode: boolean;
  onChangeMetric: (key: SliderControl["key"], value: number) => void;
  onReset: () => void;
}

function formatSliderValue(value: number, unit: string): string {
  if (unit === "vectors") {
    return `${(value / 1_000_000).toFixed(2)}M vectors`;
  }
  return `${value.toLocaleString()} ${unit}`;
}

export function WorkloadSliders({
  controls,
  workload,
  vectorCount,
  vectorDimensions,
  isVectorMode,
  onChangeMetric,
  onReset,
}: WorkloadSlidersProps) {
  const vectorFootprint = isVectorMode
    ? estimateVectorFootprint({ vectorCount, dimensions: vectorDimensions })
    : null;

  return (
    <section className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-semibold text-white">Live Workload Parameters</h2>
          <p className="text-xs text-zinc-400">
            Adjust traffic, users, uptime, or embedding scale—costs update deterministically.
          </p>
        </div>

        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1.5 rounded-md border border-zinc-700 bg-zinc-950 px-2.5 py-1 font-mono text-[11px] text-zinc-300 transition hover:border-zinc-500 hover:text-white"
        >
          <RotateCcw className="h-3 w-3" />
          Reset baseline
        </button>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {controls.map((ctrl) => {
          const currentVal =
            ctrl.key === "vectorCount"
              ? vectorCount
              : ctrl.key === "vectorDimensions"
                ? vectorDimensions
                : Number((workload as Record<string, unknown>)[ctrl.key] ?? ctrl.min);

          return (
            <div
              key={ctrl.key}
              className="rounded-lg border border-zinc-800/90 bg-zinc-950/70 p-3.5"
            >
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor={`slider-${ctrl.key}`}
                  className="text-xs font-medium text-zinc-200"
                >
                  {ctrl.label}
                </label>
                <span className="font-mono text-xs font-semibold tabular-nums text-emerald-300">
                  {formatSliderValue(currentVal, ctrl.unit)}
                </span>
              </div>

              <input
                id={`slider-${ctrl.key}`}
                type="range"
                min={ctrl.min}
                max={ctrl.max}
                step={ctrl.step}
                value={currentVal}
                onChange={(e) => onChangeMetric(ctrl.key, Number(e.target.value))}
                className="mt-2.5 h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-zinc-800 accent-emerald-400"
              />

              <div className="mt-1.5 flex items-center justify-between font-mono text-[10px] text-zinc-500">
                <span>{formatSliderValue(ctrl.min, ctrl.unit)}</span>
                <span>{formatSliderValue(ctrl.max, ctrl.unit)}</span>
              </div>

              {ctrl.helperText && (
                <p className="mt-1.5 text-[11px] leading-4 text-zinc-400">{ctrl.helperText}</p>
              )}
            </div>
          );
        })}
      </div>

      {vectorFootprint && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-sky-500/30 bg-sky-500/10 px-4 py-2.5 font-mono text-xs text-sky-200">
          <span>
            Derived Physical Footprint ({vectorFootprint.vectorCount.toLocaleString()} ×{" "}
            {vectorFootprint.dimensions}d float32):
          </span>
          <div className="flex flex-wrap gap-4 tabular-nums">
            <span>Raw: {vectorFootprint.rawVectorsGb} GB</span>
            <span>Index Disk (1.5×): {vectorFootprint.estimatedStorageGb} GB</span>
            <span>HNSW RAM (1.25×): {vectorFootprint.estimatedHnswRamGb} GB</span>
          </div>
        </div>
      )}
    </section>
  );
}
