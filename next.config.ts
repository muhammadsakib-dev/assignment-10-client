import type { NextConfig } from "next";

const isProd = process.env.NODE_ENV === "production";

const TRUSTED_IMAGE_HOSTS = [
  "res.cloudinary.com",
  "lh3.googleusercontent.com",
  "*.googleusercontent.com",
  "api.dicebear.com",
  "i.ibb.co",
  "i.ibb.co.com",
  "images.unsplash.com",
  "plus.unsplash.com",
  "images.pexels.com",
  "cdn.pixabay.com",
  "avatars.githubusercontent.com",
  "raw.githubusercontent.com",
  "i.imgur.com",
  "cdn.dribbble.com",
  "picsum.photos",
  "fastly.picsum.photos",
  "placehold.co",
  "*.vercel-storage.com",
];

const extraAllowedHosts = (process.env.ALLOWED_IMAGE_HOSTS ?? "")
  .split(",")
  .map((host) => host.trim())
  .filter((host) => host.length > 0 && host !== "**" && host !== "*");

const remotePatterns: NonNullable<NextConfig["images"]>["remotePatterns"] = [
  ...Array.from(new Set([...TRUSTED_IMAGE_HOSTS, ...extraAllowedHosts])).map(
    (hostname) => ({
      protocol: "https" as const,
      hostname,
    }),
  ),
  ...(!isProd
    ? [
        { protocol: "http" as const, hostname: "localhost" },
        { protocol: "http" as const, hostname: "127.0.0.1" },
      ]
    : []),
];

const contentSecurityPolicy = [
  "default-src 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  "frame-ancestors 'none'",
  "form-action 'self' https://checkout.stripe.com https://sandbox.sslcommerz.com https://securepay.sslcommerz.com",
  `script-src 'self' 'unsafe-inline'${isProd ? "" : " 'unsafe-eval'"}`,
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: blob: https:${isProd ? "" : " http://localhost:* http://127.0.0.1:*"}`,
  "font-src 'self' data:",
  "connect-src 'self' https://api.cloudinary.com",
  ...(isProd ? ["upgrade-insecure-requests"] : []),
].join("; ");

const nextConfig: NextConfig = {
  poweredByHeader: false,
  reactCompiler: true,
  images: {
    unoptimized: true,
    remotePatterns,
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Content-Security-Policy", value: contentSecurityPolicy },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
          {
            key: "Cross-Origin-Opener-Policy",
            value: "same-origin-allow-popups",
          },
          { key: "X-DNS-Prefetch-Control", value: "off" },
          ...(isProd
            ? [
                {
                  key: "Strict-Transport-Security",
                  value: "max-age=31536000; includeSubDomains",
                },
              ]
            : []),
        ],
      },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
