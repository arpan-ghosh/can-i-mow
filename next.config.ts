import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    // The redesign previewed at /v2 before becoming the home page.
    return [{ source: "/v2", destination: "/", permanent: false }];
  },
  experimental: {
    turbopackPluginRuntimeStrategy: "workerThreads",
  },
};

export default nextConfig;
