import {
  CalculatorScenarioSchema,
  CompareScenarioSchema,
  StackScenarioSchema,
  type CalculatorScenario,
  type CompareScenario,
  type StackScenario,
} from "@/lib/scenarios/schema";

const RAW_CALCULATORS: CalculatorScenario[] = [
  {
    slug: "egress-shock",
    title: "Cloud Egress & Bandwidth Shock Calculator",
    shortTitle: "Egress Bandwidth Shock",
    categoryTag: "Bandwidth & Edge Egress",
    summary:
      "Model monthly outbound data transfer bills across serverless CDNs, container PaaS, zero-egress edge workers, and pooled VPS nodes.",
    painPoint:
      "Fast Data Transfer overages ($0.15/GB on Vercel Pro on-demand) and unbundled PaaS transfer ($0.05–$0.09/GB) quietly overtake compute costs once media, PDFs, or AI payloads scale past 1 TB/mo.",
    isVectorMode: false,
    defaultVectorCount: 0,
    defaultVectorDimensions: 1536,
    defaultWorkload: {
      egressGb: 2500,
      seats: 1,
      requestsMillions: 12,
      cpuMsMillions: 25,
      ramGb: 1,
      vcpuCount: 1,
      activeHoursPerMonth: 730,
    },
    controls: [
      {
        key: "egressGb",
        label: "Monthly Outbound Egress",
        unit: "GB",
        min: 0,
        max: 10000,
        step: 100,
        helperText: "Outbound transfer served from origin/CDN to public clients.",
      },
      {
        key: "seats",
        label: "Deploying Team Seats",
        unit: "seats",
        min: 1,
        max: 10,
        step: 1,
        helperText: "Multiplies seat-based plans ($20/seat on Vercel Pro).",
      },
      {
        key: "requestsMillions",
        label: "Monthly Edge / API Requests",
        unit: "M req",
        min: 1,
        max: 100,
        step: 1,
      },
      {
        key: "ramGb",
        label: "Container / VPS Memory Footprint",
        unit: "GB RAM",
        min: 0.5,
        max: 8,
        step: 0.5,
      },
    ],
    sweep: {
      metric: "egressGb",
      label: "Monthly Outbound Egress",
      unit: "GB",
      min: 0,
      max: 6000,
      steps: 60,
    },
    primaryPair: [
      { vendorSlug: "vercel", planId: "pro-ondemand", labelOverride: "Vercel Pro (On-Demand)" },
      {
        vendorSlug: "cloudflare",
        planId: "workers-paid",
        labelOverride: "Cloudflare Workers Paid + R2",
      },
    ],
    compareCandidates: [
      { vendorSlug: "vercel", planId: "pro-ondemand" },
      { vendorSlug: "cloudflare", planId: "workers-paid" },
      { vendorSlug: "digitalocean", planId: "droplets-basic" },
      { vendorSlug: "vultr", planId: "cloud-compute-regular" },
      { vendorSlug: "railway", planId: "pro" },
    ],
    methodologyNote:
      "Evaluates Vercel Pro ($20/seat base with $20 team credit + 1,000 GB Fast Data Transfer, $0.15/GB overage), Cloudflare Workers Paid ($5 base, $0 egress), DO Basic Droplets ($0.01/GiB overage above tier transfer), Vultr Regular (1 TB + 2 TB account pool, $0.01/GB overage), and Railway Pro ($0.05/GB egress).",
    faqs: [
      {
        question: "Why does Vercel on-demand egress jump so fast after 1 TB?",
        answer:
          "Vercel Pro includes 1 TB of Fast Data Transfer on the base Flat Rate CDN tier. Under on-demand pricing, every additional GB bills at $0.15/GB ($150 per extra TB). Upgrading to Flat Rate CDN capacity tiers ($20/$100/$300 for 50 TB) can cap spikes if your request count remains within tier limits.",
      },
      {
        question: "Why do DigitalOcean and Vultr beat PaaS providers on heavy bandwidth?",
        answer:
          "Droplets and Cloud Compute nodes bundle 500 GiB–2,000 GiB per instance (plus Vultr's 2 TB free account pool) and bill overages at $0.01/GiB or $0.01/GB—roughly 15x cheaper per extra GB than $0.15/GB serverless egress.",
      },
    ],
  },
  {
    slug: "auth-mau-cliff",
    title: "Auth MAU & Enterprise SSO Cliff Calculator",
    shortTitle: "Auth MAU Cliff",
    categoryTag: "Identity & Auth Scaling",
    summary:
      "Simulate Monthly Active / Retained User growth and B2B SAML SSO connections to expose hidden per-user and feature-gate cliffs.",
    painPoint:
      "Generous free tiers (25k MAU on Auth0, 50k MRU on Clerk) mask steep step-function jumps once you trigger production MFA, log streaming, >50k users, or multiple B2B Enterprise SSO connections.",
    isVectorMode: false,
    defaultVectorCount: 0,
    defaultVectorDimensions: 1536,
    defaultWorkload: {
      mau: 65000,
      enterpriseSsoConnections: 3,
      ramGb: 1,
      vcpuCount: 1,
    },
    controls: [
      {
        key: "mau",
        label: "Monthly Active / Retained Users",
        unit: "users",
        min: 500,
        max: 150000,
        step: 2500,
        helperText: "Clerk measures MRUs; Auth0 & Supabase measure MAUs.",
      },
      {
        key: "enterpriseSsoConnections",
        label: "B2B Enterprise SAML/OIDC Connections",
        unit: "connections",
        min: 0,
        max: 25,
        step: 1,
        helperText: "Clerk charges $75/mo per extra SSO connection beyond 1; Auth0 gates at 3–5.",
      },
    ],
    sweep: {
      metric: "mau",
      label: "Monthly Active Users",
      unit: "MAU",
      min: 1000,
      max: 150000,
      steps: 60,
    },
    primaryPair: [
      { vendorSlug: "clerk", planId: "pro", labelOverride: "Clerk Pro" },
      { vendorSlug: "supabase", planId: "pro", labelOverride: "Supabase Pro (Auth + DB)" },
    ],
    compareCandidates: [
      { vendorSlug: "supabase", planId: "pro" },
      { vendorSlug: "clerk", planId: "pro" },
      { vendorSlug: "auth0", planId: "b2c-essentials" },
      { vendorSlug: "auth0", planId: "b2b-essentials" },
    ],
    methodologyNote:
      "Models Clerk Pro ($25 base, 50k MRUs included, $0.02/MRU overage, $75/extra SSO), Supabase Pro ($25 base + $10 credit covering Micro, 100k MAUs included, $0.00325/MAU overage), and Auth0 B2C/B2B Essentials step brackets (self-serve cap at 20k/10k MAU before enterprise quotes).",
    faqs: [
      {
        question: "What happens when an Auth0 app crosses 25,000 Free MAUs or needs paid MFA?",
        answer:
          "Auth0 Free covers 25,000 MAUs, but enabling Essentials/Pro features resets the baseline to 500 MAUs. At 10,000 MAUs, B2C Essentials lists at $700/mo and B2B Essentials at $2,100/mo.",
      },
      {
        question: "When does Clerk become significantly more expensive than Supabase Auth?",
        answer:
          "Above 50,000 MRUs ($0.02/MRU = $20 per 1,000 users vs Supabase's $0.00325/MAU = $3.25 per 1,000 users above 100k) or when onboarding multiple B2B tenants requiring $75/mo Enterprise SSO connections.",
      },
    ],
  },
  {
    slug: "serverless-sleep-vs-always-on",
    title: "Serverless Scale-to-Zero vs Always-On Compute Calculator",
    shortTitle: "Serverless vs Always-On",
    categoryTag: "Compute & Database Utilization",
    summary:
      "Find the exact monthly active-hour threshold where scale-to-zero CU-hour databases become pricier than fixed-instance Postgres.",
    painPoint:
      "Scale-to-zero feels free during early dev, but continuous traffic preventing 5-minute idle windows converts hourly compute into 730-hour bills that surpass fixed instances.",
    isVectorMode: false,
    defaultVectorCount: 0,
    defaultVectorDimensions: 1536,
    defaultWorkload: {
      activeHoursPerMonth: 280,
      computeUnits: 1,
      databaseStorageGb: 12,
      ramGb: 2,
      vcpuCount: 1,
      egressGb: 50,
    },
    controls: [
      {
        key: "activeHoursPerMonth",
        label: "Active Compute Hours / Month",
        unit: "hrs",
        min: 10,
        max: 730,
        step: 10,
        helperText: "730 hours = 24/7 continuous uptime (zero scale-to-zero sleep).",
      },
      {
        key: "computeUnits",
        label: "Serverless Compute Size (Neon CU)",
        unit: "CU",
        min: 0.25,
        max: 4,
        step: 0.25,
        helperText: "1 CU ≈ 1 vCPU / 4 GB RAM.",
      },
      {
        key: "databaseStorageGb",
        label: "Database Disk Storage",
        unit: "GB",
        min: 1,
        max: 200,
        step: 1,
      },
      {
        key: "ramGb",
        label: "Always-On RAM Requirement",
        unit: "GB RAM",
        min: 0.5,
        max: 8,
        step: 0.5,
      },
    ],
    sweep: {
      metric: "activeHoursPerMonth",
      label: "Active Compute Hours / Month",
      unit: "hrs",
      min: 0,
      max: 730,
      steps: 73,
    },
    primaryPair: [
      { vendorSlug: "neon", planId: "launch", labelOverride: "Neon Launch ($0.106/CU-hr)" },
      { vendorSlug: "supabase", planId: "pro", labelOverride: "Supabase Pro (Always-On)" },
    ],
    compareCandidates: [
      { vendorSlug: "neon", planId: "launch" },
      { vendorSlug: "neon", planId: "scale" },
      { vendorSlug: "supabase", planId: "pro" },
      { vendorSlug: "planetscale", planId: "postgres-single-node" },
      { vendorSlug: "railway", planId: "pro" },
    ],
    methodologyNote:
      "Compares Neon Launch ($0.106/CU-hr + $0.35/GB-mo storage) and Scale ($0.222/CU-hr) against Supabase Pro ($25 base + compute tier minus $10 credit + $0.125/GB disk over 8 GB), PlanetScale Single-Node, and Railway Pro per-second compute.",
    faqs: [
      {
        question: "At how many hours/month does Neon Launch cross Supabase Pro?",
        answer:
          "At 1 CU and 10 GB storage against a 2 GB RAM Supabase Small instance ($30.25/mo net), Neon Launch crosses over around ~252 active hours/month (~8.4 hours/day). Above that utilization, fixed-instance compute is cheaper.",
      },
      {
        question: "Does Neon Scale double the crossover speed?",
        answer:
          "Yes. Because Neon Scale bills at $0.222/CU-hr (more than double Launch's $0.106/CU-hr), a continuously active 1 CU Scale database reaches ~$162/mo in compute alone before storage.",
      },
    ],
  },
  {
    slug: "vector-storage-scale",
    title: "AI Vector Storage & pgvector RAM Cliff Calculator",
    shortTitle: "Vector DB & pgvector Scale",
    categoryTag: "AI Vector Infrastructure",
    summary:
      "Translate raw embedding counts and dimensions into actual disk GB and HNSW RAM footprints to compare Pinecone Serverless vs Supabase pgvector vs Neon.",
    painPoint:
      "pgvector appears cheap inside an existing Postgres plan until HNSW indexes outgrow Micro/Small RAM, forcing $60–$210+/mo dedicated compute upgrades—while Pinecone enforces a $50/mo floor and scales Read Units by namespace size.",
    isVectorMode: true,
    defaultVectorCount: 1_500_000,
    defaultVectorDimensions: 1536,
    defaultWorkload: {
      vectorReadUnitsMillions: 3,
      vectorWriteUnitsMillions: 1,
      activeHoursPerMonth: 730,
      computeUnits: 2,
    },
    controls: [
      {
        key: "vectorCount",
        label: "Stored Vector Embeddings",
        unit: "vectors",
        min: 100_000,
        max: 10_000_000,
        step: 100_000,
        helperText: "Converted to raw GB + 1.5x disk overhead + 1.25x HNSW working RAM.",
      },
      {
        key: "vectorDimensions",
        label: "Embedding Dimensions",
        unit: "dims",
        min: 384,
        max: 3072,
        step: 384,
        helperText: "1536 dims matches OpenAI text-embedding-3-small.",
      },
      {
        key: "vectorReadUnitsMillions",
        label: "Monthly Vector Read Units (Pinecone)",
        unit: "M RUs",
        min: 0.5,
        max: 40,
        step: 0.5,
      },
      {
        key: "vectorWriteUnitsMillions",
        label: "Monthly Vector Write Units (Pinecone)",
        unit: "M WUs",
        min: 0.1,
        max: 20,
        step: 0.5,
      },
    ],
    sweep: {
      metric: "vectorStorageGb",
      label: "Vector Index Storage Footprint",
      unit: "GB",
      min: 1,
      max: 100,
      steps: 50,
    },
    primaryPair: [
      { vendorSlug: "pinecone", planId: "standard", labelOverride: "Pinecone Standard" },
      { vendorSlug: "supabase", planId: "pro", labelOverride: "Supabase pgvector (Pro)" },
    ],
    compareCandidates: [
      { vendorSlug: "pinecone", planId: "standard" },
      { vendorSlug: "supabase", planId: "pro" },
      { vendorSlug: "neon", planId: "launch" },
      { vendorSlug: "qdrant", planId: "standard-estimate" },
    ],
    methodologyNote:
      "Estimates float32 embedding footprint (4 bytes/dim) with 1.5x index/WAL disk overhead and 1.25x HNSW working RAM, mapping RAM requirements directly onto Supabase compute SKUs (Micro 1 GB -> XL 16 GB) while comparing against Pinecone Standard ($50 floor + $0.33/GB + $16/M RUs + $4/M WUs).",
    faqs: [
      {
        question: "Why does pgvector suddenly jump in price around 1M–2M 1536-dim vectors?",
        answer:
          "1M float32 1536-dim vectors require ~5.7 GB raw (~7.15 GB HNSW RAM). That pushes Supabase Pro out of Micro/Small into Large (8 GB RAM, $110/mo compute) or XL (16 GB RAM, $210/mo) to prevent severe disk-thrashing.",
      },
      {
        question: "When does Pinecone Standard win over co-located pgvector?",
        answer:
          "When you store tens of gigabytes of cold or partitioned tenant namespaces queried at moderate QPS—because Pinecone charges $0.33/GB-mo without requiring dedicated 16–32 GB always-on database RAM.",
      },
    ],
  },
];

