import type { NextConfig } from "next";

export const GLOBAL_SECURITY_HEADERS = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  {
    key: "Permissions-Policy",
    value:
      "accelerometer=(), camera=(), geolocation=(), gyroscope=(), magnetometer=(), microphone=(), payment=(), usb=()",
  },
] as const;

export const PRODUCTION_SECURITY_HEADERS = [
  { key: "Strict-Transport-Security", value: "max-age=31536000" },
] as const;

const nextConfig: NextConfig = {
  agentRules: false,
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          ...GLOBAL_SECURITY_HEADERS,
          ...(process.env.NODE_ENV === "production"
            ? PRODUCTION_SECURITY_HEADERS
            : []),
        ],
      },
    ];
  },
  outputFileTracingIncludes: {
    "/api/result-sessions/*/assets/*": [
      "./private-assets/results/v3/**/*.png",
    ],
    "/api/dev/content-review/assets/**/*": [
      "./private-assets/results/v3/**/*.png",
    ],
    "/api/dev/result-preview/assets/*": [
      "./private-assets/results/v3/**/*.png",
    ],
  },
};

export default nextConfig;
