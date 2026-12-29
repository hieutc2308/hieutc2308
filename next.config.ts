import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  ...(process.env.PLACES_E2E === "1" ? { devIndicators: false as const } : {}),
};

export default nextConfig;
