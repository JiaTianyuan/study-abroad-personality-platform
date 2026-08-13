import { describe, expect, it } from "vitest";
import {
  FAVORITE_EIGHT_CATEGORIES,
  FAVORITE_EIGHT_POSITIONS,
  FAVORITE_EIGHT_SIGNAL_KEYS,
} from "./favorite-eight-types";
import { generateFavoriteEightProfile } from "./favorite-eight-generator";

const exampleObservations = [
  { sourceId: "q01", signal: "planningDiscipline", delta: 0.9 },
  { sourceId: "q02", signal: "structureNeed", delta: 0.6 },
  { sourceId: "q03", signal: "socialEnergy", delta: -0.3 },
  { sourceId: "q04", signal: "independence", delta: 0.8 },
  { sourceId: "q05", signal: "pacePreference", delta: 0.4 },
  { sourceId: "q06", signal: "imaginationStyle", delta: 0.5 },
] as const;

describe("Favorite Eight generator", () => {
  it("returns exactly eight canonical categories", () => {
    const profile = generateFavoriteEightProfile({
      mode: "quick",
      typeCode: "NWGC",
      stableSeed: "digest-example-001",
      signalObservations: [...exampleObservations],
      stateTags: [],
    });

    expect(profile.items).toHaveLength(8);
    expect(profile.items.map((item) => item.category)).toEqual(
      FAVORITE_EIGHT_CATEGORIES,
    );
    expect(profile.items.map((item) => item.position)).toEqual(
      FAVORITE_EIGHT_POSITIONS,
    );
    expect(new Set(profile.items.map((item) => item.category)).size).toBe(8);
  });

  it("is stable for identical input", () => {
    const input = {
      mode: "quick" as const,
      typeCode: "NWGC",
      stableSeed: "digest-example-001",
      signalObservations: [...exampleObservations],
      stateTags: ["planning"],
    };

    expect(generateFavoriteEightProfile(input)).toEqual(
      generateFavoriteEightProfile(input),
    );
  });

  it("does not require raw-answer persistence", () => {
    const profile = generateFavoriteEightProfile({
      mode: "advanced",
      typeCode: "DZLU",
      stableSeed: "digest-example-002",
      signalObservations: [...exampleObservations],
      stateTags: ["transition"],
    });

    expect(profile).not.toHaveProperty("answers");
    expect(profile).not.toHaveProperty("rawAnswers");
    expect(JSON.stringify(profile)).not.toContain("sourceId");
  });

  it("produces one-line bilingual explanations", () => {
    const profile = generateFavoriteEightProfile({
      mode: "quick",
      typeCode: "NWGC",
      stableSeed: "digest-example-003",
      signalObservations: [...exampleObservations],
    });

    for (const item of profile.items) {
      expect(item.explanationZh.length).toBeGreaterThan(8);
      expect(item.explanationEn.length).toBeGreaterThan(12);
      expect(item.explanationZh).not.toContain("\n");
      expect(item.explanationEn).not.toContain("\n");
      expect(item.explanationZh).not.toMatch(
        /系统|算法|答题证据|随机|偏高|偏低|维度|默认模式|抗压节奏|新鲜感偏好/,
      );
    }
  });

  it("writes eight category-specific observations without engine boilerplate", () => {
    const profile = generateFavoriteEightProfile({
      mode: "quick",
      typeCode: "DXKU",
      stableSeed: "copy-variety-check",
      signalObservations: [...exampleObservations],
    });
    const openings = profile.items.map(
      ({ explanationZh }) => explanationZh.split(/[，。；——]/, 1)[0],
    );
    expect(new Set(openings).size).toBeGreaterThanOrEqual(5);
    expect(
      profile.items.map(({ explanationZh }) => explanationZh).join("\n"),
    ).not.toMatch(
      /从答题证据看|系统看完|随机抽签|不是在说你只有这一面|默认模式/,
    );
  });

  it("changes selections when answer-derived signals materially change", () => {
    const observations = (delta: number) =>
      FAVORITE_EIGHT_SIGNAL_KEYS.map((signal, index) => ({
        sourceId: `reviewed-signal-${index}`,
        signal,
        delta,
      }));
    const shared = {
      mode: "quick" as const,
      typeCode: "NWGC",
      stableSeed: "same-result-session-seed",
    };
    const high = generateFavoriteEightProfile({
      ...shared,
      signalObservations: observations(1),
    });
    const low = generateFavoriteEightProfile({
      ...shared,
      signalObservations: observations(-1),
    });
    expect(high.items.map(({ candidateId }) => candidateId)).not.toEqual(
      low.items.map(({ candidateId }) => candidateId),
    );
  });

  it("uses final-type vibe and State only as bounded post-score context", () => {
    const shared = {
      mode: "quick" as const,
      stableSeed: "same-evidence-context-check",
      signalObservations: [] as const,
    };
    const navigated = generateFavoriteEightProfile({
      ...shared,
      typeCode: "NWGC",
      stateTags: ["pre-abroad", "preparing"],
    });
    const improvised = generateFavoriteEightProfile({
      ...shared,
      typeCode: "DZKR",
      stateTags: ["in-abroad", "active"],
    });
    expect(navigated.items.map(({ candidateId }) => candidateId)).not.toEqual(
      improvised.items.map(({ candidateId }) => candidateId),
    );
  });

  it("strips DEV reasons without exposing transient evidence", async () => {
    const { withoutFavoriteEightDebugReasons } =
      await import("./favorite-eight-generator");
    const profile = generateFavoriteEightProfile({
      mode: "quick",
      typeCode: "NWGC",
      stableSeed: "digest-example-004",
      signalObservations: [...exampleObservations],
    });
    const persisted = withoutFavoriteEightDebugReasons(profile);
    expect(persisted.items.every((item) => item.reason === undefined)).toBe(
      true,
    );
    expect(JSON.stringify(persisted)).not.toMatch(
      /sourceId|selectionScore|primarySignals/,
    );
  });
});
