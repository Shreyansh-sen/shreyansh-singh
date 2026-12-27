import type { NextConfig } from "next";

/**
 * Static export for GitHub Pages.
 * BASE_PATH is set by the deploy workflow: "" for a <user>.github.io repo,
 * "/<repo-name>" for any other repo name.
 */
const basePath = process.env.BASE_PATH || "";

const nextConfig: NextConfig = {
  output: "export",
  basePath,
  images: { unoptimized: true },
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
};

export default nextConfig;
