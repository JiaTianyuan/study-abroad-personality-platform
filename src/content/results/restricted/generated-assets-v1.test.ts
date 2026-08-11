import { readFileSync, readdirSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { inflateSync } from "node:zlib";
import { describe, expect, it } from "vitest";

import { ASSET_PRODUCTION_ENTRIES } from "./asset-production-manifest-v1";

const directory = dirname(fileURLToPath(import.meta.url));
const repositoryRoot = join(directory, "../../../..");

type PngMetadata = Readonly<{
  width: number;
  height: number;
  bitDepth: number;
  colorType: number;
  interlace: number;
  hasTransparentPixel: boolean;
}>;

function paethPredictor(left: number, up: number, upperLeft: number): number {
  const prediction = left + up - upperLeft;
  const leftDistance = Math.abs(prediction - left);
  const upDistance = Math.abs(prediction - up);
  const upperLeftDistance = Math.abs(prediction - upperLeft);
  if (leftDistance <= upDistance && leftDistance <= upperLeftDistance) return left;
  return upDistance <= upperLeftDistance ? up : upperLeft;
}

function pngMetadata(path: string, inspectTransparency = false): PngMetadata {
  const png = readFileSync(join(repositoryRoot, path));
  expect(png.subarray(0, 8)).toEqual(
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
  );
  const width = png.readUInt32BE(16);
  const height = png.readUInt32BE(20);
  const bitDepth = png[24];
  const colorType = png[25];
  const interlace = png[28];
  if (!inspectTransparency) {
    return { width, height, bitDepth, colorType, interlace, hasTransparentPixel: false };
  }

  expect({ bitDepth, colorType, interlace }).toEqual({
    bitDepth: 8,
    colorType: 6,
    interlace: 0,
  });
  const idatChunks: Buffer[] = [];
  let offset = 8;
  while (offset < png.length) {
    const length = png.readUInt32BE(offset);
    const type = png.toString("ascii", offset + 4, offset + 8);
    if (type === "IDAT") idatChunks.push(png.subarray(offset + 8, offset + 8 + length));
    offset += length + 12;
  }
  const pixels = inflateSync(Buffer.concat(idatChunks));
  const bytesPerPixel = 4;
  const rowLength = width * bytesPerPixel;
  let previous = new Uint8Array(rowLength);
  let cursor = 0;
  let hasTransparentPixel = false;
  for (let y = 0; y < height; y += 1) {
    const filter = pixels[cursor];
    cursor += 1;
    const row = new Uint8Array(rowLength);
    for (let x = 0; x < rowLength; x += 1) {
      const encoded = pixels[cursor + x];
      const left = x >= bytesPerPixel ? row[x - bytesPerPixel] : 0;
      const up = previous[x];
      const upperLeft = x >= bytesPerPixel ? previous[x - bytesPerPixel] : 0;
      const predictor =
        filter === 0
          ? 0
          : filter === 1
            ? left
            : filter === 2
              ? up
              : filter === 3
                ? Math.floor((left + up) / 2)
                : paethPredictor(left, up, upperLeft);
      row[x] = (encoded + predictor) & 0xff;
      if (x % bytesPerPixel === 3 && row[x] < 255) hasTransparentPixel = true;
    }
    cursor += rowLength;
    previous = row;
  }
  return { width, height, bitDepth, colorType, interlace, hasTransparentPixel };
}

function filesUnder(path: string): string[] {
  return readdirSync(join(repositoryRoot, path), { withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => `${path}/${entry.name}`)
    .sort();
}

describe("generated portrait and Perler assets V1", () => {
  it("contains exactly the 486 collision-free manifest files and no extras", () => {
    const expected = ASSET_PRODUCTION_ENTRIES.flatMap((entry) => [
      entry.portrait.planned_repo_path,
      entry.perler.planned_png_repo_path,
      entry.perler.planned_json_repo_path,
    ]).sort();
    const actual = [
      ...filesUnder("private-assets/results/v1/portraits"),
      ...filesUnder("private-assets/results/v1/perler"),
      ...filesUnder("src/content/perler/v1"),
    ].sort();
    expect(expected).toHaveLength(486);
    expect(new Set(expected)).toHaveLength(486);
    expect(actual).toEqual(expected);
  });

  it("validates all 162 transparent 512x768 portrait PNGs", () => {
    for (const entry of ASSET_PRODUCTION_ENTRIES) {
      expect(pngMetadata(entry.portrait.planned_repo_path, true)).toEqual({
        width: 512,
        height: 768,
        bitDepth: 8,
        colorType: 6,
        interlace: 0,
        hasTransparentPixel: true,
      });
    }
  });

  it("validates all 162 Perler pattern PNGs", () => {
    for (const entry of ASSET_PRODUCTION_ENTRIES) {
      expect(pngMetadata(entry.perler.planned_png_repo_path)).toMatchObject({
        width: 512,
        height: 768,
        bitDepth: 8,
        interlace: 0,
      });
    }
  });

  it("validates every 32x48 Perler JSON mapping against its filename", () => {
    for (const entry of ASSET_PRODUCTION_ENTRIES) {
      const path = entry.perler.planned_json_repo_path;
      const pattern = JSON.parse(readFileSync(join(repositoryRoot, path), "utf8")) as {
        code: string;
        presentation: string;
        grid: { width: number; height: number };
        palette: string[];
        colorCounts: Record<string, number>;
        totalBeads: number;
        portraitVersion: string;
        cells: (string | null)[][];
      };
      const basename = `${entry.code.toLowerCase()}-${entry.presentation}-perler.json`;
      expect(relative(join(repositoryRoot, "src/content/perler/v1"), join(repositoryRoot, path)))
        .toBe(basename);
      expect(pattern).toMatchObject({
        code: entry.code,
        presentation: entry.presentation,
        grid: { width: 32, height: 48 },
        portraitVersion: "portrait-v1",
      });
      expect(pattern.cells).toHaveLength(48);
      expect(pattern.cells.every((row) => row.length === 32)).toBe(true);
      const cells = pattern.cells.flat().filter((cell): cell is string => cell !== null);
      expect(cells).toHaveLength(pattern.totalBeads);
      expect(Object.values(pattern.colorCounts).reduce((sum, count) => sum + count, 0))
        .toBe(pattern.totalBeads);
      expect(new Set(cells)).toEqual(new Set(pattern.palette));
    }
  });

  it("does not import review contact sheets or generation-report artifacts", () => {
    for (const path of [
      "review",
      "GENERATED_ASSET_REPORT.json",
      "ROAMTYPE_CODEX_IMPORT_GENERATED_ASSETS.txt",
    ]) {
      expect(() => readFileSync(join(repositoryRoot, path))).toThrow();
    }
  });
});
