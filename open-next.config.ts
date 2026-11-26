import { defineCloudflareConfig } from "@opennextjs/cloudflare";
// import r2IncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/r2-incremental-cache";

export default defineCloudflareConfig({
  // Optional: enable R2 incremental cache after creating the R2 bucket in wrangler.jsonc
  // See https://opennext.js.org/cloudflare/caching
  // incrementalCache: r2IncrementalCache,
});
