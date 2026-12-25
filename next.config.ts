import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const nextConfig: NextConfig = {
  reactStrictMode: true,
  allowedDevOrigins: ["127.0.0.1"],
  // Cache Components belum kompatibel dengan static export yang dibutuhkan hosting gratis.
  cacheComponents: false,
  partialPrefetching: false,
  images: {
    unoptimized: true,
  },
};

export default withNextIntl(nextConfig);
