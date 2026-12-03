import { SITE_CONFIG } from "@/config";
import { IgnoreWarnings } from "@/utils/ignoreWarnings";
import type { NextConfig } from "next";
import { PHASE_DEVELOPMENT_SERVER } from "next/constants";

IgnoreWarnings();

const nextConfig = (phase: string): NextConfig => ({
  /* config options here */
  reactStrictMode: true,
  basePath: SITE_CONFIG.basePath,
  assetPrefix: SITE_CONFIG.basePath,
  distDir: `out/${SITE_CONFIG.basePath}`,
  staticPageGenerationTimeout: 180,
  output: phase === PHASE_DEVELOPMENT_SERVER ? undefined : 'export',
  experimental: {
    globalNotFound: true,
  },
});

export default nextConfig;
