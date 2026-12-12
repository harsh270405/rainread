import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Lets the e2e test server run beside `npm run dev`.
  distDir: process.env.NEXT_DIST_DIR ?? ".next",
  cacheComponents: true,
  partialPrefetching: true,
  // Native / large server-only packages stay out of the bundle.
  serverExternalPackages: ["@libsql/client", "libsql", "unpdf"],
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
