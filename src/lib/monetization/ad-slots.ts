export type AdSlotPlacement =
  | "calculator_sidebar"
  | "comparison_mid_banner"
  | "stack_footer_leaderboard";

export interface AdSlotConfig {
  id: AdSlotPlacement;
  slotEnvVar: string;
  minHeightPx: number;
  label: string;
}

export const AD_SLOTS: Record<AdSlotPlacement, AdSlotConfig> = {
  calculator_sidebar: {
    id: "calculator_sidebar",
    slotEnvVar: "NEXT_PUBLIC_ADSENSE_SLOT_SIDEBAR",
    minHeightPx: 250,
    label: "Sponsored Infrastructure Slot",
  },
  comparison_mid_banner: {
    id: "comparison_mid_banner",
    slotEnvVar: "NEXT_PUBLIC_ADSENSE_SLOT_COMPARISON",
    minHeightPx: 120,
    label: "Partner Placement",
  },
  stack_footer_leaderboard: {
    id: "stack_footer_leaderboard",
    slotEnvVar: "NEXT_PUBLIC_ADSENSE_SLOT_FOOTER",
    minHeightPx: 90,
    label: "Sponsored Slot",
  },
};

export function isAdSenseEnabled(): boolean {
  return Boolean(process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID?.trim());
}
