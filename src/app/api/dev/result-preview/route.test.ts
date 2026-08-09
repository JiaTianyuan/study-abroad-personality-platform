import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, describe, expect, it, vi } from "vitest";

import { POST } from "./route";

afterEach(() => vi.unstubAllEnvs());

function previewRequest(body: object): Request {
  return new Request("http://localhost/api/dev/result-preview", {
    method: "POST",
    body: JSON.stringify(body),
    headers: { "Content-Type": "application/json" },
  });
}

describe("development-only result preview route", () => {
  it("behaves like a missing feature in production", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("ROAMTYPE_DEV_RESULT_PREVIEW", "1");
    const response = await POST(
      previewRequest({ assessmentMode: "quick", avatarPresentation: "masculine" }),
    );
    expect(response.status).toBe(404);
  });

  it("behaves like a missing feature when the flag is absent", async () => {
    vi.stubEnv("NODE_ENV", "development");
    vi.stubEnv("ROAMTYPE_DEV_RESULT_PREVIEW", "");
    const response = await POST(
      previewRequest({ assessmentMode: "quick", avatarPresentation: "masculine" }),
    );
    expect(response.status).toBe(404);
  });

  it("returns an authorized, fixed NWGC Full payload in explicit dev mode", async () => {
    vi.stubEnv("NODE_ENV", "development");
    vi.stubEnv("ROAMTYPE_DEV_RESULT_PREVIEW", "1");
    const response = await POST(
      previewRequest({ assessmentMode: "quick", avatarPresentation: "feminine" }),
    );
    const payload = await response.json();

    expect(response.status).toBe(200);
    expect(response.headers.get("Cache-Control")).toBe("no-store");
    expect(payload).toMatchObject({
      kind: "full-result-experience",
      deliveryContext: { mode: "development-preview" },
      assessmentMode: "quick",
      avatarPresentation: "feminine",
      code: "NWGC",
      contentVersion: "nwgc-result-content-v1-candidate.3",
      identity: { name: { zhCN: "人形留学项目经理", en: "The Groupchat General" } },
      statePersonalization: { status: "not-authored" },
      perlerStatus: { status: "not-simulated" },
    });
    expect(Object.keys(payload.full)).toEqual([
      "inRealLife",
      "superpowerWithFinePrint",
      "dayInTheLife",
    ]);
  });

  it("ignores arbitrary personality input and remains fixed to NWGC", async () => {
    vi.stubEnv("NODE_ENV", "development");
    vi.stubEnv("ROAMTYPE_DEV_RESULT_PREVIEW", "1");
    for (const code of ["NWGR", "NXLU", "BWKC", "arbitrary"]) {
      const response = await POST(
        previewRequest({
          assessmentMode: "advanced",
          avatarPresentation: "masculine",
          code,
        }),
      );
      const payload = await response.json();
      expect(payload.code).toBe("NWGC");
      expect(payload.perlerStatus).toEqual({
        status: "included-asset-not-authored",
      });
    }
  });

  it("contains no payment, order, transaction, or entitlement mutation path", () => {
    const directory = dirname(fileURLToPath(import.meta.url));
    const source = readFileSync(join(directory, "route.ts"), "utf8");
    expect(source).not.toMatch(/paymentStatus|paymentVerified|orderStatus|transactionId/);
    expect(source).not.toMatch(/createOrder|writeEntitlement|grantEntitlement/);
    expect(source).not.toMatch(/query|searchParams|localStorage|sessionStorage|cookie/i);
  });
});
