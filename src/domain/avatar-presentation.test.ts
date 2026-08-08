import { describe, expect, it } from "vitest";

import {
  AVATAR_PRESENTATIONS,
  TARGET_PERLER_PATTERN_COUNT,
  TARGET_PORTRAIT_COUNT,
  isAvatarPresentation,
} from "./avatar-presentation";

describe("Avatar Presentation V1", () => {
  it("allows exactly masculine and feminine with no neutral value", () => {
    expect(AVATAR_PRESENTATIONS).toEqual(["masculine", "feminine"]);
    expect(isAvatarPresentation("masculine")).toBe(true);
    expect(isAvatarPresentation("feminine")).toBe(true);
    expect(isAvatarPresentation("neutral")).toBe(false);
  });

  it("targets one portrait and perler pattern per presentation for all 81 types", () => {
    expect(TARGET_PORTRAIT_COUNT).toBe(162);
    expect(TARGET_PERLER_PATTERN_COUNT).toBe(162);
  });
});
