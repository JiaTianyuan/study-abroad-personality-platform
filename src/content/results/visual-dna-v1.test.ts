import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

import {
  generateAllPersonalityTypeCodes,
  isPersonalityTypeCode,
} from "../../domain/type-system";
import {
  PERSONALITY_IDENTITY_CANDIDATES,
  ROAMTYPE_VISUAL_DNA,
  VISUAL_DNA_BY_CODE,
  VISUAL_DNA_VERSION,
} from "./catalog-index";

describe("ROAMTYPE Visual DNA V1", () => {
  it("imports exactly the canonical 81 unique personality records", () => {
    const codes = ROAMTYPE_VISUAL_DNA.records.map(({ code }) => code);
    expect(VISUAL_DNA_VERSION).toBe("visual-dna-v1");
    expect(ROAMTYPE_VISUAL_DNA.globalRules).toMatchObject({
      project: "ROAMTYPE",
      version: "visual-dna-v1",
      portrait_output: "512x768 transparent PNG",
      design_grid: "32x48",
      background: "transparent; no scenery",
    });
    expect(codes).toHaveLength(81);
    expect(new Set(codes)).toHaveLength(81);
    expect(codes).toEqual(generateAllPersonalityTypeCodes());
    expect(codes.every(isPersonalityTypeCode)).toBe(true);
    expect(Object.keys(VISUAL_DNA_BY_CODE)).toHaveLength(81);
  });

  it("preserves every frozen bilingual identity name exactly", () => {
    for (const identity of PERSONALITY_IDENTITY_CANDIDATES) {
      expect(VISUAL_DNA_BY_CODE[identity.code].name).toEqual(identity.name);
    }
  });

  it("marks NWGC frozen-gold and the other 80 records as production candidates", () => {
    expect(VISUAL_DNA_BY_CODE.NWGC).toMatchObject({
      name: { zhCN: "人形留学项目经理", en: "The Groupchat General" },
      status: "frozen-gold",
    });
    expect(
      ROAMTYPE_VISUAL_DNA.records.filter(
        ({ status }) => status === "frozen-gold",
      ).map(({ code }) => code),
    ).toEqual(["NWGC"]);
    expect(
      ROAMTYPE_VISUAL_DNA.records.filter(
        ({ status }) => status === "visual-production-candidate-v1",
      ),
    ).toHaveLength(80);
  });

  it("stores every required portrait and perler production field", () => {
    for (const record of ROAMTYPE_VISUAL_DNA.records) {
      for (const value of [
        record.visualHook.zhCN,
        record.visualHook.en,
        record.silhouette,
        record.pose,
        record.primaryProp,
        record.secondaryProp,
        record.outfitDna,
        record.paletteDna,
        record.variants.masculine,
        record.variants.feminine,
        record.microBehavior,
        record.perler.grid,
        record.perler.colors,
        record.perler.preserve,
        record.perler.avoid,
      ]) {
        expect(value.trim()).not.toBe("");
      }
      expect(record.perler.grid).toBe("32×48");
      expect(record.perler.colors).toBe("8–12 colors");
    }
  });

  it("contains specifications only, with no fabricated asset paths", () => {
    const serialized = JSON.stringify(ROAMTYPE_VISUAL_DNA);
    expect(serialized).not.toMatch(/\.png|\.webp|\.jpg|\/public\/|assetUrl|deliveryUrl/);
  });

  it("keeps the complete visual registry outside public and client boundaries", () => {
    const directory = dirname(fileURLToPath(import.meta.url));
    const publicBarrel = readFileSync(join(directory, "index.ts"), "utf8");
    const resultExperience = readFileSync(
      join(directory, "../../app/result/[resultSessionId]/persistent-result-experience.tsx"),
      "utf8",
    );
    const publicResultService = readFileSync(
      join(directory, "../../server/result-sessions/service.ts"),
      "utf8",
    );
    for (const source of [publicBarrel, resultExperience, publicResultService]) {
      expect(source).not.toMatch(/visual-dna-v1|ROAMTYPE_VISUAL_DNA|VISUAL_DNA_BY_CODE/);
    }
  });
});
