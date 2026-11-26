import type { MetadataRoute } from "next";
import { getAllCalculators, getAllComparisons, getAllStacks } from "@/data/scenarios";

const BASE_URL = "https://stackbreakeven.com";
const LAST_VERIFIED_ISO = "2026-11-26";

export default function sitemap(): MetadataRoute.Sitemap {
  const calculators = getAllCalculators().map((item) => ({
    url: `${BASE_URL}/calculator/${item.slug}`,
    lastModified: LAST_VERIFIED_ISO,
    changeFrequency: "weekly" as const,
    priority: 0.9,
  }));

  const comparisons = getAllComparisons().map((item) => ({
    url: `${BASE_URL}/compare/${item.slug}`,
    lastModified: LAST_VERIFIED_ISO,
    changeFrequency: "weekly" as const,
    priority: 0.9,
  }));

  const stacks = getAllStacks().map((item) => ({
    url: `${BASE_URL}/stack/${item.slug}`,
    lastModified: LAST_VERIFIED_ISO,
    changeFrequency: "weekly" as const,
    priority: 0.85,
  }));

  return [
    {
      url: `${BASE_URL}/`,
      lastModified: LAST_VERIFIED_ISO,
      changeFrequency: "weekly",
      priority: 1,
    },
    ...calculators,
    ...comparisons,
    ...stacks,
    {
      url: `${BASE_URL}/methodology`,
      lastModified: LAST_VERIFIED_ISO,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${BASE_URL}/about`,
      lastModified: LAST_VERIFIED_ISO,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${BASE_URL}/privacy`,
      lastModified: LAST_VERIFIED_ISO,
      changeFrequency: "monthly",
      priority: 0.5,
    },
  ];
}
