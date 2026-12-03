import type { NextConfig } from "next";
import bundleAnlyser from "@next/bundle-analyzer";

const withBundleAnaluser = bundleAnlyser({
  enabled: process.env.ANALYZE === "true",
});

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default withBundleAnaluser(nextConfig);
