import { getAllComparisons, getComparisonBySlug } from "@/data/scenarios";
import { renderAtlasOgImage } from "@/components/seo/OgCardTemplate";

export const alt = "StackBreakEven Comparison";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export function generateStaticParams() {
  return getAllComparisons().map((c) => ({ slug: c.slug }));
}

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const scenario = getComparisonBySlug(slug);

  return renderAtlasOgImage({
    badge: scenario?.categoryTag ?? "Vendor Comparison",
    title: scenario?.title ?? "Infrastructure Break-Even Comparison",
    subtitle:
      scenario?.summary ??
      "Side-by-side deterministic rate-card modeling and migration checklist.",
    verifiedAt: "2026-11-26",
  });
}
