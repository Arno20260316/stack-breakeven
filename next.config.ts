import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* Disabled cacheComponents/partialPrefetching for @opennextjs/cloudflare runtime compatibility */
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;

import("@opennextjs/cloudflare").then((m) => m.initOpenNextCloudflareForDev());
