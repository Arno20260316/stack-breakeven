import affiliatesRaw from "@/data/affiliates.json";
import { AffiliateCatalogSchema, type AffiliatePartner } from "./schema";

let cachedPartners: AffiliatePartner[] | null = null;

export function getAllAffiliatePartners(): AffiliatePartner[] {
  if (cachedPartners) return cachedPartners;

  const parsed = AffiliateCatalogSchema.parse(affiliatesRaw);
  const seenSlugs = new Set<string>();

  for (const partner of parsed.partners) {
    if (seenSlugs.has(partner.slug)) {
      throw new Error(`Duplicate affiliate slug detected: "${partner.slug}"`);
    }
    seenSlugs.add(partner.slug);
  }

  cachedPartners = parsed.partners;
  return cachedPartners;
}

export function getAffiliatePartner(slug: string): AffiliatePartner | undefined {
  return getAllAffiliatePartners().find((partner) => partner.slug === slug);
}

export function buildAffiliateDestinationUrl(
  partner: AffiliatePartner,
  sourceContext?: string,
): string {
  const url = new URL(partner.destinationUrl);
  url.searchParams.set("utm_source", partner.utmSource);
  url.searchParams.set("utm_medium", partner.utmMedium);
  url.searchParams.set("utm_campaign", sourceContext?.trim() || partner.utmCampaign);
  return url.toString();
}
