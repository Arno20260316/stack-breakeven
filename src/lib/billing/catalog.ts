import { VendorCatalogEntrySchema, type VendorCategory, type VendorCatalogEntry } from "./schema";

import auth0Raw from "@/data/vendors/auth0.json";
import clerkRaw from "@/data/vendors/clerk.json";
import cloudflareRaw from "@/data/vendors/cloudflare.json";
import cloudwaysRaw from "@/data/vendors/cloudways.json";
import digitaloceanRaw from "@/data/vendors/digitalocean.json";
import neonRaw from "@/data/vendors/neon.json";
import pineconeRaw from "@/data/vendors/pinecone.json";
import planetscaleRaw from "@/data/vendors/planetscale.json";
import qdrantRaw from "@/data/vendors/qdrant.json";
import railwayRaw from "@/data/vendors/railway.json";
import supabaseRaw from "@/data/vendors/supabase.json";
import tursoRaw from "@/data/vendors/turso.json";
import vercelRaw from "@/data/vendors/vercel.json";
import vultrRaw from "@/data/vendors/vultr.json";

const RAW_VENDORS = [
  vercelRaw,
  cloudflareRaw,
  railwayRaw,
  digitaloceanRaw,
  vultrRaw,
  cloudwaysRaw,
  supabaseRaw,
  neonRaw,
  planetscaleRaw,
  tursoRaw,
  clerkRaw,
  auth0Raw,
  pineconeRaw,
  qdrantRaw,
] as const;

let cachedVendors: VendorCatalogEntry[] | null = null;

/**
 * Validates and returns the entire vendor catalog.
 * Throws immediately on any schema violation or duplicate slug.
 */
export function getAllVendors(): VendorCatalogEntry[] {
  if (cachedVendors) return cachedVendors;

  const seenSlugs = new Set<string>();
  const parsed: VendorCatalogEntry[] = RAW_VENDORS.map((raw) => {
    const entry = VendorCatalogEntrySchema.parse(raw);
    if (seenSlugs.has(entry.slug)) {
      throw new Error(`Duplicate vendor slug detected: "${entry.slug}"`);
    }
    seenSlugs.add(entry.slug);
    return entry;
  });

  cachedVendors = parsed;
  return parsed;
}

export function getVendorBySlug(slug: string): VendorCatalogEntry | undefined {
  return getAllVendors().find((vendor) => vendor.slug === slug);
}

export function getVendorsByCategory(category: VendorCategory): VendorCatalogEntry[] {
  return getAllVendors().filter((vendor) => vendor.category === category);
}
