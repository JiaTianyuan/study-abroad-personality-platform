import { describe, expect, it } from "vitest";

import {
  FAVORITE_EIGHT_CANDIDATES,
  FAVORITE_EIGHT_CANDIDATES_BY_CATEGORY,
  FAVORITE_EIGHT_CATEGORY_DEFINITIONS,
} from "./favorite-eight-catalog";
import { FAVORITE_EIGHT_CATEGORIES } from "./favorite-eight-types";

const PUNCTUATION_ALLOWLIST = new Set([
  "punctuation-exclamation",
  "punctuation-question",
  "punctuation-ellipsis",
  "punctuation-period",
  "punctuation-comma",
  "punctuation-semicolon",
  "punctuation-tilde",
  "punctuation-slash",
  "punctuation-parentheses",
  "punctuation-dash",
  "punctuation-colon",
  "punctuation-plus",
]);

describe("Favorite Eight candidate catalog", () => {
  it("defines exactly eight fixed category slots", () => {
    expect(
      FAVORITE_EIGHT_CATEGORY_DEFINITIONS.map(({ category }) => category),
    ).toEqual(FAVORITE_EIGHT_CATEGORIES);
    expect(
      FAVORITE_EIGHT_CATEGORY_DEFINITIONS.map(({ position }) => position),
    ).toEqual([
      "topLeft",
      "topCenter",
      "topRight",
      "middleLeft",
      "middleRight",
      "bottomLeft",
      "bottomCenter",
      "bottomRight",
    ]);
  });

  it("keeps candidate and visual keys unique with complete bilingual specs", () => {
    const ids = FAVORITE_EIGHT_CANDIDATES.map(({ id }) => id);
    const visualKeys = FAVORITE_EIGHT_CANDIDATES.map(
      ({ visual }) => visual.visualKey,
    );
    expect(new Set(ids).size).toBe(ids.length);
    expect(new Set(visualKeys).size).toBe(visualKeys.length);
    for (const candidate of FAVORITE_EIGHT_CANDIDATES) {
      expect(candidate.labelZh.trim()).not.toBe("");
      expect(candidate.labelEn.trim()).not.toBe("");
      expect(candidate.explanationCueZh.trim()).not.toBe("");
      expect(candidate.explanationCueEn.trim()).not.toBe("");
      expect(candidate.visual.silhouette.trim()).not.toBe("");
    }
  });

  it("gives every category a non-trivial candidate pool", () => {
    for (const category of FAVORITE_EIGHT_CATEGORIES) {
      expect(
        FAVORITE_EIGHT_CANDIDATES_BY_CATEGORY[category].length,
      ).toBeGreaterThanOrEqual(8);
    }
  });

  it("uses valid wake-up times and only allowlisted punctuation", () => {
    for (const candidate of FAVORITE_EIGHT_CANDIDATES_BY_CATEGORY.wakeUpTime) {
      expect(candidate.labelZh).toMatch(/^(0[6-9]|10|11):(?:00|30)$/);
      expect(candidate.labelEn).toBe(candidate.labelZh);
    }
    expect(
      new Set(
        FAVORITE_EIGHT_CANDIDATES_BY_CATEGORY.punctuation.map(({ id }) => id),
      ),
    ).toEqual(PUNCTUATION_ALLOWLIST);
  });
});
