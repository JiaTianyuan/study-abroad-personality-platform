import { createHash } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

import { ASSET_PRODUCTION_V3_ENTRIES, ROAMTYPE_ASSET_PRODUCTION_MANIFEST_V3 } from "./asset-production-manifest-v3";
import registry from "./element-render-registry-v3.json";
import spec from "./square-portrait-spec-v3.json";

const directory = dirname(fileURLToPath(import.meta.url));
const repositoryRoot = join(directory, "../../../..");
const allowedCodes = new Set(Object.keys(spec.palette));

type Node = { semanticId: string; bounds: number[]; pixels: number[][] };
type Master = { code: string; presentation: string; width: number; height: number; backgroundMardCode: string; matrix: string[][]; nodes: Node[]; portraitVersion: string };

function readJson<T>(path: string): T {
  return JSON.parse(readFileSync(join(repositoryRoot, path), "utf8")) as T;
}

function pngSize(path: string) {
  const png = readFileSync(join(repositoryRoot, path));
  expect(png.subarray(0, 8)).toEqual(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
  return { width: png.readUInt32BE(16), height: png.readUInt32BE(20) };
}

function clearCells(left: number[][], right: number[][]): number {
  let minimum = Infinity;
  for (const [lx, ly] of left) for (const [rx, ry] of right) minimum = Math.min(minimum, Math.max(Math.abs(lx - rx), Math.abs(ly - ry)) - 1);
  return minimum;
}

describe("ROAMTYPE V3 square portrait system", () => {
  it("preserves the supplied immutable spec and registry byte-for-byte", () => {
    expect(createHash("sha256").update(readFileSync(join(directory, "square-portrait-spec-v3.json"))).digest("hex")).toBe("208c58ca49e8d509bab5ab0f14381a929fb73fe73d003f01c649120fbcd156b4");
    expect(createHash("sha256").update(readFileSync(join(directory, "element-render-registry-v3.json"))).digest("hex")).toBe("9b54b9a7e70d46722ee97b7a68e3150926b0bf8a17061e53a21a8236ba2134f4");
  });

  it("covers 81 codes, 162 presentation pairs, and every one of 315 registered semantic elements", () => {
    expect(spec.types).toHaveLength(81);
    expect(ASSET_PRODUCTION_V3_ENTRIES).toHaveLength(162);
    expect(new Set(ASSET_PRODUCTION_V3_ENTRIES.map(({ code }) => code))).toHaveLength(81);
    expect(new Set(ASSET_PRODUCTION_V3_ENTRIES.map(({ code, presentation }) => `${code}:${presentation}`))).toHaveLength(162);
    expect(spec.types.every(({ elements }) => elements.length === 8)).toBe(true);
    const supplied = new Set(spec.types.flatMap(({ elements }) => elements));
    expect(supplied.size).toBe(315);
    expect([...supplied].sort()).toEqual(Object.keys(registry.elements).sort());
  });

  it("maps exactly 162 portraits, 162 masters, 162 clean Perlers, 162 printable Perlers, and 162 JSON files", () => {
    expect(ROAMTYPE_ASSET_PRODUCTION_MANIFEST_V3.summary).toEqual({
      personality_types: 81,
      presentations_per_type: 2,
      portrait_assets: 162,
      portrait_master_matrices: 162,
      perler_clean_png_assets: 162,
      perler_printable_png_assets: 162,
      perler_json_assets: 162,
    });
    expect(readdirSync(join(repositoryRoot, "public/assets/portraits/v3"))).toHaveLength(162);
    expect(readdirSync(join(repositoryRoot, "public/assets/perler/v3")).filter((name) => name.endsWith(".png"))).toHaveLength(162);
    expect(readdirSync(join(repositoryRoot, "public/assets/perler/v3/print"))).toHaveLength(162);
    expect(readdirSync(join(repositoryRoot, "src/content/portraits/v3"))).toHaveLength(162);
    expect(readdirSync(join(repositoryRoot, "src/content/perler/v3"))).toHaveLength(162);
  });

  it("enforces 96x96 portrait geometry, 64x64 Perler geometry, H13 gaps, and MARD-only cells", () => {
    const portraitHashes = new Set<string>();
    const perlerHashes = new Set<string>();
    const headHashes = { masculine: new Set<string>(), feminine: new Set<string>() };
    for (const entry of ASSET_PRODUCTION_V3_ENTRIES) {
      const portrait = readJson<Master>(entry.portrait.master_repo_path);
      const perler = readJson<Master & { totalBeads: number; backgroundBeadCount: number; nonBackgroundBeadCount: number; semanticElementIds: string[]; legend: Array<{ mardCode: string; hex: string; beadCount: number }>; colorCounts: Record<string, number> }>(entry.perler.json_repo_path);
      for (const [master, size, gap] of [[portrait, 96, 4], [perler, 64, 2]] as const) {
        expect(master).toMatchObject({ code: entry.code, presentation: entry.presentation, width: size, height: size, backgroundMardCode: "H13", portraitVersion: "roamtype-square-portrait-v3" });
        expect(master.matrix).toHaveLength(size);
        expect(master.matrix.every((row) => row.length === size)).toBe(true);
        expect(master.matrix.flat().every((code) => allowedCodes.has(code))).toBe(true);
        expect(master.nodes).toHaveLength(9);
        expect(master.nodes.slice(1).map(({ semanticId }) => semanticId)).toEqual(entry.semantic_elements);
        for (let left = 0; left < master.nodes.length; left += 1) for (let right = left + 1; right < master.nodes.length; right += 1) expect(clearCells(master.nodes[left].pixels, master.nodes[right].pixels)).toBeGreaterThanOrEqual(gap);
        for (const node of master.nodes) for (const [x, y] of node.pixels) {
          expect(x).toBeGreaterThanOrEqual(node.bounds[0]); expect(x).toBeLessThan(node.bounds[2]);
          expect(y).toBeGreaterThanOrEqual(node.bounds[1]); expect(y).toBeLessThan(node.bounds[3]);
        }
      }
      expect(perler.matrix.flat()).toHaveLength(4096);
      expect(perler.totalBeads).toBe(4096);
      expect(perler.backgroundBeadCount + perler.nonBackgroundBeadCount).toBe(4096);
      expect(Object.values(perler.colorCounts).reduce((sum, count) => sum + count, 0)).toBe(4096);
      expect(perler.legend).toEqual(Object.entries(perler.colorCounts).map(([mardCode, beadCount]) => ({ mardCode, hex: spec.palette[mardCode as keyof typeof spec.palette], beadCount })));
      portraitHashes.add(createHash("sha256").update(JSON.stringify(portrait.matrix)).digest("hex"));
      perlerHashes.add(createHash("sha256").update(JSON.stringify(perler.matrix)).digest("hex"));
      const head = portrait.nodes[0]; const [x0, y0, x1, y1] = head.bounds;
      headHashes[entry.presentation].add(createHash("sha256").update(JSON.stringify(portrait.matrix.slice(y0, y1).map((row) => row.slice(x0, x1)))).digest("hex"));
    }
    expect(portraitHashes).toHaveLength(162);
    expect(perlerHashes).toHaveLength(162);
    expect(headHashes.masculine).toHaveLength(81);
    expect(headHashes.feminine).toHaveLength(81);
  }, 30_000);

  it("uses clean 960px portraits and independent clean/printable 640px Perler outputs", () => {
    for (const entry of ASSET_PRODUCTION_V3_ENTRIES) {
      expect(pngSize(entry.portrait.repo_path)).toEqual({ width: 960, height: 960 });
      expect(pngSize(entry.perler.clean_png_repo_path)).toEqual({ width: 640, height: 640 });
      expect(pngSize(entry.perler.printable_png_repo_path)).toEqual({ width: 640, height: 640 });
      expect(entry.portrait.status).toBe("generated-production-candidate-v3");
      expect(entry.perler.status).toBe("generated-production-candidate-v3");
    }
  });
});
