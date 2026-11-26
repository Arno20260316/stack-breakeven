import { getAllStacks, getStackBySlug } from "@/data/scenarios";
import { renderAtlasOgImage } from "@/components/seo/OgCardTemplate";

export const alt = "StackBreakEven Stack Profile";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export function generateStaticParams() {
  return getAllStacks().map((s) => ({ slug: s.slug }));
}

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const scenario = getStackBySlug(slug);

  return renderAtlasOgImage({
    badge: scenario?.categoryTag ?? "Stack Architecture",
    title: scenario?.title ?? "Full-Stack Infrastructure TCO Profile",
    subtitle:
      scenario?.summary ??
      "Multi-layer monthly spend comparison across compute, database, auth, and vector storage.",
    verifiedAt: "2026-11-26",
  });
}
