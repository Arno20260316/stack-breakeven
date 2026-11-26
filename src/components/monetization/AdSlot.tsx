import { AD_SLOTS, isAdSenseEnabled, type AdSlotPlacement } from "@/lib/monetization/ad-slots";

interface AdSlotProps {
  placement: AdSlotPlacement;
  className?: string;
}

/**
 * Policy-safe AdSense slot reservation wrapper.
 * Renders zero intrusive placeholders in production unless NEXT_PUBLIC_ADSENSE_CLIENT_ID is set,
 * while reserving deterministic height to avoid CLS when active.
 */
export function AdSlot({ placement, className = "" }: AdSlotProps) {
  const config = AD_SLOTS[placement];
  const active = isAdSenseEnabled();

  if (!active) {
    return null;
  }

  return (
    <aside
      aria-label={config.label}
      data-ad-placement={config.id}
      style={{ minHeight: `${config.minHeightPx}px` }}
      className={`rounded-lg border border-zinc-200 bg-zinc-50/70 p-3 text-center text-xs text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900/50 dark:text-zinc-400 ${className}`}
    >
      <p className="font-mono uppercase tracking-wider text-[10px]">{config.label}</p>
    </aside>
  );
}
