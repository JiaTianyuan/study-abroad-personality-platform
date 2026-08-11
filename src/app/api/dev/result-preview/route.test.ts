import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { POST } from "./route";
import { postgresResultSessionRepository } from "../../../../server/result-sessions/postgres-repository";

const resultSessionId = "018f47a2-91ab-7abc-8def-1234567890ab";
const visitorToken = "A".repeat(43);

beforeEach(() => {
  vi.stubEnv("ROAMTYPE_VISITOR_BINDING_SECRET", "s".repeat(32));
  vi.spyOn(postgresResultSessionRepository, "findOwnedActive").mockResolvedValue({
    id: resultSessionId, createdAt: new Date(), expiresAt: new Date(Date.now() + 60_000),
    ownerBindingHash: "a".repeat(64), assessmentMode: "quick",
    questionBankVersion: "quick-81-v1-rc.3", scoringVersion: "binary-scoring-81-v1",
    typeSystemVersion: "v3.0.0", assessmentEvidenceDigest: "b".repeat(64), typeCode: "DZLU",
    studyAbroadState: { stateTaxonomyVersion: "study-abroad-state-v1", stage: "in-abroad", primaryFocus: "academics-coursework", secondaryFocus: null, activityPhase: "active" },
    stateTaxonomyVersion: "study-abroad-state-v1", avatarPresentation: "feminine",
  });
});
afterEach(() => { vi.unstubAllEnvs(); vi.restoreAllMocks(); });

function previewRequest(body: object): Request {
  return new Request("http://localhost/api/dev/result-preview", {
    method: "POST",
    body: JSON.stringify(body),
    headers: { "Content-Type": "application/json", Cookie: `roamtype_visitor=${visitorToken}` },
  });
}

describe("development-only result preview route", () => {
  it("behaves like a missing feature in production", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("ROAMTYPE_DEV_RESULT_PREVIEW", "1");
    const response = await POST(
      previewRequest({ resultSessionId }),
    );
    expect(response.status).toBe(404);
  });

  it("behaves like a missing feature when the flag is absent", async () => {
    vi.stubEnv("NODE_ENV", "development");
    vi.stubEnv("ROAMTYPE_DEV_RESULT_PREVIEW", "");
    const response = await POST(
      previewRequest({ resultSessionId }),
    );
    expect(response.status).toBe(404);
  });

  it("returns an authorized, fixed NWGC Full payload in explicit dev mode", async () => {
    vi.stubEnv("NODE_ENV", "development");
    vi.stubEnv("ROAMTYPE_DEV_RESULT_PREVIEW", "1");
    const response = await POST(
      previewRequest({ resultSessionId }),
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
      portraitAsset: {
        src: `/api/dev/result-preview/assets/portrait?resultSessionId=${resultSessionId}`,
        width: 960,
        height: 960,
      },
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

  it("returns the mapped presentation-specific Perler asset for Advanced Full", async () => {
    vi.stubEnv("NODE_ENV", "development");
    vi.stubEnv("ROAMTYPE_DEV_RESULT_PREVIEW", "1");
    vi.mocked(postgresResultSessionRepository.findOwnedActive).mockResolvedValue({
      id: resultSessionId, createdAt: new Date(), expiresAt: new Date(Date.now() + 60_000),
      ownerBindingHash: "a".repeat(64), assessmentMode: "advanced",
      questionBankVersion: "advanced-81-v1-candidate.1", scoringVersion: "binary-scoring-81-v1",
      typeSystemVersion: "v3.0.0", assessmentEvidenceDigest: "b".repeat(64), typeCode: "DZLU",
      studyAbroadState: { stateTaxonomyVersion: "study-abroad-state-v1", stage: "in-abroad", primaryFocus: "academics-coursework", secondaryFocus: null, activityPhase: "active" },
      stateTaxonomyVersion: "study-abroad-state-v1", avatarPresentation: "masculine",
    });

    const response = await POST(previewRequest({ resultSessionId }));
    const payload = await response.json();

    expect(response.status).toBe(200);
    expect(payload.portraitAsset).toEqual({
      src: `/api/dev/result-preview/assets/portrait?resultSessionId=${resultSessionId}`,
      width: 960,
      height: 960,
    });
    expect(payload.perlerStatus).toEqual({
      status: "included-asset",
      asset: {
        src: `/api/dev/result-preview/assets/perler-preview?resultSessionId=${resultSessionId}`,
        width: 640,
        height: 640,
      },
    });
  });

  it("ignores arbitrary personality input and remains fixed to NWGC", async () => {
    vi.stubEnv("NODE_ENV", "development");
    vi.stubEnv("ROAMTYPE_DEV_RESULT_PREVIEW", "1");
    for (const code of ["NWGR", "NXLU", "BWKC", "arbitrary"]) {
      const response = await POST(
        previewRequest({
          resultSessionId,
          code,
        }),
      );
      const payload = await response.json();
      expect(payload.code).toBe("NWGC");
      expect(payload.perlerStatus).toEqual({ status: "not-simulated" });
    }
  });

  it("contains no payment, order, transaction, or entitlement mutation path", () => {
    const directory = dirname(fileURLToPath(import.meta.url));
    const source = readFileSync(join(directory, "route.ts"), "utf8");
    expect(source).not.toMatch(/paymentStatus|paymentVerified|orderStatus|transactionId/);
    expect(source).not.toMatch(/createOrder|writeEntitlement|grantEntitlement/);
    expect(source).not.toMatch(/query|searchParams|localStorage|sessionStorage/i);
    expect(source).toContain("findOwnedResultSession");
  });

  it("returns the same 404 for a missing, expired, or foreign-owned session", async () => {
    vi.stubEnv("NODE_ENV", "development");
    vi.stubEnv("ROAMTYPE_DEV_RESULT_PREVIEW", "1");
    vi.mocked(postgresResultSessionRepository.findOwnedActive).mockResolvedValue(null);
    expect((await POST(previewRequest({ resultSessionId }))).status).toBe(404);
  });
});
