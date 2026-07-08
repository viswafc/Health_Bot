import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Disable image optimization for local-only usage
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
