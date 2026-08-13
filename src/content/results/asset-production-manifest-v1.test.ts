import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

import { AVATAR_PRESENTATIONS } from "../../domain/avatar-presentation";
import { generateAllPersonalityTypeCodes } from "../../domain/type-system";
import {
  ASSET_PRODUCTION_ENTRIES,
  ASSET_PRODUCTION_MANIFEST_VERSION,
  PERSONALITY_IDENTITY_CANDIDATES,
  ROAMTYPE_ASSET_PRODUCTION_MANIFEST,
  VISUAL_DNA_BY_CODE,
} from "./catalog-index";

const directory = dirname(fileURLToPath(import.meta.url));
const repositoryRoot = join(directory, "../../..");
const requiredPerlerFields = [
  "code",
  "presentation",
  "grid",
  "palette",
  "colorCounts",
  "totalBeads",
  "portraitVersion",
] as const;

describe("ROAMTYPE asset production manifest V1", () => {
  it("preserves the approved manifest with generated status and content asset paths", () => {
    const source = readFileSync(join(directory, "asset-production-manifest-v1.json"));
    expect(createHash("sha256").update(source).digest("hex")).toBe(
      "83209649c0d841cad3da7d9873df41bc264776e520a6a5730af1a38f7f08c7a9",
    );
  });

  it("declares the exact 81-type and 162-entry production totals", () => {
    expect(ASSET_PRODUCTION_MANIFEST_VERSION).toBe(
      "asset-production-manifest-v1",
    );
    expect(ROAMTYPE_ASSET_PRODUCTION_MANIFEST).toMatchObject({
      project: "ROAMTYPE",
      summary: {
        personality_types: 81,
        presentations_per_type: 2,
        portrait_assets: 162,
        perler_png_assets: 162,
        perler_json_assets: 162,
      },
    });
    expect(ASSET_PRODUCTION_ENTRIES).toHaveLength(162);
  });

  it("contains exactly two presentation entries for every canonical code", () => {
    const entriesByCode = Object.groupBy(
      ASSET_PRODUCTION_ENTRIES,
      ({ code }) => code,
    );
    expect(Object.keys(entriesByCode)).toEqual(generateAllPersonalityTypeCodes());
    for (const code of generateAllPersonalityTypeCodes()) {
      expect(entriesByCode[code]?.map(({ presentation }) => presentation)).toEqual(
        AVATAR_PRESENTATIONS,
      );
    }
  });

  it("matches all frozen bilingual identity names exactly", () => {
    const identities = Object.fromEntries(
      PERSONALITY_IDENTITY_CANDIDATES.map((identity) => [identity.code, identity]),
    );
    for (const entry of ASSET_PRODUCTION_ENTRIES) {
      expect({ zhCN: entry.name_zh, en: entry.name_en }).toEqual(
        identities[entry.code].name,
      );
    }
  });

  it("maps every entry to the exact existing Visual DNA code", () => {
    for (const entry of ASSET_PRODUCTION_ENTRIES) {
      expect(entry.visual_dna_ref).toBe(entry.code);
      expect(VISUAL_DNA_BY_CODE[entry.visual_dna_ref].code).toBe(entry.code);
    }
  });

  it("keeps all 162 portrait mappings deterministic and physically present", () => {
    const paths = new Set<string>();
    for (const entry of ASSET_PRODUCTION_ENTRIES) {
      const basename = `${entry.code.toLowerCase()}-${entry.presentation}`;
      expect(entry.portrait).toMatchObject({
        source_grid: "32x48",
        output_size: "512x768",
        format: "png",
        transparent_background: true,
        nearest_neighbor_scale: 16,
        filename: `${basename}.png`,
        planned_repo_path: `content-assets/results/v1/portraits/${basename}.png`,
        status: "generated-production-candidate-v1",
      });
      paths.add(entry.portrait.planned_repo_path);
    }
    expect(paths).toHaveLength(162);
  });

  it("keeps all 162 Perler PNG mappings deterministic and physically present", () => {
    const paths = new Set<string>();
    for (const entry of ASSET_PRODUCTION_ENTRIES) {
      const basename = `${entry.code.toLowerCase()}-${entry.presentation}-perler`;
      expect(entry.perler).toMatchObject({
        derived_from_portrait: true,
        grid: "32x48",
        pattern_png_filename: `${basename}.png`,
        planned_png_repo_path: `content-assets/results/v1/perler/${basename}.png`,
        status: "generated-production-candidate-v1",
      });
      paths.add(entry.perler.planned_png_repo_path);
    }
    expect(paths).toHaveLength(162);
  });

  it("keeps all 162 Perler JSON mappings deterministic and complete", () => {
    const paths = new Set<string>();
    for (const entry of ASSET_PRODUCTION_ENTRIES) {
      const basename = `${entry.code.toLowerCase()}-${entry.presentation}-perler`;
      expect(entry.perler.pattern_json_filename).toBe(`${basename}.json`);
      expect(entry.perler.planned_json_repo_path).toBe(
        `src/content/perler/v1/${basename}.json`,
      );
      expect(entry.perler.required_json_fields).toEqual(requiredPerlerFields);
      paths.add(entry.perler.planned_json_repo_path);
    }
    expect(paths).toHaveLength(162);
  });

  it("keeps all 486 mapped paths collision-free and physically present", () => {
    const paths = ASSET_PRODUCTION_ENTRIES.flatMap((entry) => [
      entry.portrait.planned_repo_path,
      entry.perler.planned_png_repo_path,
      entry.perler.planned_json_repo_path,
    ]);
    expect(new Set(paths)).toHaveLength(486);
    expect(paths.every((path) => existsSync(join(repositoryRoot, path)))).toBe(true);
    expect(ROAMTYPE_ASSET_PRODUCTION_MANIFEST.global_rules).toMatchObject({
      no_scenery: true,
      no_asset_fabrication: true,
      perler_source_of_truth: "approved portrait",
    });
  });

  it("keeps the complete manifest outside public and client boundaries", () => {
    const publicSources = [
      readFileSync(join(directory, "index.ts"), "utf8"),
      readFileSync(join(directory, "../../app/result/[resultSessionId]/persistent-result-experience.tsx"), "utf8"),
      readFileSync(join(directory, "../../server/result-sessions/service.ts"), "utf8"),
    ];
    for (const source of publicSources) {
      expect(source).not.toMatch(
        /asset-production-manifest-v1|ROAMTYPE_ASSET_PRODUCTION_MANIFEST|ASSET_PRODUCTION_ENTRIES/,
      );
    }
  });
});
