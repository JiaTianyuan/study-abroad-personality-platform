import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { postgresResultSessionRepository } from "../../../../server/result-sessions/postgres-repository";
import { GET } from "./route";

const id = "018f47a2-91ab-7abc-8def-1234567890ab";
const token = "A".repeat(43);

beforeEach(() => {
  vi.stubEnv("ROAMTYPE_VISITOR_BINDING_SECRET", "s".repeat(32));
  vi.spyOn(postgresResultSessionRepository, "findOwnedActive").mockResolvedValue({
    id, createdAt: new Date(), expiresAt: new Date(Date.now() + 60_000), ownerBindingHash: "a".repeat(64),
    assessmentMode: "quick", questionBankVersion: "quick-81-v1-rc.3", scoringVersion: "binary-scoring-81-v1",
    typeSystemVersion: "v3.0.0", assessmentEvidenceDigest: "b".repeat(64), typeCode: "NWGC",
    favoriteEightProfile: null,
    studyAbroadState: { stateTaxonomyVersion: "study-abroad-state-v1", stage: "in-abroad", primaryFocus: "academics-coursework", secondaryFocus: null, activityPhase: "active" },
    stateTaxonomyVersion: "study-abroad-state-v1", avatarPresentation: "masculine",
  });
});
afterEach(() => { vi.restoreAllMocks(); vi.unstubAllEnvs(); });

const context = (value = id) => ({ params: Promise.resolve({ resultSessionId: value }) });
const request = (withCookie = true) => new Request(`http://localhost/api/result-sessions/${id}`, {
  headers: withCookie ? { Cookie: `roamtype_visitor=${token}` } : {},
});

describe("GET /api/result-sessions/[id]", () => {
  it("returns only the public projection for an owned session", async () => {
    const response = await GET(request(), context());
    const payload = await response.json();
    expect(response.status).toBe(200);
    expect(payload).toMatchObject({ kind: "public", assessmentMode: "quick", resultGate: { identityLocked: true } });
    expect(payload.unlockOffers).toEqual([
      { id: "personality-reveal", amountFen: 299, currency: "CNY" },
    ]);
    expect(JSON.stringify(payload)).not.toMatch(/NWGC|typeCode|avatarPresentation|questionBankVersion/);
  });
  it("uses indistinguishable 404 responses for bad ids, missing bindings, and foreign sessions", async () => {
    expect((await GET(request(false), context())).status).toBe(404);
    expect((await GET(request(), context("not-a-uuid"))).status).toBe(404);
    vi.mocked(postgresResultSessionRepository.findOwnedActive).mockResolvedValue(null);
    expect((await GET(request(), context())).status).toBe(404);
  });
  it("fails closed without leaking database errors", async () => {
    vi.mocked(postgresResultSessionRepository.findOwnedActive).mockRejectedValue(new Error("secret db detail"));
    const response = await GET(request(), context());
    expect(response.status).toBe(404);
    expect(await response.text()).toBe("");
  });
});
