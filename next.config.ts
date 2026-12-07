import type { NextConfig } from "next";

const isGitHubPages = process.env.GITHUB_PAGES === "true";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  output: isGitHubPages ? "export" : undefined,
  trailingSlash: isGitHubPages,
  allowedDevOrigins: ["192.168.0.7"],
  basePath: isGitHubPages ? "/AICompanion" : undefined,
  assetPrefix: isGitHubPages ? "/AICompanion/" : undefined,
};

export default nextConfig;