const RAW_COMPARISONS: CompareScenario[] = [
  {
    slug: "vercel-vs-cloudflare",
    title: "Vercel Pro vs Cloudflare Workers + R2: Egress Break-Even Analysis",
    shortTitle: "Vercel vs Cloudflare",
    categoryTag: "Edge Compute & Egress",
    summary:
      "Deterministic bandwidth and active CPU comparison between Vercel Pro ($0.15/GB on-demand egress) and Cloudflare Workers Paid ($0 egress).",
    verdictHeadline:
      "Every GB past Vercel's 1 TB base allowance costs $0.15/GB on-demand—making Cloudflare Workers + R2 10x–50x cheaper for bandwidth-heavy or multi-seat apps.",
    isVectorMode: false,
    defaultVectorCount: 0,
    defaultVectorDimensions: 1536,
    planA: { vendorSlug: "vercel", planId: "pro-ondemand", labelOverride: "Vercel Pro" },
    planB: { vendorSlug: "cloudflare", planId: "workers-paid", labelOverride: "Cloudflare Workers Paid" },
    defaultWorkload: {
      egressGb: 2500,
      seats: 2,
      requestsMillions: 15,
      cpuMsMillions: 40,
      fluidActiveCpuHours: 20,
      fluidProvisionedMemoryGbHours: 400,
      objectStorageGb: 50,
    },
    controls: [
      {
        key: "egressGb",
        label: "Monthly Outbound Egress",
        unit: "GB",
        min: 0,
        max: 8000,
        step: 100,
      },
      {
        key: "seats",
        label: "Deploying Developer Seats",
        unit: "seats",
        min: 1,
        max: 12,
        step: 1,
      },
      {
        key: "requestsMillions",
        label: "Monthly Worker Requests",
        unit: "M req",
        min: 1,
        max: 100,
        step: 1,
      },
      {
        key: "objectStorageGb",
        label: "Static / Media Object Storage (R2)",
        unit: "GB",
        min: 0,
        max: 1000,
        step: 25,
      },
    ],
    sweep: {
      metric: "egressGb",
      label: "Monthly Egress",
      unit: "GB",
      min: 0,
      max: 5000,
      steps: 50,
    },
    migrationChecklist: [
      "Serve user uploads, PDFs, and generated AI media directly via Cloudflare R2 custom domains ($0 egress) instead of proxying through Next.js API routes.",
      "Audit deploying team seats: Vercel bills $20/month per deploying seat while Cloudflare Workers Paid charges $0 per additional developer seat.",
      "Benchmark Fluid Compute vs Workers CPU milliseconds if workloads require heavy Node.js native binaries vs V8 isolates.",
    ],
    faqs: [
      {
        question: "Can I keep Next.js on Vercel and still avoid the $0.15/GB egress shock?",
        answer:
          "Yes. Hybrid setups offload downloadable assets, images, and RAG documents to Cloudflare R2 ($0 egress) and reserve Vercel Fast Data Transfer solely for SSR HTML and API JSON.",
      },
    ],
  },
  {
    slug: "clerk-vs-supabase-auth",
    title: "Clerk Pro vs Supabase Auth: MAU & B2B SSO Break-Even Analysis",
    shortTitle: "Clerk vs Supabase Auth",
    categoryTag: "Auth Pricing Cliffs",
    summary:
      "Compare Clerk's $0.02/MRU overage (above 50k) and $75/extra SSO fee against Supabase Pro's 100k included MAUs and $0.00325/MAU rate.",
    verdictHeadline:
      "Clerk includes 50k MRUs on a $25 base, but crossing 50k users or adding >2 Enterprise SAML connections creates a steep divergence against Supabase Pro.",
    isVectorMode: false,
    defaultVectorCount: 0,
    defaultVectorDimensions: 1536,
    planA: { vendorSlug: "clerk", planId: "pro", labelOverride: "Clerk Pro" },
    planB: { vendorSlug: "supabase", planId: "pro", labelOverride: "Supabase Pro" },
    defaultWorkload: {
      mau: 80000,
      enterpriseSsoConnections: 2,
      ramGb: 1,
      vcpuCount: 1,
      databaseStorageGb: 4,
      egressGb: 50,
    },
    controls: [
      {
        key: "mau",
        label: "Monthly Active / Retained Users",
        unit: "users",
        min: 1000,
        max: 160000,
        step: 2500,
      },
      {
        key: "enterpriseSsoConnections",
        label: "Enterprise SAML/OIDC Connections",
        unit: "connections",
        min: 0,
        max: 20,
        step: 1,
      },
    ],
    sweep: {
      metric: "mau",
      label: "Monthly Users",
      unit: "users",
      min: 0,
      max: 150000,
      steps: 60,
    },
    migrationChecklist: [
      "Verify whether B2B customers actually require individual SAML connections ($75/connection/mo on Clerk Pro) vs standard OAuth/magic links.",
      "Remember Clerk counts Monthly Retained Users (filtering day-1 signup bounces), whereas Supabase counts distinct token refreshes/sign-ins per billing cycle.",
      "Export JWT / password hashes cleanly if migrating from standalone Auth SaaS into Postgres-native Supabase Auth + RLS.",
    ],
    faqs: [
      {
        question: "At how many users does Clerk Pro cross Supabase Pro?",
        answer:
          "With 0–1 SSO connections, both sit at $25/mo up to 50,000 users. At 50,001 users Clerk starts climbing at $20 per 1,000 extra users while Supabase stays $25/mo all the way to 100,000 MAUs.",
      },
    ],
  },
  {
    slug: "auth0-vs-clerk",
    title: "Auth0 vs Clerk Pro: The 25k Free -> 500 MAU Feature Gate Cliff",
    shortTitle: "Auth0 vs Clerk",
    categoryTag: "Auth Pricing Cliffs",
    summary:
      "See what happens when a growing product outgrows Auth0's 25,000 Free tier and hits Auth0's 500-MAU paid bracket resets vs Clerk Pro's 50,000 MRU allowance.",
    verdictHeadline:
      "Auth0 Free beats Clerk on raw free-tier headline features until you need paid MFA or log streams—where Auth0 B2C Essentials jumps to $700/mo at 10k MAU vs Clerk's $25/mo.",
    isVectorMode: false,
    defaultVectorCount: 0,
    defaultVectorDimensions: 1536,
    planA: { vendorSlug: "auth0", planId: "b2c-essentials", labelOverride: "Auth0 B2C Essentials" },
    planB: { vendorSlug: "clerk", planId: "pro", labelOverride: "Clerk Pro" },
    defaultWorkload: {
      mau: 10000,
      enterpriseSsoConnections: 1,
    },
    controls: [
      {
        key: "mau",
        label: "Monthly Active / Retained Users",
        unit: "users",
        min: 500,
        max: 20000,
        step: 500,
      },
      {
        key: "enterpriseSsoConnections",
        label: "Enterprise SSO Connections",
        unit: "connections",
        min: 0,
        max: 10,
        step: 1,
      },
    ],
    sweep: {
      metric: "mau",
      label: "Monthly Users",
      unit: "users",
      min: 500,
      max: 20000,
      steps: 39,
    },
    migrationChecklist: [
      "Audit whether Pro MFA, Log Streaming, or custom RBAC forces you off Auth0's 25k Free plan into Essentials.",
      "Watch for Auth0's Three-Month Rule: exceeding MAU or feature limits for three consecutive months triggers automatic tenant upgrades.",
      "Compare B2B SAML pricing carefully: Auth0 B2B Essentials starts at $150/mo for 500 MAU (3 SSO included), whereas Clerk Pro charges $25 + $75/extra SSO.",
    ],
    faqs: [
      {
        question: "Why does Auth0 B2C Essentials only go up to 20,000 MAUs here?",
        answer:
          "Auth0 publishes self-serve B2C brackets up to 20,000 MAUs ($1,400/mo on Essentials, $3,200/mo on Professional). Beyond 20,000 MAUs, tenants move to custom enterprise contracts.",
      },
    ],
  },
  {
    slug: "neon-vs-supabase",
    title: "Neon Launch vs Supabase Pro: Scale-to-Zero vs Always-On Postgres",
    shortTitle: "Neon vs Supabase",
    categoryTag: "Serverless vs Fixed Postgres",
    summary:
      "Calculate the exact active-hour and database-size break-even point between Neon serverless Postgres and Supabase Pro.",
    verdictHeadline:
      "Neon dominates low-utilization and bursty apps (<250 active hrs/mo), while Supabase Pro pulls ahead for 24/7 traffic, larger disk storage ($0.125 vs $0.35/GB), and bundled Auth.",
    isVectorMode: false,
    defaultVectorCount: 0,
    defaultVectorDimensions: 1536,
    planA: { vendorSlug: "neon", planId: "launch", labelOverride: "Neon Launch" },
    planB: { vendorSlug: "supabase", planId: "pro", labelOverride: "Supabase Pro" },
    defaultWorkload: {
      activeHoursPerMonth: 250,
      computeUnits: 1,
      databaseStorageGb: 15,
      historyStorageGb: 2,
      ramGb: 2,
      vcpuCount: 1,
      egressGb: 50,
    },
    controls: [
      {
        key: "activeHoursPerMonth",
        label: "Active Compute Hours / Month",
        unit: "hrs",
        min: 10,
        max: 730,
        step: 10,
      },
      {
        key: "computeUnits",
        label: "Neon Compute Units (1 CU ≈ 4 GB RAM)",
        unit: "CU",
        min: 0.25,
        max: 4,
        step: 0.25,
      },
      {
        key: "databaseStorageGb",
        label: "Postgres Storage Size",
        unit: "GB",
        min: 1,
        max: 200,
        step: 2,
      },
      {
        key: "ramGb",
        label: "Supabase Target RAM Tier",
        unit: "GB RAM",
        min: 1,
        max: 8,
        step: 1,
      },
    ],
    sweep: {
      metric: "activeHoursPerMonth",
      label: "Active Compute Hours / Month",
      unit: "hrs",
      min: 0,
      max: 730,
      steps: 73,
    },
    migrationChecklist: [
      "Check connection pooling and cron frequency: background health checks every 4 minutes prevent Neon from hitting its 5-minute scale-to-zero threshold.",
      "Compare storage scaling: Neon bills $0.35/GB-mo (+ $0.20/GB-mo branch history), while Supabase Pro includes 8 GB and charges $0.125/GB-mo.",
      "Factor in Auth MAUs: if you also replace Clerk/Auth0 with Supabase Auth, Supabase saves an entire separate vendor bill.",
    ],
    faqs: [
      {
        question: "What keeps a serverless Postgres database awake 730 hours a month?",
        answer:
          "Frequent background workers, polling dashboards, WebSocket presence checks, or uptime monitors hitting the database faster than the 5-minute auto-suspend idle window.",
      },
    ],
  },
  {
    slug: "pinecone-vs-pgvector",
    title: "Pinecone Standard vs Supabase pgvector: Vector Scale & RAM Break-Even",
    shortTitle: "Pinecone vs pgvector",
    categoryTag: "AI Vector Infrastructure",
    summary:
      "Compare Pinecone's $50/mo minimum serverless model against co-located pgvector on Supabase Pro as vector counts and HNSW RAM needs scale.",
    verdictHeadline:
      "Under ~1M vectors, Supabase pgvector avoids Pinecone's $50/mo floor; beyond ~2M 1536-dim vectors, HNSW RAM cliffs push pgvector into $110–$210+ dedicated compute.",
    isVectorMode: true,
    defaultVectorCount: 1_000_000,
    defaultVectorDimensions: 1536,
    planA: { vendorSlug: "pinecone", planId: "standard", labelOverride: "Pinecone Standard" },
    planB: { vendorSlug: "supabase", planId: "pro", labelOverride: "Supabase Pro (pgvector)" },
    defaultWorkload: {
      vectorReadUnitsMillions: 2,
      vectorWriteUnitsMillions: 0.5,
      egressGb: 50,
    },
    controls: [
      {
        key: "vectorCount",
        label: "Total Vector Embeddings",
        unit: "vectors",
        min: 100_000,
        max: 8_000_000,
        step: 100_000,
      },
      {
        key: "vectorDimensions",
        label: "Vector Dimensions",
        unit: "dims",
        min: 384,
        max: 3072,
        step: 384,
      },
      {
        key: "vectorReadUnitsMillions",
        label: "Monthly Read Units (Pinecone)",
        unit: "M RUs",
        min: 0.5,
        max: 30,
        step: 0.5,
      },
    ],
    sweep: {
      metric: "vectorStorageGb",
      label: "Vector Storage Footprint",
      unit: "GB",
      min: 1,
      max: 80,
      steps: 40,
    },
    migrationChecklist: [
      "Enable scalar/halfvec (float16) or binary quantization in pgvector 0.7+ to cut HNSW RAM pressure by 2x–32x before migrating to a standalone vector DB.",
      "Partition Pinecone indexes into narrow tenant namespaces so each query only scans the relevant GB slice (1 RU per GB searched).",
      "Keep transactional relational joins (permissions, citations, metadata) in Postgres even if hot embeddings offload to Pinecone or Qdrant.",
    ],
    faqs: [
      {
        question: "Why does the break-even curve for Supabase pgvector look like stairs?",
        answer:
          "Because Supabase provisions discrete RAM compute tiers (Micro 1 GB $10, Small 2 GB $15, Medium 4 GB $60, Large 8 GB $110, XL 16 GB $210, 2XL 32 GB $410). Crossing each HNSW memory threshold steps up the monthly bill.",
      },
    ],
  },
  {
    slug: "railway-vs-digitalocean",
    title: "Railway Pro vs DigitalOcean Droplets: PaaS Convenience vs Fixed VPS",
    shortTitle: "Railway vs DigitalOcean",
    categoryTag: "Compute & Egress",
    summary:
      "Benchmark per-second container & egress billing on Railway Pro ($0.05/GB egress, ~$20/vCPU, ~$10/GB RAM) against fixed DigitalOcean Droplets ($0.01/GiB egress).",
    verdictHeadline:
      "Railway Pro shines for spiky or sleeping dev/staging workloads (<100 hrs/mo), whereas 24/7 containers with 2+ vCPU / 4 GB RAM or >500 GB egress cross over rapidly toward DigitalOcean or Vultr.",
    isVectorMode: false,
    defaultVectorCount: 0,
    defaultVectorDimensions: 1536,
    planA: { vendorSlug: "railway", planId: "pro", labelOverride: "Railway Pro" },
    planB: { vendorSlug: "digitalocean", planId: "droplets-basic", labelOverride: "DigitalOcean Droplet" },
    defaultWorkload: {
      activeHoursPerMonth: 730,
      vcpuCount: 1,
      ramGb: 2,
      volumeStorageGb: 20,
      databaseStorageGb: 20,
      egressGb: 500,
    },
    controls: [
      {
        key: "activeHoursPerMonth",
        label: "Active Container Hours / Month",
        unit: "hrs",
        min: 20,
        max: 730,
        step: 10,
      },
      {
        key: "ramGb",
        label: "Memory Provisioned (RAM)",
        unit: "GB",
        min: 0.5,
        max: 2,
        step: 0.5,
      },
      {
        key: "egressGb",
        label: "Outbound Network Egress",
        unit: "GB",
        min: 0,
        max: 4000,
        step: 100,
      },
    ],
    sweep: {
      metric: "activeHoursPerMonth",
      label: "Active Container Hours / Month",
      unit: "hrs",
      min: 0,
      max: 730,
      steps: 73,
    },
    migrationChecklist: [
      "Enable Railway App Sleeping for staging, preview environments, and internal workers so idle hours bill $0.",
      "Compare managed convenience: if you want PaaS simplicity without managing Linux updates, evaluate Cloudways Managed DO/Vultr ($11–$24/mo with 1–2 TB transfer).",
      "For raw 24/7 Docker workloads with heavy bandwidth, DO Basic Droplets ($12/mo for 2 GiB RAM + 2,000 GiB transfer) offer predictable flat spend.",
    ],
    faqs: [
      {
        question: "How much does a 1 vCPU / 2 GB RAM service cost 24/7 on Railway vs DigitalOcean?",
        answer:
          "At 730 hours/month with 500 GB egress, Railway Pro meters ~$20.29 (CPU) + ~$20.29 (RAM) + $25 (egress) = ~$65.58/mo, while a DigitalOcean Basic 2 GiB Droplet includes 2,000 GiB egress for $12/mo.",
      },
    ],
  },
];

