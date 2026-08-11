import { afterEach, describe, expect, it, vi } from "vitest";

import { GET } from "./route";

vi.mock("server-only", () => ({}), { virtual: true });

const request = new Request(
  "http://localhost/api/dev/content-review/assets/portrait/NWGC/masculine",
);
const context = (
  assetKind: string,
  code = "NWGC",
  presentation = "masculine",
) => ({ params: Promise.resolve({ assetKind, code, presentation }) });

afterEach(() => vi.unstubAllEnvs());

describe("development content-review asset route", () => {
  it("returns 404 before resolving review data in production", async () => {
    vi.stubEnv("NODE_ENV", "production");
    expect((await GET(request, context("portrait"))).status).toBe(404);
  });

  it("serves approved V3 bytes only in local development", async () => {
    vi.stubEnv("NODE_ENV", "development");
    const response = await GET(request, context("portrait"));
    expect(response.status).toBe(200);
    expect(response.headers.get("Content-Type")).toBe("image/png");
    expect(response.headers.get("Cache-Control")).toContain("no-store");
  });

  it("rejects invalid codes, presentations, kinds, and traversal-shaped input", async () => {
    vi.stubEnv("NODE_ENV", "development");
    expect((await GET(request, context("portrait", "INVALID"))).status).toBe(404);
    expect((await GET(request, context("portrait", "NWGC", "neutral"))).status).toBe(404);
    expect((await GET(request, context("../../portrait"))).status).toBe(404);
  });
});
