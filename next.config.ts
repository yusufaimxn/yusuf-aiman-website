import type { NextConfig } from "next";

// Files the blog share-image routes read from disk (components/blog/og.tsx), so they are deployed with them.
const ogFiles = ["./src/assets/og/*.ttf", "./public/logo.png"];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  outputFileTracingIncludes: {
    "/blog/[slug]/og.png": ogFiles,
    "/ms/blog/[slug]/og.png": ogFiles,
  },
};

export default nextConfig;
