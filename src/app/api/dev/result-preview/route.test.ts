import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { POST } from "./route";
import { postgresResultSessionRepository } from "../../../../server/result-sessions/postgres-repository";
import { loadPrivateV3Asset } from "../../../../server/restricted-assets/private-v3-store";
import { generateFavoriteEightProfile } from "../../../../content/favorite-eight";
import { renderFavoriteEightPortrait } from "../../../../server/favorite-eight-portrait-compositor";

vi.mock("server-only", () => ({}));
vi.mock("../../../../server/restricted-assets/private-v3-store", () => ({
  loadPrivateV3Asset: vi.fn(),
}));
vi.mock("../../../../server/favorite-eight-portrait-compositor", () => ({
  renderFavoriteEightPortrait: vi.fn(),
}));

const resultSessionId = "018f47a2-91ab-7abc-8def-1234567890ab";
const visitorToken = "A".repeat(43);

beforeEach(() => {
  vi.stubEnv("ROAMTYPE_VISITOR_BINDING_SECRET", "s".repeat(32));
  vi.mocked(loadPrivateV3Asset).mockResolvedValue({
    bytes: new Uint8Array([137, 80, 78, 71]),
    contentType: "image/png",
    downloadName: "roamtype-portrait.png",
  });
  vi.mocked(renderFavoriteEightPortrait).mockResolvedValue({
    bytes: new Uint8Array([137, 80, 78, 71]), contentType: "image/png", downloadName: "roamtype-portrait.png",
  });
  vi.spyOn(postgresResultSessionRepository, "findOwnedActive").mockResolvedValue({
    id: resultSessionId, createdAt: new Date(), expiresAt: new Date(Date.now() + 60_000),
    ownerBindingHash: "a".repeat(64), assessmentMode: "quick",
    questionBankVersion: "quick-81-v1-rc.3", scoringVersion: "binary-scoring-81-v1",
    typeSystemVersion: "v3.0.0", assessmentEvidenceDigest: "b".repeat(64), typeCode: "DZLU",
    favoriteEightProfile: generateFavoriteEightProfile({ mode: "quick", typeCode: "DZLU", stableSeed: "route-test", signalObservations: [] }),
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

  it("returns the owned session's real type, presentation, and content in explicit dev mode", async () => {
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
      code: "DZLU",
      contentVersion: "roamtype-full-result-batch-v1",
      portraitAsset: {
        src: `/api/dev/result-preview/assets/portrait?resultSessionId=${resultSessionId}`,
        width: 960,
        height: 960,
      },
      identity: { name: { zhCN: "默契型续航搭子", en: "The Long-Haul Bestie" } },
      statePersonalization: { status: "not-authored" },
      favoriteEight: { version: "favorite-eight-v1" },
    });
    expect(Object.keys(payload.full)).toEqual([
      "inRealLife",
      "superpowerWithFinePrint",
      "dayInTheLife",
    ]);
    expect(renderFavoriteEightPortrait).toHaveBeenCalledWith(
      "DZLU",
      "feminine",
      expect.objectContaining({ version: "favorite-eight-v1" }),
    );
    expect(JSON.stringify(payload)).not.toMatch(/private-assets|results\/v3|\.png/i);
  });

  it("returns no Perler status or asset in the development payload", async () => {
    vi.stubEnv("NODE_ENV", "development");
    vi.stubEnv("ROAMTYPE_DEV_RESULT_PREVIEW", "1");
    const response = await POST(previewRequest({ resultSessionId }));
    const payload = await response.json();

    expect(response.status).toBe(200);
    expect(payload.portraitAsset).toEqual({
      src: `/api/dev/result-preview/assets/portrait?resultSessionId=${resultSessionId}`,
      width: 960,
      height: 960,
    });
    expect(payload.perlerStatus).toBeUndefined();
    expect(JSON.stringify(payload)).not.toMatch(/perler|拼豆/i);
  });

  it("ignores arbitrary client personality input and trusts the owned Result Session", async () => {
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
      expect(payload.code).toBe("DZLU");
      expect(payload.perlerStatus).toBeUndefined();
    }
  });

  it("changes preview content when the owned session has a different real type", async () => {
    vi.stubEnv("NODE_ENV", "development");
    vi.stubEnv("ROAMTYPE_DEV_RESULT_PREVIEW", "1");
    const current = await postgresResultSessionRepository.findOwnedActive(
      resultSessionId,
      "a".repeat(64),
      new Date(),
    );
    vi.mocked(postgresResultSessionRepository.findOwnedActive).mockResolvedValue({
      ...current!,
      typeCode: "NWGR",
      avatarPresentation: "masculine",
    });

    const response = await POST(previewRequest({ resultSessionId }));
    const payload = await response.json();

    expect(response.status).toBe(200);
    expect(payload).toMatchObject({
      code: "NWGR",
      avatarPresentation: "masculine",
      identity: { name: { en: "The Backup Plan Dealer" } },
    });
    expect(renderFavoriteEightPortrait).toHaveBeenCalledWith(
      "NWGR",
      "masculine",
      expect.objectContaining({ version: "favorite-eight-v1" }),
    );
  });

  it("fails clearly when the real type/presentation has no V3 portrait mapping", async () => {
    vi.stubEnv("NODE_ENV", "development");
    vi.stubEnv("ROAMTYPE_DEV_RESULT_PREVIEW", "1");
    vi.mocked(renderFavoriteEightPortrait).mockResolvedValue(null);

    const response = await POST(previewRequest({ resultSessionId }));
    const payload = await response.json();

    expect(response.status).toBe(500);
    expect(payload).toEqual({
      error: {
        code: "DEV_PREVIEW_ASSET_MISSING",
        message: "No V3 development-preview portrait mapping exists for DZLU · feminine.",
      },
    });
    expect(JSON.stringify(payload)).not.toMatch(/private-assets|results\/v3|\.png/i);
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
