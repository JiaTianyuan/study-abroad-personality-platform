import type { NextConfig } from "next";

const nextConfig: NextConfig = {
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
