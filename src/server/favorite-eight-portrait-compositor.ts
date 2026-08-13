import "server-only";

import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { deflateSync } from "node:zlib";

import type { FavoriteEightDeliveryProfile } from "../content/favorite-eight";
import {
  FAVORITE_EIGHT_BACKGROUND,
  FAVORITE_EIGHT_PALETTE,
  FAVORITE_EIGHT_VISUAL_VERSION,
  favoriteEightVisualAsset,
  type FavoriteEightMardCode,
} from "../content/favorite-eight/favorite-eight-visuals";
import type { AvatarPresentation } from "../domain/avatar-presentation";
import type { PersonalityTypeCode } from "../domain/type-system";
import type { RestrictedAssetFile } from "./restricted-assets/types";

export const FAVORITE_EIGHT_PORTRAIT_RENDERER_VERSION =
  `${FAVORITE_EIGHT_VISUAL_VERSION}-compositor-v1` as const;

const SLOT_BY_POSITION = {
  topLeft: [5, 5], topCenter: [38, 5], topRight: [71, 5],
  middleLeft: [5, 38], middleRight: [71, 38],
  bottomLeft: [5, 71], bottomCenter: [38, 71], bottomRight: [71, 71],
} as const;

type V3Master = Readonly<{
  width: 96;
  height: 96;
  backgroundMardCode: FavoriteEightMardCode;
  matrix: FavoriteEightMardCode[][];
  nodes: readonly Readonly<{
    semanticId: string;
    bounds: readonly [number, number, number, number];
    pixels: readonly (readonly [number, number])[];
  }>[];
}>;

async function v3Master(
  code: PersonalityTypeCode,
  presentation: AvatarPresentation,
): Promise<V3Master | null> {
  const approvedRoot = resolve(
    /* turbopackIgnore: true */ process.cwd(),
    "src/content/portraits/v3",
  );
  const path = resolve(
    approvedRoot,
    `${code.toLowerCase()}-${presentation}.json`,
  );
  if (!path.startsWith(`${approvedRoot}/`)) throw new Error("V3 portrait master path escaped the approved root.");
  return JSON.parse(await readFile(path, "utf8")) as V3Master;
}

export function composeFavoriteEightMatrix(
  master: V3Master,
  profile: FavoriteEightDeliveryProfile,
): FavoriteEightMardCode[][] {
  const head = master.nodes[0];
  if (!head || !head.semanticId.startsWith("head:") || profile.items.length !== 8) {
    throw new Error("Favorite Eight portrait requires one approved V3 head and exactly eight items.");
  }
  const matrix = Array.from({ length: 96 }, () =>
    Array<FavoriteEightMardCode>(96).fill(FAVORITE_EIGHT_BACKGROUND),
  );
  const [x0, y0, x1, y1] = head.bounds;
  for (let y = y0; y < y1; y += 1) {
    for (let x = x0; x < x1; x += 1) matrix[y][x] = master.matrix[y][x];
  }

  const positions = new Set<string>();
  for (const item of profile.items) {
    if (positions.has(item.position)) throw new Error(`Duplicate Favorite Eight position: ${item.position}`);
    positions.add(item.position);
    const asset = favoriteEightVisualAsset(item.visualKey);
    if (!asset || asset.category !== item.category || asset.position !== item.position) {
      throw new Error(`Unresolved Favorite Eight visual: ${item.visualKey}`);
    }
    const [left, top] = SLOT_BY_POSITION[item.position];
    for (let y = 0; y < asset.matrix.length; y += 1) {
      for (let x = 0; x < asset.matrix[y].length; x += 1) {
        matrix[top + y][left + x] = asset.matrix[y][x];
      }
    }
  }
  return matrix;
}

function rgb(hex: string): readonly [number, number, number] {
  return [1, 3, 5].map((offset) => Number.parseInt(hex.slice(offset, offset + 2), 16)) as unknown as readonly [number, number, number];
}

export async function pixelMatrixPng(
  matrix: readonly (readonly FavoriteEightMardCode[])[],
  scale: number,
): Promise<Uint8Array> {
  const height = matrix.length;
  const width = matrix[0]?.length ?? 0;
  if (!width || matrix.some((row) => row.length !== width)) throw new Error("Pixel matrix must be rectangular.");
  const outputWidth = width * scale;
  const outputHeight = height * scale;
  const raw = Buffer.alloc((outputWidth * 3 + 1) * outputHeight);
  for (let y = 0; y < outputHeight; y += 1) {
    const rowStart = y * (outputWidth * 3 + 1);
    raw[rowStart] = 0;
    for (let x = 0; x < outputWidth; x += 1) {
      const color = rgb(FAVORITE_EIGHT_PALETTE[matrix[Math.floor(y / scale)][Math.floor(x / scale)]]);
      const index = rowStart + 1 + x * 3;
      raw[index] = color[0]; raw[index + 1] = color[1]; raw[index + 2] = color[2];
    }
  }
  const crcTable = Array.from({ length: 256 }, (_, value) => {
    let crc = value;
    for (let index = 0; index < 8; index += 1) crc = (crc & 1) ? 0xedb88320 ^ (crc >>> 1) : crc >>> 1;
    return crc >>> 0;
  });
  const chunk = (kind: string, data: Buffer): Buffer => {
    const type = Buffer.from(kind);
    let crc = 0xffffffff;
    for (const byte of Buffer.concat([type, data])) crc = crcTable[(crc ^ byte) & 0xff] ^ (crc >>> 8);
    const result = Buffer.alloc(data.length + 12);
    result.writeUInt32BE(data.length, 0); type.copy(result, 4); data.copy(result, 8);
    result.writeUInt32BE((crc ^ 0xffffffff) >>> 0, data.length + 8);
    return result;
  };
  const header = Buffer.alloc(13);
  header.writeUInt32BE(outputWidth, 0); header.writeUInt32BE(outputHeight, 4);
  header[8] = 8; header[9] = 2;
  return new Uint8Array(Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk("IHDR", header), chunk("IDAT", deflateSync(raw)), chunk("IEND", Buffer.alloc(0)),
  ]));
}

export async function renderFavoriteEightIcon(
  visualKey: string,
): Promise<RestrictedAssetFile | null> {
  const asset = favoriteEightVisualAsset(visualKey);
  if (!asset) return null;
  return { bytes: await pixelMatrixPng(asset.matrix, 8), contentType: "image/png", downloadName: "roamtype-favorite-eight-icon.png" };
}

export async function renderFavoriteEightPortrait(
  code: PersonalityTypeCode,
  presentation: AvatarPresentation,
  profile: FavoriteEightDeliveryProfile,
): Promise<RestrictedAssetFile | null> {
  const master = await v3Master(code, presentation);
  if (!master) return null;
  return {
    bytes: await pixelMatrixPng(composeFavoriteEightMatrix(master, profile), 10),
    contentType: "image/png",
    downloadName: "roamtype-portrait.png",
  };
}

export type { V3Master };
