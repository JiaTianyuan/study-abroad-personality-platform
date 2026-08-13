import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

import {
  generateAllPersonalityTypeCodes,
  isPersonalityTypeCode,
} from "../../domain/type-system";
import {
  PERSONALITY_IDENTITIES_VERSION,
  PERSONALITY_IDENTITY_CANDIDATES,
} from "./catalog-index";

describe("Personality identity naming V1 candidate", () => {
  it("covers every canonical 81-type code exactly once", () => {
    const codes = PERSONALITY_IDENTITY_CANDIDATES.map(({ code }) => code);
    expect(PERSONALITY_IDENTITIES_VERSION).toBe(
      "roamtype-personality-identities-v1-candidate.3",
    );
    expect(codes).toHaveLength(81);
    expect(codes).toEqual(generateAllPersonalityTypeCodes());
    expect(new Set(codes)).toHaveLength(81);
    expect(codes.every(isPersonalityTypeCode)).toBe(true);
  });

  it("uses unique, complete bilingual names and hooks", () => {
    const chineseNames = PERSONALITY_IDENTITY_CANDIDATES.map(({ name }) => name.zhCN);
    const englishNames = PERSONALITY_IDENTITY_CANDIDATES.map(({ name }) => name.en);
    expect(new Set(chineseNames)).toHaveLength(81);
    expect(new Set(englishNames)).toHaveLength(81);

    for (const identity of PERSONALITY_IDENTITY_CANDIDATES) {
      expect(identity.name.en.trim()).not.toBe("");
      expect(identity.name.zhCN.trim()).not.toBe("");
      expect(identity.hook.en.trim()).not.toBe("");
      expect(identity.hook.zhCN.trim()).not.toBe("");
      expect(identity.rationale.trim()).not.toBe("");
    }
  });

  it("anchors NWGC to the approved viral identity direction", () => {
    const nwgc = PERSONALITY_IDENTITY_CANDIDATES.find(({ code }) => code === "NWGC");
    expect(nwgc?.name).toEqual({
      en: "The Groupchat General",
      zhCN: "人形留学项目经理",
    });
  });

  it("contains no obsolete 256-type identities", () => {
    const codes = new Set(PERSONALITY_IDENTITY_CANDIDATES.map(({ code }) => code));
    expect(codes.has("AWGM" as never)).toBe(false);
    expect(codes.has("BZLV" as never)).toBe(false);
    expect([...codes].every((code) => code.length === 4)).toBe(true);
  });

  it("keeps the complete registry out of client-reachable result exports", () => {
    const directory = dirname(fileURLToPath(import.meta.url));
    const publicBarrel = readFileSync(join(directory, "index.ts"), "utf8");
    const resultExperience = readFileSync(
      join(directory, "../../app/result/[resultSessionId]/persistent-result-experience.tsx"),
      "utf8",
    );
    expect(publicBarrel).not.toMatch(/restricted|PERSONALITY_IDENTITY_CANDIDATES/);
    expect(resultExperience).not.toMatch(/restricted|PERSONALITY_IDENTITY_CANDIDATES/);
  });
});