const RAW_STACKS: StackScenario[] = [
  {
    slug: "ai-rag-saas-starter",
    title: "AI RAG SaaS Stack: Vercel + Clerk + Pinecone + Neon vs Cloudflare + Supabase",
    shortTitle: "AI RAG SaaS Stack",
    categoryTag: "Full-Stack AI Architecture",
    summary:
      "Compare the classic VC-backed AI SaaS stack against a consolidated zero-egress edge + Postgres/pgvector stack across users, egress, and vector growth.",
    architectureThesis:
      "Stacking four separate usage-metered SaaS vendors multiplies base floors and egress hops; consolidating onto Cloudflare + Supabase slashes initial TCO until high vector RAM triggers dedicated compute.",
    isVectorMode: true,
    defaultVectorCount: 500_000,
    defaultVectorDimensions: 1536,
    stackA: {
      id: "fragmented-saas",
      name: "Vercel + Clerk + Pinecone + Neon",
      tagline: "Best-of-breed specialized SaaS stack",
      layers: [
        {
          layerName: "Frontend & API",
          planRef: { vendorSlug: "vercel", planId: "pro-ondemand" },
        },
        {
          layerName: "Auth & Orgs",
          planRef: { vendorSlug: "clerk", planId: "pro" },
        },
        {
          layerName: "Vector Search",
          planRef: { vendorSlug: "pinecone", planId: "standard" },
        },
        {
          layerName: "Relational Postgres",
          planRef: { vendorSlug: "neon", planId: "launch" },
        },
      ],
    },
    stackB: {
      id: "consolidated-edge",
      name: "Cloudflare Workers/R2 + Supabase Pro",
      tagline: "Zero-egress edge + unified Postgres/Auth/pgvector",
      layers: [
        {
          layerName: "Edge Compute & Media R2",
          planRef: { vendorSlug: "cloudflare", planId: "workers-paid" },
        },
        {
          layerName: "Postgres + Auth + pgvector",
          planRef: { vendorSlug: "supabase", planId: "pro" },
        },
      ],
    },
    defaultWorkload: {
      mau: 35000,
      egressGb: 1500,
      seats: 2,
      activeHoursPerMonth: 450,
      computeUnits: 1,
      vectorReadUnitsMillions: 3,
      vectorWriteUnitsMillions: 1,
      requestsMillions: 12,
      cpuMsMillions: 25,
      objectStorageGb: 50,
    },
    controls: [
      {
        key: "egressGb",
        label: "Monthly Outbound Egress",
        unit: "GB",
        min: 100,
        max: 6000,
        step: 100,
      },
      {
        key: "mau",
        label: "Monthly Active / Retained Users",
        unit: "users",
        min: 1000,
        max: 140000,
        step: 2500,
      },
      {
        key: "vectorCount",
        label: "Stored Vector Embeddings",
        unit: "vectors",
        min: 100_000,
        max: 6_000_000,
        step: 100_000,
      },
      {
        key: "seats",
        label: "Deploying Team Seats",
        unit: "seats",
        min: 1,
        max: 8,
        step: 1,
      },
    ],
    sweep: {
      metric: "egressGb",
      label: "Monthly Outbound Egress",
      unit: "GB",
      min: 0,
      max: 4000,
      steps: 40,
    },
    tradeOffs: [
      "Stack A starts higher (~$95+/mo floor from Vercel seats + Clerk + Pinecone $50 min + Neon) and climbs steeply past 1 TB egress or 50k MRUs.",
      "Stack B stays flat near ~$30–$90/mo early on, but watch Supabase uncached egress ($0.09/GB > 250 GB) and HNSW RAM tier steps above 1M+ embeddings—offload raw documents to R2 ($0 egress).",
    ],
    faqs: [
      {
        question: "Can I deploy Next.js cleanly onto Cloudflare Workers instead of Vercel?",
        answer:
          "Yes, via the OpenNext Cloudflare adapter (@opennextjs/cloudflare), though Node-specific native dependencies or Edge constraints should be audited before migration.",
      },
    ],
  },
  {
    slug: "high-bandwidth-media-app",
    title: "Bandwidth-Heavy SaaS: Vercel + Supabase Egress vs Cloudflare R2 + DigitalOcean / Vultr",
    shortTitle: "High-Bandwidth Media Stack",
    categoryTag: "Bandwidth & Storage Offload",
    summary:
      "Model media, AI video/image generation, or large dataset downloads across PaaS egress vs zero-egress R2 + pooled VPS infrastructure.",
    architectureThesis:
      "Routing multi-terabyte downloads through serverless compute or database storage gateways triggers compounding egress fees ($0.09–$0.15/GB). Offloading blobs to R2 and compute to DigitalOcean/Vultr crushes marginal cost.",
    isVectorMode: false,
    defaultVectorCount: 0,
    defaultVectorDimensions: 1536,
    stackA: {
      id: "paas-egress-heavy",
      name: "Vercel Pro + Supabase Pro",
      tagline: "Default managed frontend + database storage",
      layers: [
        {
          layerName: "Frontend & Edge Proxy",
          planRef: { vendorSlug: "vercel", planId: "pro-ondemand" },
        },
        {
          layerName: "Database & File Storage",
          planRef: { vendorSlug: "supabase", planId: "pro" },
        },
      ],
    },
    stackB: {
      id: "r2-vps-offload",
      name: "Cloudflare R2/Workers + DigitalOcean Droplet",
      tagline: "Zero-egress object delivery + $0.01/GiB compute",
      layers: [
        {
          layerName: "Object Storage & Edge",
          planRef: { vendorSlug: "cloudflare", planId: "workers-paid" },
        },
        {
          layerName: "Backend Compute VPS",
          planRef: { vendorSlug: "digitalocean", planId: "droplets-basic" },
        },
      ],
    },
    defaultWorkload: {
      egressGb: 3000,
      objectStorageGb: 300,
      seats: 2,
      ramGb: 2,
      vcpuCount: 1,
      databaseStorageGb: 20,
      requestsMillions: 20,
      cpuMsMillions: 35,
    },
    controls: [
      {
        key: "egressGb",
        label: "Monthly Outbound Media Egress",
        unit: "GB",
        min: 100,
        max: 10000,
        step: 250,
      },
      {
        key: "objectStorageGb",
        label: "Stored Media / Object Files",
        unit: "GB",
        min: 10,
        max: 2000,
        step: 50,
      },
      {
        key: "seats",
        label: "Deploying Team Seats",
        unit: "seats",
        min: 1,
        max: 10,
        step: 1,
      },
    ],
    sweep: {
      metric: "egressGb",
      label: "Monthly Outbound Egress",
      unit: "GB",
      min: 0,
      max: 6000,
      steps: 60,
    },
    tradeOffs: [
      "At 5 TB/month egress, Stack A accumulates $600+ in Vercel + Supabase egress overages alone, whereas Cloudflare R2 + a DigitalOcean Basic 2 GiB Droplet (or Vultr HF + Cloudways) stays under $30/mo.",
      "Requires managing signed R2 URLs and VPS provisioning (or using Cloudways Managed DO/Vultr if your team prefers zero Linux maintenance).",
    ],
    faqs: [
      {
        question: "What if we want DigitalOcean/Vultr bandwidth economics without managing Ubuntu servers?",
        answer:
          "Managed PaaS wrappers like Cloudways layer automated backups, firewalls, and staging on top of DigitalOcean ($11–$24/mo for 1–2 TB) and Vultr HF ($16–$32/mo) while keeping overages at $0.01–$0.02/GB.",
      },
    ],
  },
  {
    slug: "multi-tenant-ai-workspace",
    title: "Multi-Tenant AI DB Stack: Turso DB-per-Tenant vs Supabase RLS + Railway",
    shortTitle: "Multi-Tenant AI DB",
    categoryTag: "AI Multi-Tenant Architecture",
    summary:
      "Evaluate physical database-per-tenant isolation on Turso (unlimited DBs included) against single-cluster Postgres RLS + Railway worker compute.",
    architectureThesis:
      "AI agent workspaces often require per-customer schema isolation and bursty reads; Turso eliminates per-database fees up to 100B reads on Scaler ($29/mo), whereas Postgres RLS consolidates billing until write-heavy analytics or high memory force dedicated nodes.",
    isVectorMode: false,
    defaultVectorCount: 0,
    defaultVectorDimensions: 1536,
    stackA: {
      id: "turso-edge-tenants",
      name: "Turso Scaler + Cloudflare Workers",
      tagline: "Physical DB-per-tenant + zero-egress edge API",
      layers: [
        {
          layerName: "Per-Tenant libSQL",
          planRef: { vendorSlug: "turso", planId: "scaler-monthly" },
        },
        {
          layerName: "Edge API & Agent Router",
          planRef: { vendorSlug: "cloudflare", planId: "workers-paid" },
        },
      ],
    },
    stackB: {
      id: "supabase-railway-rls",
      name: "Supabase Pro (RLS) + Railway Pro Workers",
      tagline: "Single Postgres RLS + always-on agent workers",
      layers: [
        {
          layerName: "Postgres RLS & Auth",
          planRef: { vendorSlug: "supabase", planId: "pro" },
        },
        {
          layerName: "Long-Running Agent Workers",
          planRef: { vendorSlug: "railway", planId: "pro" },
        },
      ],
    },
    defaultWorkload: {
      tenantCount: 500,
      databaseStorageGb: 20,
      rowsReadBillions: 15,
      rowsWrittenMillions: 80,
      activeHoursPerMonth: 730,
      vcpuCount: 1,
      ramGb: 2,
      egressGb: 150,
      requestsMillions: 10,
      cpuMsMillions: 25,
    },
    controls: [
      {
        key: "databaseStorageGb",
        label: "Aggregate Tenant Storage",
        unit: "GB",
        min: 1,
        max: 250,
        step: 5,
      },
      {
        key: "rowsReadBillions",
        label: "Monthly Rows Read (Turso)",
        unit: "B rows",
        min: 1,
        max: 250,
        step: 5,
      },
      {
        key: "rowsWrittenMillions",
        label: "Monthly Rows Written (Turso)",
        unit: "M rows",
        min: 5,
        max: 500,
        step: 10,
      },
      {
        key: "ramGb",
        label: "Postgres & Worker Memory (RAM)",
        unit: "GB",
        min: 1,
        max: 8,
        step: 1,
      },
    ],
    sweep: {
      metric: "rowsWrittenMillions",
      label: "Monthly Rows Written",
      unit: "M rows",
      min: 10,
      max: 400,
      steps: 39,
    },
    tradeOffs: [
      "Turso Scaler stays at $34/mo total with Cloudflare Workers up to 24 GB storage, 100B reads, and 100M writes—regardless of whether you have 50 or 5,000 tenant databases.",
      "Above 100M monthly row writes (e.g. high-frequency telemetry/vector chunk re-indexing), Turso adds $0.80/M writes and $0.50/GB storage, crossing over toward fixed Postgres + Railway.",
    ],
    faqs: [
      {
        question: "Why does Turso suit AI workspaces with strict customer data isolation?",
        answer:
          "Turso lets you spin up a dedicated SQLite/libSQL database per customer workspace with zero per-database fixed surcharge, making GDPR deletion and per-tenant backups trivial.",
      },
    ],
  },
];

let cachedCalculators: CalculatorScenario[] | null = null;
let cachedComparisons: CompareScenario[] | null = null;
let cachedStacks: StackScenario[] | null = null;

export function getAllCalculators(): CalculatorScenario[] {
  if (!cachedCalculators) {
    cachedCalculators = RAW_CALCULATORS.map((item) => CalculatorScenarioSchema.parse(item));
  }
  return cachedCalculators;
}

export function getCalculatorBySlug(slug: string): CalculatorScenario | undefined {
  return getAllCalculators().find((item) => item.slug === slug);
}

export function getAllComparisons(): CompareScenario[] {
  if (!cachedComparisons) {
    cachedComparisons = RAW_COMPARISONS.map((item) => CompareScenarioSchema.parse(item));
  }
  return cachedComparisons;
}

export function getComparisonBySlug(slug: string): CompareScenario | undefined {
  return getAllComparisons().find((item) => item.slug === slug);
}

export function getAllStacks(): StackScenario[] {
  if (!cachedStacks) {
    cachedStacks = RAW_STACKS.map((item) => StackScenarioSchema.parse(item));
  }
  return cachedStacks;
}

export function getStackBySlug(slug: string): StackScenario | undefined {
  return getAllStacks().find((item) => item.slug === slug);
}
