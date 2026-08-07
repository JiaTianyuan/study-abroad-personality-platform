import { describe, expect, it } from "vitest";
import {
  createPersonalityTypeCode,
  DIMENSIONS,
  DIMENSION_ORDER,
  generateAllPersonalityTypeCodes,
  getStyleDefinitionsForCode,
  isPersonalityTypeCode,
  parsePersonalityTypeCode,
  STYLES,
  STYLE_IDS_BY_DIMENSION,
  TypeCodeError,
} from "./index";

describe("V3 personality type codes", () => {
  it("generates exactly 81 unique, four-character codes", () => {
    const codes = generateAllPersonalityTypeCodes();

    expect(codes).toHaveLength(81);
    expect(new Set(codes)).toHaveLength(81);
    expect(codes.every((code) => code.length === 4)).toBe(true);
  });

  it("uses only the style IDs allowed at each position", () => {
    for (const code of generateAllPersonalityTypeCodes()) {
      expect(STYLE_IDS_BY_DIMENSION.exploration).toContain(code[0]);
      expect(STYLE_IDS_BY_DIMENSION.taskPlanning).toContain(code[1]);
      expect(STYLE_IDS_BY_DIMENSION.socialConnection).toContain(code[2]);
      expect(STYLE_IDS_BY_DIMENSION.uncertaintyResponse).toContain(code[3]);
    }
  });

  it.each(["NWGC", "BXLR", "DZKU"])("accepts approved example %s", (code) => {
    expect(isPersonalityTypeCode(code)).toBe(true);
  });

  it.each(["NGCW", "WNGC", "NCGW", "NWCG"])(
    "rejects style IDs in the wrong order: %s",
    (code) => {
      expect(isPersonalityTypeCode(code)).toBe(false);
      expect(() => parsePersonalityTypeCode(code)).toThrow(TypeCodeError);
    },
  );

  it.each(["NWGQ", "1WGC", "nwgc", "NWG", "NWGCC", ""])(
    "rejects malformed code %j",
    (code) => {
      expect(isPersonalityTypeCode(code)).toBe(false);
      expect(() => parsePersonalityTypeCode(code)).toThrow(TypeCodeError);
    },
  );

  it("returns explicit error reasons for invalid input", () => {
    expect(() => parsePersonalityTypeCode("")).toThrowError(
      expect.objectContaining({ reason: "invalid-length", input: "" }),
    );
    expect(() => parsePersonalityTypeCode("NWGQ")).toThrowError(
      expect.objectContaining({
        reason: "invalid-character-order",
        input: "NWGQ",
      }),
    );
  });

  it("round-trips every generated code", () => {
    for (const code of generateAllPersonalityTypeCodes()) {
      const styles = parsePersonalityTypeCode(code);
      expect(createPersonalityTypeCode(...styles)).toBe(code);
      expect(getStyleDefinitionsForCode(code).map((style) => style.id)).toEqual(
        styles,
      );
    }
  });

  it("keeps the approved dimension order", () => {
    expect(DIMENSION_ORDER).toEqual([
      "exploration",
      "taskPlanning",
      "socialConnection",
      "uncertaintyResponse",
    ]);
    expect(DIMENSIONS.map((dimension) => dimension.position)).toEqual([
      1, 2, 3, 4,
    ]);
  });

  it("defines 12 globally unique styles, each in exactly one dimension", () => {
    const styleIds = STYLES.map((style) => style.id);
    const dimensionStyleIds = DIMENSIONS.flatMap((dimension) => [
      ...dimension.styleIds,
    ]);

    expect(styleIds).toHaveLength(12);
    expect(new Set(styleIds)).toHaveLength(12);
    expect(dimensionStyleIds).toHaveLength(12);
    expect(new Set(dimensionStyleIds)).toHaveLength(12);
    expect(new Set(dimensionStyleIds)).toEqual(new Set(styleIds));

    for (const style of STYLES) {
      const owningDimensions = DIMENSIONS.filter((dimension) =>
        dimension.styleIds.some((styleId) => styleId === style.id),
      );
      expect(owningDimensions).toHaveLength(1);
      expect(owningDimensions[0].id).toBe(style.dimensionId);
    }
  });

  it("provides non-empty bilingual names and definitions", () => {
    for (const dimension of DIMENSIONS) {
      expect(dimension.name.en.trim()).not.toBe("");
      expect(dimension.name.zhCN.trim()).not.toBe("");
    }

    for (const style of STYLES) {
      expect(style.name.en.trim()).not.toBe("");
      expect(style.name.zhCN.trim()).not.toBe("");
      expect(style.definition.en.trim()).not.toBe("");
      expect(style.definition.zhCN.trim()).not.toBe("");
    }
  });

  it("generates codes deterministically", () => {
    const firstRun = generateAllPersonalityTypeCodes();
    const secondRun = generateAllPersonalityTypeCodes();

    expect(secondRun).toEqual(firstRun);
    expect(firstRun[0]).toBe("NWGC");
    expect(firstRun.at(-1)).toBe("DZLU");
  });

  it.each(["AWGM", "CYHV", "DYLV"])(
    "rejects superseded 256-type code %s",
    (code) => {
      expect(isPersonalityTypeCode(code)).toBe(false);
      expect(() => parsePersonalityTypeCode(code)).toThrow(TypeCodeError);
    },
  );
});
