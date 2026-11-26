import { describe, expect, it } from "vitest";
import { getAllAffiliatePartners, buildAffiliateDestinationUrl } from "@/lib/affiliate/registry";
import { getAllVendors, getVendorBySlug } from "@/lib/billing/catalog";
import {
  estimateVectorFootprint,
  evaluateBreakEvenComparison,
  evaluatePlanCost,
} from "@/lib/billing/engine";

describe("Catalog and Affiliate Schema Integrity", () => {
  it("validates all 14 core vendor pricing schemas", () => {
    const vendors = getAllVendors();
    expect(vendors.length).toBe(14);
    for (const vendor of vendors) {
      expect(vendor.plans.length).toBeGreaterThanOrEqual(1);
      expect(vendor.lastVerifiedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });

  it("cross-links every affiliate-enabled vendor to a valid /go/[slug] partner", () => {
    const vendors = getAllVendors();
    const partners = getAllAffiliatePartners();
    const partnerMap = new Map(partners.map((p) => [p.slug, p]));

    for (const requiredSlug of ["supabase", "railway", "cloudways", "digitalocean", "vultr"]) {
      const partner = partnerMap.get(requiredSlug);
      expect(partner).toBeDefined();
      const targetUrl = buildAffiliateDestinationUrl(partner!, "test_suite");
      expect(targetUrl).toContain("utm_source=stackbreakeven");
    }

    for (const vendor of vendors) {
      if (vendor.affiliate.hasAffiliate) {
        expect(vendor.affiliate.goSlug).toBeDefined();
        expect(partnerMap.has(vendor.affiliate.goSlug!)).toBe(true);
      }
    }
  });
});

describe("Deterministic Billing Engine", () => {
  it("calculates Vercel Pro egress spike vs Cloudflare Workers Paid zero egress", () => {
    const vercel = getVendorBySlug("vercel")!;
    const cloudflare = getVendorBySlug("cloudflare")!;

    // 3,000 GB egress: 1,000 GB included -> 2,000 GB * $0.15 = $300 gross usage
    // $20 base seat + ($300 - $20 team usage credit) = $300 total
    const vercelCost = evaluatePlanCost(vercel, "pro-ondemand", {
      seats: 1,
      egressGb: 3000,
    });
    expect(vercelCost.totalMonthlyUsd).toBe(300);

    // 3 seats adds 2 * $20 non-credit-eligible seat fees without multiplying the $20 team credit
    const vercelMultiSeat = evaluatePlanCost(vercel, "pro-ondemand", {
      seats: 3,
      egressGb: 3000,
    });
    expect(vercelMultiSeat.totalMonthlyUsd).toBe(340);

    // Cloudflare Workers Paid: $5 base + 0 egress
    const cfCost = evaluatePlanCost(cloudflare, "workers-paid", {
      egressGb: 3000,
      requestsMillions: 8,
      cpuMsMillions: 20,
    });
    expect(cfCost.totalMonthlyUsd).toBe(5);
  });

  it("applies Railway Pro $20 base subscription with $20 included usage credit", () => {
    const railway = getVendorBySlug("railway")!;

    const underCredit = evaluatePlanCost(railway, "pro", {
      vcpuCount: 0.25,
      ramGb: 0.5,
      activeHoursPerMonth: 730,
      egressGb: 10,
    });
    expect(underCredit.totalMonthlyUsd).toBe(20);

    const overCredit = evaluatePlanCost(railway, "pro", {
      vcpuCount: 2,
      ramGb: 4,
      activeHoursPerMonth: 730,
      volumeStorageGb: 20,
      egressGb: 500,
    });
    // $40.58 (2 vCPU) + $40.58 (4 GB RAM) + $3.15 (20 GB vol) + $25.00 (500 GB egress) = $109.31
    expect(overCredit.usageCreditAppliedUsd).toBe(20);
    expect(overCredit.totalMonthlyUsd).toBeCloseTo(109.31, 2);
  });

  it("detects exact Vercel vs Cloudflare egress crossover around ~1,033 GB", () => {
    const vercel = getVendorBySlug("vercel")!;
    const cloudflare = getVendorBySlug("cloudflare")!;

    const analysis = evaluateBreakEvenComparison({
      vendorA: vercel,
      planAId: "pro-ondemand",
      vendorB: cloudflare,
      planBId: "workers-paid",
      baseWorkload: { seats: 1, requestsMillions: 5, cpuMsMillions: 10 },
      sweep: { metric: "egressGb", min: 0, max: 2000, steps: 200 },
    });

    // At <= 1000 GB Vercel is $20 (min spend), Cloudflare is $5, so Cloudflare is already cheaper at 0.
    expect(analysis.points[0].costAUsd).toBe(20);
    expect(analysis.points[0].costBUsd).toBe(5);
    // Above 1000 GB + $20 credit (~1,133 GB), Vercel climbs steeply while Cloudflare remains $5.
    const pointAt2000 = analysis.points[analysis.points.length - 1];
    expect(pointAt2000.costAUsd).toBe(150);
    expect(pointAt2000.costBUsd).toBe(5);
  });

  it("models Auth0 B2C Essentials cliff vs Clerk Pro vs Supabase Pro Auth at 10k and 80k MAU", () => {
    const auth0 = getVendorBySlug("auth0")!;
    const clerk = getVendorBySlug("clerk")!;
    const supabase = getVendorBySlug("supabase")!;

    const auth0At10k = evaluatePlanCost(auth0, "b2c-essentials", { mau: 10000 });
    const clerkAt10k = evaluatePlanCost(clerk, "pro", { mau: 10000, enterpriseSsoConnections: 0 });
    const supaAt10k = evaluatePlanCost(supabase, "pro", { mau: 10000, ramGb: 1 });

    expect(auth0At10k.totalMonthlyUsd).toBe(700);
    expect(clerkAt10k.totalMonthlyUsd).toBe(25);
    expect(supaAt10k.totalMonthlyUsd).toBe(25); // Micro compute covered by $10 credit

    // At 80,000 users: Clerk = $25 + 30,000 * $0.02 = $625; Supabase = $25 (100k included)
    const clerkAt80k = evaluatePlanCost(clerk, "pro", { mau: 80000, enterpriseSsoConnections: 0 });
    const supaAt80k = evaluatePlanCost(supabase, "pro", { mau: 80000, ramGb: 1 });
    expect(clerkAt80k.totalMonthlyUsd).toBe(625);
    expect(supaAt80k.totalMonthlyUsd).toBe(25);
  });

  it("finds Neon Launch vs Supabase Pro compute-hours break-even crossover", () => {
    const neon = getVendorBySlug("neon")!;
    const supabase = getVendorBySlug("supabase")!;

    // 1 CU Neon Launch ($0.106/CU-hr) + 10 GB ($3.50) vs Supabase Pro Small (2 GB RAM: $25 + $5 net compute + $0.25 disk = $30.25)
    const analysis = evaluateBreakEvenComparison({
      vendorA: neon,
      planAId: "launch",
      vendorB: supabase,
      planBId: "pro",
      baseWorkload: {
        computeUnits: 1,
        databaseStorageGb: 10,
        ramGb: 2,
        vcpuCount: 1,
      },
      sweep: { metric: "activeHoursPerMonth", min: 0, max: 730, steps: 73 },
    });

    expect(analysis.crossovers.length).toBe(1);
    const crossover = analysis.crossovers[0];
    expect(crossover.direction).toBe("B_becomes_cheaper");
    // ($30.25 - $3.50) / $0.106 ≈ 252.36 active hours/month
    expect(crossover.xValue).toBeGreaterThan(245);
    expect(crossover.xValue).toBeLessThan(260);
  });

  it("enforces Pinecone $50 minimum spend floor and estimates vector RAM footprint", () => {
    const pinecone = getVendorBySlug("pinecone")!;
    const lowTraffic = evaluatePlanCost(pinecone, "standard", {
      vectorStorageGb: 5,
      vectorReadUnitsMillions: 0.5,
      vectorWriteUnitsMillions: 0.2,
    });
    expect(lowTraffic.minimumFloorApplied).toBe(true);
    expect(lowTraffic.totalMonthlyUsd).toBe(50);

    const footprint = estimateVectorFootprint({
      vectorCount: 1_000_000,
      dimensions: 1536,
    });
    // 1M * 1536 * 4 bytes ≈ 5.72 GiB raw
    expect(footprint.rawVectorsGb).toBeCloseTo(5.72, 1);
    expect(footprint.estimatedHnswRamGb).toBeGreaterThan(7);
  });

  it("handles Vultr 2 TB account pool bonus stacked with 1 TB node transfer", () => {
    const vultr = getVendorBySlug("vultr")!;
    const at2500Gb = evaluatePlanCost(vultr, "cloud-compute-regular", {
      egressGb: 2500,
      ramGb: 1,
      vcpuCount: 1,
    });
    expect(at2500Gb.totalMonthlyUsd).toBe(5);

    const at4000Gb = evaluatePlanCost(vultr, "cloud-compute-regular", {
      egressGb: 4000,
      ramGb: 1,
      vcpuCount: 1,
    });
    // 1000 + 2000 = 3000 GB free -> 1000 GB * $0.01 = $10 overage + $5 node = $15
    expect(at4000Gb.totalMonthlyUsd).toBe(15);
  });
});
