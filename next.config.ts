import type { NextConfig } from "next";

// Static export: the whole site (EN + AR) is pre-rendered to ./out.
// Configuration state lives in the URL query string and is read client-side,
// so no server runtime is required.
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  reactStrictMode: true,
  poweredByHeader: false,
};

export default nextConfig;
