import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

import { generateAllPersonalityTypeCodes } from "../../domain/type-system";
import {
  GOLD_RESULT_REQUIRED_SECTION_KEYS,
  NWGC_GOLD_RESULT,
  NWGC_GOLD_RESULT_VERSION,
} from "./catalog-index";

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

function collectEnglishCopy(value: unknown, copy: string[] = []): string[] {
  if (Array.isArray(value)) {
    value.forEach((item) => collectEnglishCopy(item, copy));
    return copy;
  }
  if (!isRecord(value)) return copy;
  if (typeof value.en === "string" && typeof value.zhCN === "string") {
    copy.push(value.en);
    return copy;
  }
  Object.values(value).forEach((item) => collectEnglishCopy(item, copy));
  return copy;
}

describe("NWGC gold result candidate", () => {
  it("is the only authored gold result and preserves the approved identity", () => {
    const authoredCodes = new Set<string>([NWGC_GOLD_RESULT.code]);

    expect(NWGC_GOLD_RESULT_VERSION).toBe("nwgc-result-content-v1-candidate.3");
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

  it("contains the human-approved Chinese production copy", () => {
    expect(NWGC_GOLD_RESULT.identity.viralTagline.zhCN).toBe(
      "你一进陌生环境，第一反应不是“我好紧张”，而是“先看哪条信息是真的”。",
    );
    expect(NWGC_GOLD_RESULT.identity.shortSummary.zhCN).toContain(
      "六个人拿着六张地图原地罚站",
    );
    expect(NWGC_GOLD_RESULT.identity.shortSummary.zhCN).toContain(
      "大家就很容易默认下次也找你",
    );
    expect(
      NWGC_GOLD_RESULT.identity.letterInterpretation.map(
        ({ contribution }) => contribution.zhCN,
      ),
    ).toEqual(
      expect.arrayContaining([
        expect.stringContaining("不是不慌，是你连慌都要先确认参照系。"),
        expect.stringContaining("所有人都以为会有人处理的小事。"),
        expect.stringContaining(
          "别人负责有想法，你负责让想法别烂在聊天记录里。",
        ),
        expect.stringContaining("“先这样吧”就是很多灾难的开场白。"),
      ]),
    );
  });

  it("keeps the polished candidate English copy byte-stable by value", () => {
    const englishCopy = collectEnglishCopy([
      NWGC_GOLD_RESULT.identity,
      NWGC_GOLD_RESULT.full,
    ]);
    expect(englishCopy).toHaveLength(41);
    expect(
      createHash("sha256").update(JSON.stringify(englishCopy)).digest("hex"),
    ).toBe("7a004dbefcdb865240cc50796c106c664845f5b8c06e83cd9505431921844624");
  });

  it("contains every approved Full-result section with no empty collections", () => {
    expect(Object.keys(NWGC_GOLD_RESULT.full)).toEqual(
      GOLD_RESULT_REQUIRED_SECTION_KEYS,
    );
    expect(NWGC_GOLD_RESULT.full.inRealLife.scenes).toHaveLength(4);
    expect(NWGC_GOLD_RESULT.full.superpowerWithFinePrint.tensions).toHaveLength(
      4,
    );
    expect(
      NWGC_GOLD_RESULT.full.dayInTheLife.moments.map(({ daypart }) => daypart),
    ).toEqual(["morning", "daytime", "evening"]);
    expect(NWGC_GOLD_RESULT.identity).not.toHaveProperty("shareableQuote");
    for (const removed of [
      "coldOpen",
      "innerOs",
      "secretDrains",
      "groupchatMode",
      "whenThePlanBreaks",
      "whatOthersNotice",
      "plotTwist",
      "closing",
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
    expect(NWGC_GOLD_RESULT.perlerBrief).toMatchObject({
      status: "brief-only",
    });
    expect(NWGC_GOLD_RESULT.visualBrief.silhouette).toContain(
      "人形留学项目经理｜The Groupchat General",
    );
    expect(NWGC_GOLD_RESULT.visualBrief.silhouette).toContain(
      "transparent background",
    );
    expect(NWGC_GOLD_RESULT.visualBrief.props.join("\n")).toContain(
      "Only ONE visually dominant readable prop",
    );
    expect(NWGC_GOLD_RESULT.perlerBrief.requirement).toContain(
      "人形留学项目经理｜拼豆版",
    );
    expect(NWGC_GOLD_RESULT.perlerBrief.requirement).toContain(
      "手机必须是最清楚、最强的人格识别物。",
    );
    expect(NWGC_GOLD_RESULT.perlerBrief.exclusions).toHaveLength(3);
  });

  it("keeps State and removed legacy modules out of the unlocked Full sections", () => {
    expect(NWGC_GOLD_RESULT.full).not.toHaveProperty("statePersonalization");
    expect(NWGC_GOLD_RESULT.full).not.toHaveProperty("statePlaceholder");
    expect(JSON.stringify(NWGC_GOLD_RESULT.full)).not.toMatch(
      /shareableQuote|coldOpen|innerOs|secretDrains|groupchatMode|whenThePlanBreaks|whatOthersNotice|plotTwist|closing/,
    );
  });

  it("keeps the candidate out of public exports and the client result boundary", () => {
    const directory = dirname(fileURLToPath(import.meta.url));
    const publicBarrel = readFileSync(join(directory, "index.ts"), "utf8");
    const resultExperience = readFileSync(
      join(directory, "../../app/result/[resultSessionId]/persistent-result-experience.tsx"),
      "utf8",
    );

    expect(publicBarrel).not.toMatch(/NWGC_GOLD_RESULT|gold-result|restricted/);
    expect(resultExperience).not.toMatch(/NWGC_GOLD_RESULT|gold-result|restricted/);
  });
});
