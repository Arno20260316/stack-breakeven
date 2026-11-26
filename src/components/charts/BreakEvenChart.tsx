"use client";

import { useState } from "react";
import type { BreakEvenAnalysis } from "@/lib/billing/engine";

interface BreakEvenChartProps {
  analysis: BreakEvenAnalysis;
  xLabel: string;
  xUnit: string;
  currentX?: number;
}

function formatAxisNumber(value: number): string {
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `${(value / 1_000).toFixed(value % 1000 === 0 ? 0 : 1)}k`;
  return String(Math.round(value));
}

function formatCurrencyCompact(value: number): string {
  if (value >= 1_000) return `$${(value / 1_000).toFixed(1)}k`;
  return `$${Math.round(value)}`;
}

export function BreakEvenChart({
  analysis,
  xLabel,
  xUnit,
  currentX,
}: BreakEvenChartProps) {
  const { points, crossovers, planA, planB } = analysis;
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  if (points.length < 2) return null;

  const width = 820;
  const height = 340;
  const pad = { top: 28, right: 28, bottom: 48, left: 68 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const minX = points[0].x;
  const maxX = points[points.length - 1].x;
  const xSpan = Math.max(1e-6, maxX - minX);

  const rawMaxY = Math.max(
    ...points.map((p) => Math.max(p.costAUsd, p.costBUsd)),
    25,
  );
  const maxY = rawMaxY * 1.12;

  const scaleX = (x: number) => pad.left + ((x - minX) / xSpan) * plotW;
  const scaleY = (y: number) => pad.top + plotH - (y / maxY) * plotH;

  const pathA = points
    .map((p, idx) => `${idx === 0 ? "M" : "L"}${scaleX(p.x).toFixed(1)},${scaleY(p.costAUsd).toFixed(1)}`)
    .join(" ");

  const pathB = points
    .map((p, idx) => `${idx === 0 ? "M" : "L"}${scaleX(p.x).toFixed(1)},${scaleY(p.costBUsd).toFixed(1)}`)
    .join(" ");

  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((t) => maxY * t);
  const xTicks = [0, 0.25, 0.5, 0.75, 1].map((t) => minX + xSpan * t);

  // Closest index to currentX when not hovering
  const currentClosestIdx =
    currentX !== undefined
      ? points.reduce((bestIdx, pt, idx) => {
          const bestDist = Math.abs(points[bestIdx].x - currentX);
          const curDist = Math.abs(pt.x - currentX);
          return curDist < bestDist ? idx : bestIdx;
        }, 0)
      : Math.floor(points.length / 2);

  const activeIdx = hoverIdx ?? currentClosestIdx;
  const activePt = points[activeIdx];
  const cheaperLabel =
    activePt.costAUsd === activePt.costBUsd
      ? "Tie"
      : activePt.costAUsd < activePt.costBUsd
        ? `${planA.vendorName} saves $${Math.abs(activePt.deltaUsd).toFixed(2)}/mo`
        : `${planB.vendorName} saves $${Math.abs(activePt.deltaUsd).toFixed(2)}/mo`;

  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-4 sm:p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-white">
            Break-Even Crossover Trajectory ({xLabel})
          </h3>
          <p className="text-xs text-zinc-400">
            Hover or scrub across the chart to inspect exact monthly spend and migration crossovers.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs">
          <span className="inline-flex items-center gap-1.5 font-mono text-emerald-300">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
            {planA.vendorName}
          </span>
          <span className="inline-flex items-center gap-1.5 font-mono text-sky-300">
            <span className="h-2.5 w-2.5 rounded-full bg-sky-400" />
            {planB.vendorName}
          </span>
        </div>
      </div>

      {crossovers.length > 0 ? (
        <div className="mb-3 flex flex-wrap gap-2">
          {crossovers.map((cross, i) => (
            <span
              key={`${cross.xValue}-${i}`}
              className="inline-flex items-center gap-1.5 rounded-md border border-amber-500/40 bg-amber-500/10 px-2.5 py-1 font-mono text-xs text-amber-200"
            >
              Crossover #{i + 1}: {formatAxisNumber(cross.xValue)} {xUnit} @ $
              {cross.monthlyCostUsd.toLocaleString()}/mo (
              {cross.direction === "A_becomes_cheaper"
                ? `${planA.vendorName} turns cheaper`
                : `${planB.vendorName} turns cheaper`}
              )
            </span>
          ))}
        </div>
      ) : (
        <div className="mb-3">
          <span className="inline-flex items-center rounded-md border border-zinc-700 bg-zinc-950/70 px-2.5 py-1 font-mono text-xs text-zinc-300">
            No crossover within range —{" "}
            {points[points.length - 1].costAUsd <= points[points.length - 1].costBUsd
              ? `${planA.vendorName} stays cheaper across the sweep`
              : `${planB.vendorName} stays cheaper across the sweep`}
          </span>
        </div>
      )}

      <div className="relative w-full overflow-hidden">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          role="img"
          aria-label={`Break-even crossover chart comparing ${planA.vendorName} and ${planB.vendorName} across ${xLabel}`}
          className="h-auto w-full select-none"
          onMouseLeave={() => setHoverIdx(null)}
        >
          {/* Horizontal grid & Y axis labels */}
          {yTicks.map((tick, idx) => {
            const y = scaleY(tick);
            return (
              <g key={idx}>
                <line
                  x1={pad.left}
                  y1={y}
                  x2={width - pad.right}
                  y2={y}
                  stroke="#27272a"
                  strokeDasharray={idx === 0 ? undefined : "4 4"}
                />
                <text
                  x={pad.left - 10}
                  y={y + 4}
                  textAnchor="end"
                  className="fill-zinc-400 font-mono text-[11px]"
                >
                  {formatCurrencyCompact(tick)}
                </text>
              </g>
            );
          })}

          {/* Vertical X axis ticks */}
          {xTicks.map((tick, idx) => {
            const x = scaleX(tick);
            return (
              <g key={idx}>
                <line x1={x} y1={pad.top} x2={x} y2={pad.top + plotH} stroke="#18181b" />
                <text
                  x={x}
                  y={height - 16}
                  textAnchor="middle"
                  className="fill-zinc-400 font-mono text-[11px]"
                >
                  {formatAxisNumber(tick)} {xUnit}
                </text>
              </g>
            );
          })}

          {/* Crossover vertical lines & intersection pins */}
          {crossovers.map((cross, i) => {
            const cx = scaleX(cross.xValue);
            const cy = scaleY(cross.monthlyCostUsd);
            return (
              <g key={`cross-${i}`}>
                <line
                  x1={cx}
                  y1={pad.top}
                  x2={cx}
                  y2={pad.top + plotH}
                  stroke="#f59e0b"
                  strokeWidth={1.5}
                  strokeDasharray="5 4"
                />
                <circle
                  cx={cx}
                  cy={cy}
                  r={7}
                  fill="#f59e0b"
                  fillOpacity={0.22}
                  stroke="#fbbf24"
                  strokeWidth={2}
                />
              </g>
            );
          })}

          {/* Current slider position indicator */}
          {currentX !== undefined && currentX >= minX && currentX <= maxX && (
            <line
              x1={scaleX(currentX)}
              y1={pad.top}
              x2={scaleX(currentX)}
              y2={pad.top + plotH}
              stroke="#52525b"
              strokeWidth={1}
              strokeDasharray="2 3"
            />
          )}

          {/* Curve A & Curve B */}
          <path d={pathA} fill="none" stroke="#34d399" strokeWidth={2.75} strokeLinejoin="round" />
          <path d={pathB} fill="none" stroke="#38bdf8" strokeWidth={2.75} strokeLinejoin="round" />

          {/* Active hover / scrub line & dots */}
          <line
            x1={scaleX(activePt.x)}
            y1={pad.top}
            x2={scaleX(activePt.x)}
            y2={pad.top + plotH}
            stroke="#a1a1aa"
            strokeWidth={1}
            strokeOpacity={0.6}
          />
          <circle
            cx={scaleX(activePt.x)}
            cy={scaleY(activePt.costAUsd)}
            r={4.5}
            fill="#34d399"
            stroke="#09090b"
            strokeWidth={1.5}
          />
          <circle
            cx={scaleX(activePt.x)}
            cy={scaleY(activePt.costBUsd)}
            r={4.5}
            fill="#38bdf8"
            stroke="#09090b"
            strokeWidth={1.5}
          />

          {/* Invisible hit columns for smooth pointer scrubbing */}
          {points.map((pt, idx) => {
            const sliceW = plotW / points.length;
            const rectX = Math.max(pad.left, scaleX(pt.x) - sliceW / 2);
            return (
              <rect
                key={`hit-${idx}`}
                x={rectX}
                y={pad.top}
                width={sliceW}
                height={plotH}
                fill="transparent"
                onMouseEnter={() => setHoverIdx(idx)}
                onTouchStart={() => setHoverIdx(idx)}
              />
            );
          })}
        </svg>
      </div>

      {/* Deterministic Telemetry Readout Bar */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-zinc-800 bg-zinc-950/80 px-3.5 py-2.5 font-mono text-xs">
        <span className="text-zinc-300">
          At <strong className="text-white">{activePt.x.toLocaleString()} {xUnit}</strong>
        </span>
        <div className="flex flex-wrap items-center gap-4 tabular-nums">
          <span className="text-emerald-300">
            {planA.vendorName}: ${activePt.costAUsd.toLocaleString()}/mo
          </span>
          <span className="text-sky-300">
            {planB.vendorName}: ${activePt.costBUsd.toLocaleString()}/mo
          </span>
          <span className="rounded bg-zinc-800 px-2 py-0.5 text-zinc-100">{cheaperLabel}</span>
        </div>
      </div>
    </div>
  );
}
