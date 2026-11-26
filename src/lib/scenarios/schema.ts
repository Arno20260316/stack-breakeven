import { z } from "zod";
import { WorkloadInputSchema, WorkloadMetricKeySchema } from "@/lib/billing/schema";

export const VendorPlanRefSchema = z.object({
  vendorSlug: z.string().min(1),
  planId: z.string().min(1),
  labelOverride: z.string().optional(),
  preferredComputeTierId: z.string().optional(),
});

export type VendorPlanRef = z.infer<typeof VendorPlanRefSchema>;

export const SliderControlSchema = z.object({
  key: z.union([
    WorkloadMetricKeySchema,
    z.literal("tenantCount"),
    z.literal("vectorCount"),
    z.literal("vectorDimensions"),
  ]),
  label: z.string().min(1),
  unit: z.string().min(1),
  min: z.number(),
  max: z.number(),
  step: z.number().positive(),
  helperText: z.string().optional(),
});

export type SliderControl = z.infer<typeof SliderControlSchema>;

export const FaqItemSchema = z.object({
  question: z.string().min(1),
  answer: z.string().min(1),
});

export const SweepDefinitionSchema = z.object({
  metric: WorkloadMetricKeySchema,
  label: z.string().min(1),
  unit: z.string().min(1),
  min: z.number(),
  max: z.number(),
  steps: z.number().int().min(10).max(200),
});

export type SweepDefinition = z.infer<typeof SweepDefinitionSchema>;

export const CalculatorScenarioSchema = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/),
  title: z.string().min(1),
  shortTitle: z.string().min(1),
  categoryTag: z.string().min(1),
  summary: z.string().min(1),
  painPoint: z.string().min(1),
  isVectorMode: z.boolean().default(false),
  defaultVectorCount: z.number().int().min(0).default(500_000),
  defaultVectorDimensions: z.number().int().min(128).default(1536),
  defaultWorkload: WorkloadInputSchema.partial(),
  controls: z.array(SliderControlSchema).min(1),
  sweep: SweepDefinitionSchema,
  primaryPair: z.tuple([VendorPlanRefSchema, VendorPlanRefSchema]),
  compareCandidates: z.array(VendorPlanRefSchema).min(2),
  methodologyNote: z.string().min(1),
  faqs: z.array(FaqItemSchema).min(1),
});

export type CalculatorScenario = z.infer<typeof CalculatorScenarioSchema>;

export const CompareScenarioSchema = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/),
  title: z.string().min(1),
  shortTitle: z.string().min(1),
  categoryTag: z.string().min(1),
  summary: z.string().min(1),
  verdictHeadline: z.string().min(1),
  isVectorMode: z.boolean().default(false),
  defaultVectorCount: z.number().int().min(0).default(1_000_000),
  defaultVectorDimensions: z.number().int().min(128).default(1536),
  planA: VendorPlanRefSchema,
  planB: VendorPlanRefSchema,
  defaultWorkload: WorkloadInputSchema.partial(),
  controls: z.array(SliderControlSchema).min(1),
  sweep: SweepDefinitionSchema,
  migrationChecklist: z.array(z.string().min(1)).min(2),
  faqs: z.array(FaqItemSchema).min(1),
});

export type CompareScenario = z.infer<typeof CompareScenarioSchema>;

export const StackLayerSchema = z.object({
  layerName: z.string().min(1),
  planRef: VendorPlanRefSchema,
  notes: z.string().optional(),
});

export const StackOptionSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  tagline: z.string().min(1),
  layers: z.array(StackLayerSchema).min(1),
});

export type StackOption = z.infer<typeof StackOptionSchema>;

export const StackScenarioSchema = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/),
  title: z.string().min(1),
  shortTitle: z.string().min(1),
  categoryTag: z.string().min(1),
  summary: z.string().min(1),
  architectureThesis: z.string().min(1),
  isVectorMode: z.boolean().default(false),
  defaultVectorCount: z.number().int().min(0).default(500_000),
  defaultVectorDimensions: z.number().int().min(128).default(1536),
  stackA: StackOptionSchema,
  stackB: StackOptionSchema,
  defaultWorkload: WorkloadInputSchema.partial(),
  controls: z.array(SliderControlSchema).min(1),
  sweep: SweepDefinitionSchema,
  tradeOffs: z.array(z.string().min(1)).min(2),
  faqs: z.array(FaqItemSchema).min(1),
});

export type StackScenario = z.infer<typeof StackScenarioSchema>;
