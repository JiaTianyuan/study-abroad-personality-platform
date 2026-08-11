import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { UnlockOfferId } from "../../domain/entitlements";
import type { ResultSessionRepository, StoredResultSession } from "../result-sessions/model";
import { hashVisitorToken } from "../result-sessions/visitor-binding";
import { failClosedResultEntitlementRepository } from "./entitlement-repository";
import { createRestrictedAssetGetHandler } from "./handler";
import type {
  ResultEntitlementRepository,
  RestrictedResultAssetKind,
} from "./types";

vi.mock("server-only", () => ({}), { virtual: true });

const resultSessionId = "018f47a2-91ab-7abc-8def-1234567890ab";
const visitorToken = "A".repeat(43);
const visitorSecret = "s".repeat(32);
const now = new Date("2026-08-11T08:00:00.000Z");

function storedSession(
  overrides: Partial<StoredResultSession> = {},
): StoredResultSession {
  return {
    id: resultSessionId,
    createdAt: new Date(now.getTime() - 60_000),
    expiresAt: new Date(now.getTime() + 60_000),
    ownerBindingHash: hashVisitorToken(visitorToken, visitorSecret),
    assessmentMode: "quick",
    questionBankVersion: "quick-81-v1-rc.3",
    scoringVersion: "binary-scoring-81-v1",
    typeSystemVersion: "v3.0.0",
    assessmentEvidenceDigest: "b".repeat(64),
    typeCode: "DZLU",
    studyAbroadState: {
      stateTaxonomyVersion: "study-abroad-state-v1",
      stage: "in-abroad",
      primaryFocus: "academics-coursework",
      secondaryFocus: null,
      activityPhase: "active",
    },
    stateTaxonomyVersion: "study-abroad-state-v1",
    avatarPresentation: "feminine",
    ...overrides,
  };
}

function resultSessionsFor(session: StoredResultSession): ResultSessionRepository {
  return {
    async create() {
      throw new Error("Not used by asset delivery tests.");
    },
    async findOwnedActive(id, ownerBindingHash, requestedAt) {
      return id === session.id &&
        ownerBindingHash === session.ownerBindingHash &&
        session.expiresAt > requestedAt
        ? session
        : null;
    },
  };
}

function entitlementsFor(
  offerIds: readonly UnlockOfferId[] | null,
): ResultEntitlementRepository {
  return { async findActiveOfferIds() { return offerIds; } };
}

function request(token: string | null = visitorToken): Request {
  return new Request(`http://localhost/api/result-sessions/${resultSessionId}/assets/portrait`, {
    headers: token ? { Cookie: `roamtype_visitor=${token}` } : undefined,
  });
}

function context(
  assetKind: string,
  id = resultSessionId,
): Readonly<{ params: Promise<{ resultSessionId: string; assetKind: string }> }> {
  return { params: Promise.resolve({ resultSessionId: id, assetKind }) };
}

function handler(
  session: StoredResultSession,
  offerIds: readonly UnlockOfferId[] | null,
) {
  const loadAsset = vi.fn(async (
    _code: StoredResultSession["typeCode"],
    _presentation: StoredResultSession["avatarPresentation"],
    kind: RestrictedResultAssetKind,
  ) => ({
    bytes: new Uint8Array([137, 80, 78, 71]),
    contentType: "image/png" as const,
    downloadName: kind === "portrait"
      ? "roamtype-portrait.png" as const
      : kind === "perler-preview"
        ? "roamtype-perler-preview.png" as const
        : "roamtype-perler-pattern.png" as const,
  }));
  return {
    get: createRestrictedAssetGetHandler({
      resultSessions: resultSessionsFor(session),
      entitlements: entitlementsFor(offerIds),
      loadAsset,
    }),
    loadAsset,
  };
}

