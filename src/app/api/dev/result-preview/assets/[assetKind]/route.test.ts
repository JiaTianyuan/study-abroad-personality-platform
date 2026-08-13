import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { postgresResultSessionRepository } from "../../../../../../server/result-sessions/postgres-repository";
import { generateFavoriteEightProfile } from "../../../../../../content/favorite-eight";
import { GET } from "./route";

vi.mock("server-only", () => ({}));

const resultSessionId = "018f47a2-91ab-7abc-8def-1234567890ab";
const visitorToken = "A".repeat(43);
const request = new Request(
  `http://localhost/api/dev/result-preview/assets/portrait?resultSessionId=${resultSessionId}`,
  { headers: { Cookie: `roamtype_visitor=${visitorToken}` } },
);
const context = (assetKind: string) => ({ params: Promise.resolve({ assetKind }) });

const quickSession = {
  id: resultSessionId,
  createdAt: new Date(),
  expiresAt: new Date(Date.now() + 60_000),
  ownerBindingHash: "a".repeat(64),
  assessmentMode: "quick" as const,
  questionBankVersion: "quick-81-v1-rc.3",
  scoringVersion: "binary-scoring-81-v1",
  typeSystemVersion: "v3.0.0",
  assessmentEvidenceDigest: "b".repeat(64),
  favoriteEightProfile: generateFavoriteEightProfile({ mode: "quick", typeCode: "DZLU", stableSeed: "asset-route-test", signalObservations: [] }),
  typeCode: "DZLU" as const,
  studyAbroadState: {
    stateTaxonomyVersion: "study-abroad-state-v1" as const,
    stage: "in-abroad" as const,
    primaryFocus: "academics-coursework" as const,
    secondaryFocus: null,
    activityPhase: "active" as const,
  },
  stateTaxonomyVersion: "study-abroad-state-v1",
  avatarPresentation: "feminine" as const,
};

beforeEach(() => {
  vi.stubEnv("ROAMTYPE_VISITOR_BINDING_SECRET", "s".repeat(32));
  vi.spyOn(postgresResultSessionRepository, "findOwnedActive").mockResolvedValue(
    quickSession,
  );
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("development result-preview asset route", () => {
  it("is unavailable in production even when the flag is set", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("ROAMTYPE_DEV_RESULT_PREVIEW", "1");
    expect((await GET(request, context("portrait"))).status).toBe(404);
  });

  it("serves the owned session's real type and presentation only in explicit dev mode", async () => {
    vi.stubEnv("NODE_ENV", "development");
    vi.stubEnv("ROAMTYPE_DEV_RESULT_PREVIEW", "1");
    const response = await GET(request, context("portrait"));
    expect(response.status).toBe(200);
    expect(response.headers.get("Content-Type")).toBe("image/png");
  });

  it("resolves different types and presentations to different V3 portrait bytes", async () => {
    vi.stubEnv("NODE_ENV", "development");
    vi.stubEnv("ROAMTYPE_DEV_RESULT_PREVIEW", "1");

    const feminineDzlu = new Uint8Array(
      await (await GET(request, context("portrait"))).arrayBuffer(),
    );
    vi.mocked(postgresResultSessionRepository.findOwnedActive).mockResolvedValue({
      ...quickSession,
      avatarPresentation: "masculine",
    });
    const masculineDzlu = new Uint8Array(
      await (await GET(request, context("portrait"))).arrayBuffer(),
    );
    vi.mocked(postgresResultSessionRepository.findOwnedActive).mockResolvedValue({
      ...quickSession,
      typeCode: "NWGR",
      avatarPresentation: "masculine",
    });
    const masculineNwgr = new Uint8Array(
      await (await GET(request, context("portrait"))).arrayBuffer(),
    );

    expect(feminineDzlu).not.toEqual(masculineDzlu);
    expect(masculineDzlu).not.toEqual(masculineNwgr);
  });

  it("fails closed without a fallback when the V3 mapping is missing", async () => {
    vi.stubEnv("NODE_ENV", "development");
    vi.stubEnv("ROAMTYPE_DEV_RESULT_PREVIEW", "1");
    vi.mocked(postgresResultSessionRepository.findOwnedActive).mockResolvedValue({
      ...quickSession,
      typeCode: "INVALID" as typeof quickSession.typeCode,
    });
    const response = await GET(request, context("portrait"));
    expect(response.status).toBe(404);
    expect(await response.text()).toBe("");
  });

  it("rejects inactive Perler preview asset kinds", async () => {
    vi.stubEnv("NODE_ENV", "development");
    vi.stubEnv("ROAMTYPE_DEV_RESULT_PREVIEW", "1");
    expect((await GET(request, context("perler-preview"))).status).toBe(404);
    expect((await GET(request, context("perler-pattern"))).status).toBe(404);
  });

  it("returns the same 404 for a foreign-owned or invalid session", async () => {
    vi.stubEnv("NODE_ENV", "development");
    vi.stubEnv("ROAMTYPE_DEV_RESULT_PREVIEW", "1");
    vi.mocked(postgresResultSessionRepository.findOwnedActive).mockResolvedValue(null);
    expect((await GET(request, context("portrait"))).status).toBe(404);
  });
});
