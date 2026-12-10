import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  poweredByHeader: false,
  async rewrites() {
    return [{ source: "/.well-known/:path*", destination: "/api/wk/:path*" }];
  },
};

export default nextConfig;
