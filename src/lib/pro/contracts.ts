import type { BreakEvenAnalysis, CostBreakdown } from "@/lib/billing/engine";
import type { WorkloadInput } from "@/lib/billing/schema";

/**
 * Reserved contracts for upcoming Pro features:
 * 1) Board-ready TCO / Migration Break-Even report exports (CSV / JSON / Markdown / PDF)
 * 2) Pricing-drift watchdog subscriptions triggered by vendor lastVerifiedAt diffs
 */
export type ProExportFormat = "csv" | "json" | "markdown";

export interface ProReportExportPayload {
  schemaVersion: "1.0.0";
  generatedFromDomain: "stackbreakeven.com";
  title: string;
  workload: WorkloadInput;
  breakdowns: CostBreakdown[];
  breakEven?: BreakEvenAnalysis;
}

export interface PricingAlertSubscriptionRequest {
  email: string;
  watchedVendorSlugs: string[];
  alertThresholdPercentChange: number;
}

export interface PricingDriftEvent {
  vendorSlug: string;
  planId: string;
  fieldPath: string;
  previousValue: string | number;
  newValue: string | number;
  verifiedAt: string;
  sourceUrl: string;
}
