import { renderAtlasOgImage } from "@/components/seo/OgCardTemplate";

export const alt = "StackBreakEven — Cloud & AI Infra Break-Even Atlas";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return renderAtlasOgImage({
    badge: "Break-Even Atlas",
    title: "Expose Hidden Cloud Bill Assassins & Exact Migration Crossovers",
    subtitle:
      "Egress bandwidth spikes, Auth MAU cliffs, serverless scale-to-zero crossovers, and AI vector storage footprints.",
    verifiedAt: "2026-11-26",
  });
}
