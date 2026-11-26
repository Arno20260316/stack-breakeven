import { getAllCalculators, getCalculatorBySlug } from "@/data/scenarios";
import { renderAtlasOgImage } from "@/components/seo/OgCardTemplate";

export const alt = "StackBreakEven Calculator";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export function generateStaticParams() {
  return getAllCalculators().map((c) => ({ slug: c.slug }));
}

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const scenario = getCalculatorBySlug(slug);

  return renderAtlasOgImage({
    badge: scenario?.categoryTag ?? "Interactive Calculator",
    title: scenario?.title ?? "Cloud & AI Infra Break-Even Calculator",
    subtitle:
      scenario?.summary ??
      "Deterministic monthly cost simulation and break-even crossover curve.",
    verifiedAt: "2026-11-26",
  });
}
