import type { NextConfig } from "next";

import { createMovedPageRedirects } from "./lib/moved-pages";

const nextConfig: NextConfig = {
  agentRules: false,
  // Pages rendered on request read the content files too.
  outputFileTracingIncludes: { "/**": ["./content/**/*.md"] },
  async rewrites() {
    return [
      { source: "/:path*.md", destination: "/markdown/:path*" },
      { source: "/:path+/llms.txt", destination: "/instructions/:path+" },
      { source: "/:path+/llm.txt", destination: "/instructions/:path+" },
    ];
  },
  async redirects() {
    return createMovedPageRedirects();
  },
};

export default nextConfig;
