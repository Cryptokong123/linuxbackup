/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "**.r2.cloudflarestorage.com" },
      { protocol: "https", hostname: "**.cloudflare.com" },
      { protocol: "https", hostname: "ayumilove.net" },
      { protocol: "https", hostname: "raid.guide" },
      { protocol: "https", hostname: "patpat1567.github.io" },
      { protocol: "https", hostname: "goctionni.github.io" },
      { protocol: "https", hostname: "raw.githubusercontent.com" },
      { protocol: "https", hostname: "hellhades.com" },
      { protocol: "https", hostname: "cdnb.artstation.com" },
      { protocol: "https", hostname: "company.plarium.com" },
    ],
  },
  experimental: {
    serverActions: { allowedOrigins: ["localhost:3000"] },
  },
};

module.exports = nextConfig;