beforeEach(() => {
  vi.stubEnv("ROAMTYPE_VISITOR_BINDING_SECRET", visitorSecret);
  vi.useFakeTimers();
  vi.setSystemTime(now);
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("restricted Result Session asset delivery", () => {
  it("delivers a portrait only to the correct owner with portrait entitlement", async () => {
    const { get, loadAsset } = handler(storedSession(), ["quick-base"]);
    const response = await get(request(), context("portrait"));

    expect(response.status).toBe(200);
    expect(response.headers.get("Content-Type")).toBe("image/png");
    expect(response.headers.get("Cache-Control")).toBe("private, no-store, max-age=0");
    expect(response.headers.get("Content-Disposition")).toBe('inline; filename="roamtype-portrait.png"');
    expect(loadAsset).toHaveBeenCalledWith("DZLU", "feminine", "portrait");
    expect([...new Uint8Array(await response.arrayBuffer())]).toEqual([137, 80, 78, 71]);
  });

  it("denies portrait bytes when the owner has no portrait entitlement", async () => {
    const { get, loadAsset } = handler(storedSession(), []);
    const response = await get(request(), context("portrait"));
    expect(response.status).toBe(404);
    expect(loadAsset).not.toHaveBeenCalled();
  });

  it("delivers Perler preview and pattern with the Quick add-on", async () => {
    const { get } = handler(storedSession(), ["quick-full", "quick-perler-addon"]);
    expect((await get(request(), context("perler-preview"))).status).toBe(200);
    expect((await get(request(), context("perler-pattern"))).status).toBe(200);
  });

  it("denies Perler delivery for Quick Full without the add-on", async () => {
    const { get } = handler(storedSession(), ["quick-full"]);
    expect((await get(request(), context("perler-preview"))).status).toBe(404);
    expect((await get(request(), context("perler-pattern"))).status).toBe(404);
  });

  it("permits the Advanced Full included Perler capability", async () => {
    const session = storedSession({ assessmentMode: "advanced" });
    const { get } = handler(session, ["advanced-full"]);
    expect((await get(request(), context("portrait"))).status).toBe(200);
    expect((await get(request(), context("perler-preview"))).status).toBe(200);
    expect((await get(request(), context("perler-pattern"))).status).toBe(200);
  });

  it("rejects missing owners, different owners, and mismatched-mode offers identically", async () => {
    const { get } = handler(storedSession(), ["quick-base"]);
    expect((await get(request(null), context("portrait"))).status).toBe(404);
    expect((await get(request("B".repeat(43)), context("portrait"))).status).toBe(404);

    const mismatched = handler(storedSession(), ["advanced-full"]);
    expect((await mismatched.get(request(), context("portrait"))).status).toBe(404);
  });

  it("rejects invalid and expired Result Sessions", async () => {
    const valid = handler(storedSession(), ["quick-base"]);
    expect((await valid.get(request(), context("portrait", "not-a-session"))).status).toBe(404);

    const expired = handler(
      storedSession({ expiresAt: new Date(now.getTime() - 1) }),
      ["quick-base"],
    );
    expect((await expired.get(request(), context("portrait"))).status).toBe(404);
  });

  it("rejects invalid asset kinds and traversal-shaped inputs", async () => {
    const { get, loadAsset } = handler(storedSession(), ["quick-base"]);
    for (const kind of ["avatar", "../portrait", "%2e%2e", "portrait/../../secret"]) {
      expect((await get(request(), context(kind))).status).toBe(404);
    }
    expect(loadAsset).not.toHaveBeenCalled();
  });

  it("keeps locked responses empty and free of paths, type codes, or asset metadata", async () => {
    const { get } = handler(storedSession(), null);
    const response = await get(request(), context("portrait"));
    const serialized = `${await response.text()} ${JSON.stringify(Object.fromEntries(response.headers))}`;
    expect(response.status).toBe(404);
    expect(serialized).not.toMatch(/DZLU|private-assets|portraits|perler|\.png/i);
  });

  it("keeps the production entitlement source explicitly fail closed", async () => {
    expect(
      await failClosedResultEntitlementRepository.findActiveOfferIds(resultSessionId),
    ).toBeNull();
  });
});
