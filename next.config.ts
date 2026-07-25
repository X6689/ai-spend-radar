import type { NextConfig } from "next";

const isE2ETest = process.env.E2E_TEST === "true";
const isGitHubPages =
  process.env.GITHUB_ACTIONS === "true" && !isE2ETest;
const repositoryName = process.env.GITHUB_REPOSITORY?.split("/")[1] ?? "";
const basePath = isGitHubPages && repositoryName ? `/${repositoryName}` : "";

const nextConfig: NextConfig = {
  ...(isGitHubPages
    ? {
        output: "export",
        basePath,
        assetPrefix: basePath,
        trailingSlash: true,
        images: { unoptimized: true },
      }
    : {}),
};

export default nextConfig;
