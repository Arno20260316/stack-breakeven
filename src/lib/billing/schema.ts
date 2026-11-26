import { z } from "zod";

/**
 * Canonical vendor categories covered by StackBreakEven.
 */
export const VendorCategorySchema = z.enum([
  "compute_hosting",
  "database",
  "auth",
  "vector_db",
  "managed_paas",
  "object_storage",
]);

export type VendorCategory = z.infer<typeof VendorCategorySchema>;

/**
 * Transparency level of published official pricing.
 * - verified_rate_card: public per-unit & base pricing verified from official docs
 * - verified_tier_table: published discrete tier lookup table (e.g. Auth0 MAU brackets)
 * - calculator_estimate: dynamic cloud/region-dependent estimate (e.g. Qdrant Cloud calculator)
 */
export const PricingConfidenceSchema = z.enum([
  "verified_rate_card",
  "verified_tier_table",
  "calculator_estimate",
]);

export type PricingConfidence = z.infer<typeof PricingConfidenceSchema>;

/**
 * Standardized workload dimensions consumed by the deterministic billing engine.
 * Every pricing rule maps declaratively to one of these metrics.
 */
export const WorkloadMetricKeySchema = z.enum([
  "egressGb",
  "cachedEgressGb",
  "mau",
  "enterpriseSsoConnections",
  "seats",
  "databaseStorageGb",
  "historyStorageGb",
  "objectStorageGb",
  "storageClassAMillions",
  "storageClassBMillions",
  "requestsMillions",
  "cpuMsMillions",
  "fluidActiveCpuHours",
  "fluidProvisionedMemoryGbHours",
  "activeHoursPerMonth",
  "computeUnits",
  "vcpuCount",
  "ramGb",
  "volumeStorageGb",
  "rowsReadBillions",
  "rowsWrittenMillions",
  "vectorStorageGb",
  "vectorReadUnitsMillions",
  "vectorWriteUnitsMillions",
]);

export type WorkloadMetricKey = z.infer<typeof WorkloadMetricKeySchema>;

/**
 * Workload input vector passed into cost calculations and break-even sweeps.
 */
export const WorkloadInputSchema = z.object({
  egressGb: z.number().min(0).default(0),
  cachedEgressGb: z.number().min(0).default(0),
  mau: z.number().min(0).default(0),
  enterpriseSsoConnections: z.number().int().min(0).default(0),
  seats: z.number().int().min(1).default(1),
  databaseStorageGb: z.number().min(0).default(0),
  historyStorageGb: z.number().min(0).default(0),
  objectStorageGb: z.number().min(0).default(0),
  storageClassAMillions: z.number().min(0).default(0),
  storageClassBMillions: z.number().min(0).default(0),
  requestsMillions: z.number().min(0).default(0),
  cpuMsMillions: z.number().min(0).default(0),
  fluidActiveCpuHours: z.number().min(0).default(0),
  fluidProvisionedMemoryGbHours: z.number().min(0).default(0),
  activeHoursPerMonth: z.number().min(0).max(744).default(730),
  computeUnits: z.number().min(0).default(1),
  vcpuCount: z.number().min(0).default(1),
  ramGb: z.number().min(0).default(1),
  volumeStorageGb: z.number().min(0).default(0),
  rowsReadBillions: z.number().min(0).default(0),
  rowsWrittenMillions: z.number().min(0).default(0),
  vectorStorageGb: z.number().min(0).default(0),
  vectorReadUnitsMillions: z.number().min(0).default(0),
  vectorWriteUnitsMillions: z.number().min(0).default(0),
  /** Optional explicit compute tier ID override (e.g. "medium" on Supabase) */
  preferredComputeTierId: z.string().optional(),
  /** Optional tenant count used by multi-tenant isolation advisors & warnings */
  tenantCount: z.number().int().min(1).default(1),
});

export type WorkloadInput = z.infer<typeof WorkloadInputSchema>;

/**
 * Discrete compute or instance SKU inside a plan (e.g. Supabase Micro..XL, DO Droplet tiers).
 */
export const ComputeTierSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  vcpu: z.number().positive(),
  ramGb: z.number().positive(),
  storageGb: z.number().min(0).optional(),
  includedEgressGb: z.number().min(0).optional(),
  monthlyUsd: z.number().min(0),
  notes: z.string().optional(),
});

export type ComputeTier = z.infer<typeof ComputeTierSchema>;

/**
 * Pricing rules evaluated deterministically by the engine.
 */
export const LinearOverageRuleSchema = z.object({
  kind: z.literal("linear_overage"),
  id: z.string().min(1),
  label: z.string().min(1),
  metric: WorkloadMetricKeySchema,
  unitLabel: z.string().min(1),
  includedUnits: z.number().min(0),
  /** Extra account-level pooled units (e.g. Vultr 2 TB account bandwidth pool) */
  accountPoolBonusUnits: z.number().min(0).default(0),
  /** Whether the selected compute tier's includedEgressGb overrides includedUnits */
  useComputeTierEgressAllowance: z.boolean().default(false),
  pricePerUnitUsd: z.number().min(0),
  creditEligible: z.boolean().default(false),
  hardLimitUnits: z.number().min(0).optional(),
  notes: z.string().optional(),
});

