import type { NextConfig } from "next";

// Subdomain khusus Shopee: shopee.axelon.online menampilkan halaman /shopee.
const SHOPEE_HOST = "shopee.axelon.online";
const MAIN = "https://axelon.online";

const nextConfig: NextConfig = {
  output: "standalone",
  poweredByHeader: false,
  async redirects() {
    return [
      {
        // Semua halaman lain di subdomain Shopee diarahkan ke domain utama (login, dashboard, dll).
        source: "/:path((?!_next|favicon|robots\\.txt|api/health).+)",
        has: [{ type: "host", value: SHOPEE_HOST }],
        destination: `${MAIN}/:path`,
        permanent: false,
      },
    ];
  },
  async rewrites() {
    return {
      beforeFiles: [{ source: "/", has: [{ type: "host", value: SHOPEE_HOST }], destination: "/shopee" }],
      afterFiles: [{ source: "/.well-known/:path*", destination: "/api/wk/:path*" }],
      fallback: [],
    };
  },
};

export default nextConfig;
