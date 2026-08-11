import { afterEach, describe, expect, it, vi } from "vitest";

import nextConfig, {
  GLOBAL_SECURITY_HEADERS,
  PRODUCTION_SECURITY_HEADERS,
} from "./next.config";

async function configuredHeaders() {
  if (!nextConfig.headers) throw new Error("Next.js headers are not configured.");
  const routes = await nextConfig.headers();
  expect(routes).toHaveLength(1);
  expect(routes[0].source).toBe("/:path*");
  return routes[0].headers;
}

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("production hardening configuration", () => {
  it("disables the default Next.js disclosure header", () => {
    expect(nextConfig.poweredByHeader).toBe(false);
  });

  it("applies conservative global headers and HTTPS-only HSTS in production", async () => {
    vi.stubEnv("NODE_ENV", "production");
    const headers = await configuredHeaders();

    expect(headers).toEqual([
      ...GLOBAL_SECURITY_HEADERS,
      ...PRODUCTION_SECURITY_HEADERS,
    ]);
  });

  it("does not send HSTS from the local development server", async () => {
    vi.stubEnv("NODE_ENV", "development");
    const headers = await configuredHeaders();

    expect(headers).toEqual(GLOBAL_SECURITY_HEADERS);
    expect(headers).not.toContainEqual(
      expect.objectContaining({ key: "Strict-Transport-Security" }),
    );
  });
});
