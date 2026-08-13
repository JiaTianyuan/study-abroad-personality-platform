import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

import { generateAllPersonalityTypeCodes } from "../../domain/type-system";
import {
  CALIBRATION_BATCH_1_RESULTS,
  CALIBRATION_RESULT_REQUIRED_SECTION_KEYS,
  NWGC_GOLD_RESULT,
  PERSONALITY_IDENTITY_CANDIDATES,
} from "./catalog-index";

const EXPECTED_CODES = ["NWGR", "NXLU", "BWKC", "BZLU", "DWKR", "DZGC"];

function expectBilingualContent(value: unknown): void {
  if (Array.isArray(value)) {
    expect(value.length).toBeGreaterThan(0);
    value.forEach(expectBilingualContent);
    return;
  }
  if (typeof value !== "object" || value === null) return;
  const record = value as Record<string, unknown>;
  if ("zhCN" in record || "en" in record) {
    expect(typeof record.zhCN).toBe("string");
    expect(typeof record.en).toBe("string");
    expect((record.zhCN as string).trim()).not.toBe("");
    expect((record.en as string).trim()).not.toBe("");
    return;
  }
  Object.values(record).forEach(expectBilingualContent);
}

describe("Result Content Scale V1 calibration batch 1", () => {
  it("authors exactly the six approved calibration codes", () => {
    const codes = CALIBRATION_BATCH_1_RESULTS.map(({ code }) => code);
    expect(codes).toEqual(EXPECTED_CODES);
    expect(new Set(codes)).toHaveLength(6);
    expect(generateAllPersonalityTypeCodes().filter((code) => !codes.includes(code as never) && code !== "NWGC")).toHaveLength(74);
  });

  it("preserves frozen registry names and candidate versioning", () => {
    for (const result of CALIBRATION_BATCH_1_RESULTS) {
      const identity = PERSONALITY_IDENTITY_CANDIDATES.find(
        ({ code }) => code === result.code,
      );
      expect(result.identity.name).toEqual(identity?.name);
      expect(result.version).toBe(
        `${result.code.toLowerCase()}-result-content-v1-candidate.2`,
      );
      expect(result.identityStatus).toBe("editorial-candidate");
      expect(result.fullContentStatus).toBe("editorial-candidate");
    }
  });

  it("migrates NWGC to candidate.3 without renaming it", () => {
    expect(NWGC_GOLD_RESULT.version).toBe("nwgc-result-content-v1-candidate.3");
    expect(NWGC_GOLD_RESULT.identity.name).toEqual({
      zhCN: "人形留学项目经理",
      en: "The Groupchat General",
    });
    expect(Object.keys(NWGC_GOLD_RESULT.full)).toEqual(
      CALIBRATION_RESULT_REQUIRED_SECTION_KEYS,
    );
  });

  it("provides complete bilingual structures under the shorter canonical contract", () => {
    for (const result of CALIBRATION_BATCH_1_RESULTS) {
      expect(Object.keys(result.full)).toEqual(
        CALIBRATION_RESULT_REQUIRED_SECTION_KEYS,
      );
      expectBilingualContent(result.identity);
      expectBilingualContent(result.full);
      expect(result.identity.letterInterpretation).toHaveLength(4);
      expect(result.identity).not.toHaveProperty("shareableQuote");
      expect(result.full.inRealLife.scenes).toHaveLength(4);
      expect(result.full.superpowerWithFinePrint.tensions.length).toBeGreaterThanOrEqual(3);
      expect(result.full.dayInTheLife.moments.map(({ daypart }) => daypart)).toEqual([
        "morning", "daytime", "evening",
      ]);
      for (const removed of [
        "coldOpen", "innerOs", "secretDrains", "signatureSection",
        "whenThePlanBreaks", "whatOthersNotice", "plotTwist", "closing",
      ]) {
        expect(result.full).not.toHaveProperty(removed);
      }
    }
  });

  it("keeps State, visual, and perler work at the approved boundaries", () => {
    for (const result of CALIBRATION_BATCH_1_RESULTS) {
      expect(result.stateExtension).toMatchObject({
        status: "not-authored",
        attachmentPoint: "after-base-personality-result",
      });
      expect(result.visualBrief.status).toBe("brief-only");
      expect(result.visualBrief.props.length).toBeLessThanOrEqual(2);
      expect(result.perlerBrief.status).toBe("brief-only");
    }
  });

  it("does not expose calibration content through public or client surfaces", () => {
    const directory = dirname(fileURLToPath(import.meta.url));
    const publicBarrel = readFileSync(join(directory, "index.ts"), "utf8");
    const resultExperience = readFileSync(
      join(directory, "../../app/result/[resultSessionId]/persistent-result-experience.tsx"),
      "utf8",
    );
    const landing = readFileSync(join(directory, "../../app/page.tsx"), "utf8");
    for (const source of [publicBarrel, resultExperience, landing]) {
      expect(source).not.toMatch(
        /CALIBRATION_BATCH_1_RESULTS|calibration-batch-1|NWGR_RESULT|NXLU_RESULT|BWKC_RESULT|BZLU_RESULT|DWKR_RESULT|DZGC_RESULT/,
      );
    }
  });
});