export const TieredStepSchema = z.object({
  upTo: z.number().min(0),
  monthlyUsd: z.number().min(0),
});

export const TieredStepTableRuleSchema = z.object({
  kind: z.literal("tiered_step_table"),
  id: z.string().min(1),
  label: z.string().min(1),
  metric: WorkloadMetricKeySchema,
  unitLabel: z.string().min(1),
  steps: z.array(TieredStepSchema).min(1),
  overagePerUnitAfterMaxUsd: z.number().min(0).optional(),
  requiresCustomQuoteAfterMax: z.boolean().default(false),
  creditEligible: z.boolean().default(false),
  notes: z.string().optional(),
});

export const ThresholdAddonRuleSchema = z.object({
  kind: z.literal("threshold_addon"),
  id: z.string().min(1),
  label: z.string().min(1),
  metric: WorkloadMetricKeySchema,
  unitLabel: z.string().min(1),
  includedCount: z.number().min(0),
  pricePerExtraUnitUsd: z.number().min(0),
  creditEligible: z.boolean().default(false),
  notes: z.string().optional(),
});

export const ComputeHourlyRuleSchema = z.object({
  kind: z.literal("compute_hourly"),
  id: z.string().min(1),
  label: z.string().min(1),
  hoursMetric: z.literal("activeHoursPerMonth"),
  unitsMetric: z.literal("computeUnits"),
  includedCuHours: z.number().min(0).default(0),
  pricePerCuHourUsd: z.number().min(0),
  creditEligible: z.boolean().default(false),
  hardLimitCuHours: z.number().min(0).optional(),
  notes: z.string().optional(),
});

export const PerSecondResourceRuleSchema = z.object({
  kind: z.literal("per_second_resource"),
  id: z.string().min(1),
  label: z.string().min(1),
  metric: z.enum(["vcpuCount", "ramGb", "volumeStorageGb"]),
  hoursMetric: z.literal("activeHoursPerMonth").optional(),
  fixedHoursPerMonth: z.number().positive().optional(),
  pricePerUnitSecondUsd: z.number().min(0),
  creditEligible: z.boolean().default(true),
  notes: z.string().optional(),
});

export const PricingRuleSchema = z.discriminatedUnion("kind", [
  LinearOverageRuleSchema,
  TieredStepTableRuleSchema,
  ThresholdAddonRuleSchema,
  ComputeHourlyRuleSchema,
  PerSecondResourceRuleSchema,
]);

export type PricingRule = z.infer<typeof PricingRuleSchema>;

/**
 * Documented hidden billing trigger / "bill assassin" linked to primary source docs.
 */
export const HiddenAssassinSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  triggerSummary: z.string().min(1),
  impactSeverity: z.enum(["high", "medium", "low"]),
  sourceUrl: z.url(),
});

export type HiddenAssassin = z.infer<typeof HiddenAssassinSchema>;

/**
 * A single plan / pricing schedule for a vendor.
 */
export const VendorPlanSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  billingPeriod: z.enum(["monthly", "annual_equivalent"]),
  pricingConfidence: PricingConfidenceSchema,
  baseMonthlyUsd: z.number().min(0),
  /** Minimum monthly commitment floor (e.g. Pinecone $50, Railway Pro $20) */
  minimumMonthlySpendUsd: z.number().min(0).default(0),
  /** General credit offsetting credit-eligible metered usage (e.g. Vercel/Railway $20) */
  includedUsageCreditUsd: z.number().min(0).default(0),
  /** Credit offsetting dedicated compute tiers only (e.g. Supabase $10 compute credit) */
  computeCreditUsd: z.number().min(0).default(0),
  computeTiers: z.array(ComputeTierSchema).default([]),
  rules: z.array(PricingRuleSchema).default([]),
  featureHighlights: z.array(z.string().min(1)).default([]),
  caveats: z.array(z.string().min(1)).default([]),
});

export type VendorPlan = z.infer<typeof VendorPlanSchema>;

/**
 * Affiliate metadata referencing /go/[slug] without hardcoding referral URLs inside vendor JSON.
 */
export const VendorAffiliateRefSchema = z.object({
  hasAffiliate: z.boolean(),
  goSlug: z.string().min(1).optional(),
  programType: z.enum(["recurring_revshare", "one_time_bounty", "none"]).default("none"),
});

export type VendorAffiliateRef = z.infer<typeof VendorAffiliateRefSchema>;

/**
 * Root schema for each vendor pricing file in src/data/vendors/*.json.
 */
export const VendorCatalogEntrySchema = z.object({
  id: z.string().min(1),
  slug: z.string().regex(/^[a-z0-9-]+$/),
  name: z.string().min(1),
  category: VendorCategorySchema,
  tagline: z.string().min(1),
  websiteUrl: z.url(),
  pricingUrl: z.url(),
  docsPricingUrl: z.url().optional(),
  lastVerifiedAt: z.iso.date(),
  verificationNotes: z.string().min(1),
  affiliate: VendorAffiliateRefSchema,
  hiddenAssassins: z.array(HiddenAssassinSchema).default([]),
  plans: z.array(VendorPlanSchema).min(1),
});

export type VendorCatalogEntry = z.infer<typeof VendorCatalogEntrySchema>;
