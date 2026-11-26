import { z } from "zod";

export const AffiliatePartnerSchema = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/),
  vendorSlug: z.string().regex(/^[a-z0-9-]+$/),
  displayName: z.string().min(1),
  destinationUrl: z.url(),
  status: z.enum(["active_affiliate", "direct_fallback"]),
  programSummary: z.string().min(1),
  utmSource: z.string().default("stackbreakeven"),
  utmMedium: z.string().default("atlas"),
  utmCampaign: z.string().default("vendor_link"),
  disclosureText: z.string().min(1),
  lastCheckedAt: z.iso.date(),
});

export type AffiliatePartner = z.infer<typeof AffiliatePartnerSchema>;

export const AffiliateCatalogSchema = z.object({
  partners: z.array(AffiliatePartnerSchema).min(1),
});

export type AffiliateCatalog = z.infer<typeof AffiliateCatalogSchema>;
