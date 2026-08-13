import { describe, expect, it } from "vitest";

import {
  FAVORITE_EIGHT_CANDIDATES,
  FAVORITE_EIGHT_CATEGORY_DEFINITIONS,
} from "./favorite-eight-catalog";
import {
  FAVORITE_EIGHT_BACKGROUND,
  FAVORITE_EIGHT_ICON_SIZE,
  FAVORITE_EIGHT_PALETTE,
  FAVORITE_EIGHT_VISUAL_ASSETS,
  favoriteEightVisualAsset,
} from "./favorite-eight-visuals";

describe("Favorite Eight pixel visual registry", () => {
  it("maps every catalog value to exactly one correctly categorized visual", () => {
    expect(FAVORITE_EIGHT_VISUAL_ASSETS).toHaveLength(FAVORITE_EIGHT_CANDIDATES.length);
    expect(new Set(FAVORITE_EIGHT_VISUAL_ASSETS.map((asset) => asset.visualKey))).toHaveLength(FAVORITE_EIGHT_CANDIDATES.length);
    for (const candidate of FAVORITE_EIGHT_CANDIDATES) {
      const asset = favoriteEightVisualAsset(candidate.visual.visualKey);
      expect(asset).not.toBeNull();
      expect(asset?.category).toBe(candidate.category);
      expect(asset?.labelZh).toBe(candidate.labelZh);
      expect(asset?.labelEn).toBe(candidate.labelEn);
    }
  });

  it("locks the fixed category-to-position contract", () => {
    expect(Object.fromEntries(FAVORITE_EIGHT_CATEGORY_DEFINITIONS.map(({ category, position }) => [category, position]))).toEqual({
      fruit: "topLeft", drink: "topCenter", punctuation: "topRight", animal: "middleLeft",
      flower: "middleRight", wakeUpTime: "bottomLeft", weather: "bottomCenter", season: "bottomRight",
    });
  });

  it("uses complete crisp 20x20 MARD matrices with visible pixels", () => {
    for (const asset of FAVORITE_EIGHT_VISUAL_ASSETS) {
      expect(asset.matrix).toHaveLength(FAVORITE_EIGHT_ICON_SIZE);
      expect(asset.matrix.every((row) => row.length === FAVORITE_EIGHT_ICON_SIZE)).toBe(true);
      expect(asset.matrix.flat().every((code) => code in FAVORITE_EIGHT_PALETTE)).toBe(true);
      expect(asset.matrix.flat().filter((code) => code !== FAVORITE_EIGHT_BACKGROUND).length).toBeGreaterThan(3);
    }
  });
});
