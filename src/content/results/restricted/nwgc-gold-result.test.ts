import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

import { generateAllPersonalityTypeCodes } from "../../../domain/type-system";
import {
  GOLD_RESULT_REQUIRED_SECTION_KEYS,
  NWGC_GOLD_RESULT,
  NWGC_GOLD_RESULT_VERSION,
} from "./restricted-index";

type UnknownRecord = Record<string, unknown>;

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function expectLocalizedContentToBeComplete(value: unknown): void {
  if (Array.isArray(value)) {
    expect(value.length).toBeGreaterThan(0);
    value.forEach(expectLocalizedContentToBeComplete);
    return;
  }

  if (!isRecord(value)) {
    if (typeof value === "string") {
      expect(value.trim()).not.toBe("");
    }
    return;
  }

  if ("zhCN" in value || "en" in value) {
    expect(typeof value.zhCN).toBe("string");
    expect(typeof value.en).toBe("string");
    expect((value.zhCN as string).trim()).not.toBe("");
    expect((value.en as string).trim()).not.toBe("");
    return;
  }

  Object.values(value).forEach(expectLocalizedContentToBeComplete);
}

describe("NWGC gold result candidate", () => {
  it("is the only authored gold result and preserves the approved identity", () => {
    const authoredCodes = new Set<string>([NWGC_GOLD_RESULT.code]);

    expect(NWGC_GOLD_RESULT_VERSION).toBe(
      "nwgc-result-content-v1-candidate.3",
    );
    expect([...authoredCodes]).toEqual(["NWGC"]);
    expect(NWGC_GOLD_RESULT.identity.name).toEqual({
      zhCN: "人形留学项目经理",
      en: "The Groupchat General",
    });

    const unauthoredCodes = generateAllPersonalityTypeCodes().filter(
      (code) => !authoredCodes.has(code),
    );
    expect(unauthoredCodes).toHaveLength(80);
  });

  it("contains complete bilingual Identity and Full content", () => {
    expectLocalizedContentToBeComplete(NWGC_GOLD_RESULT.identity);
    expectLocalizedContentToBeComplete(NWGC_GOLD_RESULT.full);
    expect(NWGC_GOLD_RESULT.identity.letterInterpretation).toHaveLength(4);
  });

  it("contains every approved Full-result section with no empty collections", () => {
    expect(Object.keys(NWGC_GOLD_RESULT.full)).toEqual(
      GOLD_RESULT_REQUIRED_SECTION_KEYS,
    );
    expect(NWGC_GOLD_RESULT.full.inRealLife.scenes).toHaveLength(4);
    expect(
      NWGC_GOLD_RESULT.full.superpowerWithFinePrint.tensions.length,
    ).toBeGreaterThanOrEqual(3);
    expect(NWGC_GOLD_RESULT.full.dayInTheLife.moments.map(({ daypart }) => daypart)).toEqual(
      ["morning", "daytime", "evening"],
    );
    expect(NWGC_GOLD_RESULT.identity).not.toHaveProperty("shareableQuote");
    for (const removed of [
      "coldOpen", "innerOs", "secretDrains", "groupchatMode",
      "whenThePlanBreaks", "whatOthersNotice", "plotTwist", "closing",
    ]) {
      expect(NWGC_GOLD_RESULT.full).not.toHaveProperty(removed);
    }
  });

  it("documents the future State attachment and visual-production boundaries", () => {
    expect(NWGC_GOLD_RESULT.stateExtension).toMatchObject({
      status: "not-authored",
      attachmentPoint: "after-base-personality-result",
    });
    expect(NWGC_GOLD_RESULT.visualBrief.status).toBe("brief-only");
    expect(NWGC_GOLD_RESULT.visualBrief.props.length).toBeGreaterThanOrEqual(2);
    expect(NWGC_GOLD_RESULT.perlerBrief).toMatchObject({ status: "brief-only" });
  });

  it("keeps the candidate out of public exports and the Result Gate", () => {
    const directory = dirname(fileURLToPath(import.meta.url));
    const publicBarrel = readFileSync(join(directory, "../index.ts"), "utf8");
    const resultGate = readFileSync(
      join(directory, "../../../app/assessment/result-gate.tsx"),
      "utf8",
    );

    expect(publicBarrel).not.toMatch(/NWGC_GOLD_RESULT|gold-result|restricted/);
    expect(resultGate).not.toMatch(/NWGC_GOLD_RESULT|gold-result|restricted/);
  });
});
