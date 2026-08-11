import { createHash } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { describe, expect, it } from "vitest";

import {
  ASSET_PRODUCTION_V2_ENTRIES,
  ROAMTYPE_ASSET_PRODUCTION_MANIFEST_V2,
} from "./asset-production-manifest-v2";
import spec from "./square-portrait-spec-v2.json";

const directory = dirname(fileURLToPath(import.meta.url));
const repositoryRoot = join(directory, "../../../..");
const allowedCodes = new Set(Object.keys(spec.mardPaletteSubset));

function pngSize(path: string): Readonly<{ width: number; height: number }> {
  const png = readFileSync(join(repositoryRoot, path));
  expect(png.subarray(0, 8)).toEqual(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
  return { width: png.readUInt32BE(16), height: png.readUInt32BE(20) };
}

describe("square portrait and Perler assets V2", () => {
  it("maps all 81 codes and 162 presentation pairs to 486 v2 files", () => {
    expect(ROAMTYPE_ASSET_PRODUCTION_MANIFEST_V2.summary).toEqual({
      personality_types: 81,
      presentations_per_type: 2,
      portrait_assets: 162,
      perler_png_assets: 162,
      perler_json_assets: 162,
    });
    expect(ASSET_PRODUCTION_V2_ENTRIES).toHaveLength(162);
    expect(new Set(ASSET_PRODUCTION_V2_ENTRIES.map(({ code }) => code))).toHaveLength(81);
    expect(new Set(ASSET_PRODUCTION_V2_ENTRIES.map(({ code, presentation }) => `${code}:${presentation}`))).toHaveLength(162);

    const expected = ASSET_PRODUCTION_V2_ENTRIES.flatMap(({ portrait, perler }) => [
      portrait.repo_path,
      perler.png_repo_path,
      perler.json_repo_path,
    ]).sort();
    const actual = [
      ...readdirSync(join(repositoryRoot, "private-assets/results/v2/portraits")).map((name) => `private-assets/results/v2/portraits/${name}`),
      ...readdirSync(join(repositoryRoot, "private-assets/results/v2/perler")).map((name) => `private-assets/results/v2/perler/${name}`),
      ...readdirSync(join(repositoryRoot, "src/content/perler/v2")).map((name) => `src/content/perler/v2/${name}`),
    ].sort();
    expect(expected).toHaveLength(486);
    expect(actual).toEqual(expected);
  });

  it("keeps every portrait and Perler PNG square at 768x768", () => {
    for (const { portrait, perler } of ASSET_PRODUCTION_V2_ENTRIES) {
      expect(pngSize(portrait.repo_path)).toEqual({ width: 768, height: 768 });
      expect(pngSize(perler.png_repo_path)).toEqual({ width: 768, height: 768 });
      expect(portrait.background_mard_code).toBe("H13");
    }
  });

  it("validates every 48x48 matrix, MARD code, count, legend, and background contract", () => {
    const hashes = new Set<string>();
    const matrices: Array<{ presentation: string; cells: string[] }> = [];
    for (const entry of ASSET_PRODUCTION_V2_ENTRIES) {
      const pattern = JSON.parse(readFileSync(join(repositoryRoot, entry.perler.json_repo_path), "utf8")) as {
        code: string;
        presentation: string;
        width: number;
        height: number;
        backgroundMardCode: string;
        matrix: string[][];
        colorCounts: Record<string, number>;
        legend: Array<{ mardCode: string; hex: string; beadCount: number }>;
        portraitVersion: string;
      };
      expect(pattern).toMatchObject({
        code: entry.code,
        presentation: entry.presentation,
        width: 48,
        height: 48,
        backgroundMardCode: "H13",
        portraitVersion: "roamtype-square-portrait-v2",
      });
      expect(pattern.matrix).toHaveLength(48);
      expect(pattern.matrix.every((row) => row.length === 48)).toBe(true);
      const cells = pattern.matrix.flat();
      expect(cells).toHaveLength(2304);
      expect(cells.every((code) => allowedCodes.has(code))).toBe(true);
      expect(cells).toContain("H13");
      expect(Object.values(pattern.colorCounts).reduce((sum, count) => sum + count, 0)).toBe(2304);
      expect(pattern.legend).toEqual(Object.entries(pattern.colorCounts).map(([mardCode, beadCount]) => ({
        mardCode,
        hex: spec.mardPaletteSubset[mardCode as keyof typeof spec.mardPaletteSubset],
        beadCount,
      })));
      hashes.add(createHash("sha256").update(JSON.stringify(pattern.matrix)).digest("hex"));
      matrices.push({ presentation: pattern.presentation, cells });
    }
    expect(hashes).toHaveLength(162);
    let maximumSimilarity = 0;
    for (let left = 0; left < matrices.length; left += 1) for (let right = left + 1; right < matrices.length; right += 1) {
      if (matrices[left].presentation !== matrices[right].presentation) continue;
      let equal = 0;
      for (let index = 0; index < 2304; index += 1) {
        if (matrices[left].cells[index] === matrices[right].cells[index]) equal += 1;
      }
      maximumSimilarity = Math.max(maximumSimilarity, equal / 2304);
    }
    expect(maximumSimilarity).toBeLessThan(0.9);
  });

  it("derives every portrait and Perler PNG cell from the exact JSON matrix", async () => {
    for (const entry of ASSET_PRODUCTION_V2_ENTRIES) {
      const pattern = JSON.parse(readFileSync(join(repositoryRoot, entry.perler.json_repo_path), "utf8")) as {
        matrix: string[][];
      };
      for (const path of [entry.portrait.repo_path, entry.perler.png_repo_path]) {
        const { data, info } = await sharp(join(repositoryRoot, path)).removeAlpha().raw().toBuffer({ resolveWithObject: true });
        expect(info).toMatchObject({ width: 768, height: 768, channels: 3 });
        for (let y = 0; y < 48; y += 1) for (let x = 0; x < 48; x += 1) {
          const offset = (((y * 16 + 8) * info.width) + x * 16 + 8) * info.channels;
          const expected = spec.mardPaletteSubset[pattern.matrix[y][x] as keyof typeof spec.mardPaletteSubset]
            .slice(1).match(/../g)?.map((hex) => Number.parseInt(hex, 16));
          expect([...data.subarray(offset, offset + 3)]).toEqual(expected);
        }
      }
    }
  }, 30_000);

  it("has 81 unique ordered eight-element concepts and diverse head contracts", () => {
    expect(spec.types).toHaveLength(81);
    expect(spec.types.every(({ elements }) => elements.length === 8)).toBe(true);
    expect(new Set(spec.types.map(({ elements }) => elements.join("|")))).toHaveLength(81);
    for (const presentation of ["masculine", "feminine"] as const) {
      expect(new Set(spec.types.map(({ head }) => JSON.stringify({
        skin: head.skinMard,
        expression: head.expression,
        eyeStyle: head.eyeStyle,
        angle: head.headAngle,
        ...head[presentation],
      })))).toHaveLength(81);
    }
    expect(new Set(spec.types.map(({ head }) => head.expression))).toHaveLength(9);
    expect(new Set(spec.types.map(({ head }) => head.eyeStyle))).toHaveLength(9);
    expect(new Set(spec.types.flatMap(({ head }) => [head.masculine.hairStyle, head.feminine.hairStyle]))).toHaveLength(24);
  });

  it("renders 81 distinct center heads per presentation and keeps every head dominant", () => {
    const slots = spec.renderContract.surroundingSlots.map(({ box }) => box);
    for (const presentation of ["masculine", "feminine"] as const) {
      const entries = ASSET_PRODUCTION_V2_ENTRIES.filter((entry) => entry.presentation === presentation);
      const centerHashes = new Set<string>();
      for (const entry of entries) {
        const { matrix } = JSON.parse(readFileSync(join(repositoryRoot, entry.perler.json_repo_path), "utf8")) as { matrix: string[][] };
        const center = matrix.slice(11, 37).map((row) => row.slice(11, 37));
        centerHashes.add(createHash("sha256").update(JSON.stringify(center)).digest("hex"));
        const occupied = ([x0, y0, x1, y1]: number[]) => {
          let count = 0;
          for (let y = y0; y < y1; y += 1) for (let x = x0; x < x1; x += 1) {
            if (matrix[y][x] !== "H13") count += 1;
          }
          return count;
        };
        const headPixels = occupied(spec.renderContract.center.targetBox);
        expect(headPixels).toBeGreaterThan(Math.max(...slots.map(occupied)));
      }
      expect(centerHashes).toHaveLength(81);
    }
  });

  it("keeps generation deterministic and contact sheets outside production directories", () => {
    const generator = readFileSync(join(repositoryRoot, "scripts/generate-square-portraits-v2.mjs"), "utf8");
    expect(generator).toContain("SYMBOL_REGISTRY");
    expect(generator).toContain("Unresolved symbol IDs");
    expect(generator).toContain('join(tmpdir(), "roamtype-square-v2-review")');
    expect(generator).not.toMatch(/public\/.*contact|src\/.*contact/);
  });
});
