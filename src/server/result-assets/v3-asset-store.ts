import "server-only";

import { readFile } from "node:fs/promises";
import { isAbsolute, relative, resolve } from "node:path";

import { ASSET_PRODUCTION_V3_ENTRIES } from "../../content/results/asset-production-manifest-v3";
import type { AvatarPresentation } from "../../domain/avatar-presentation";
import type { PersonalityTypeCode } from "../../domain/type-system";
import type { ResultAssetFile } from "./types";

const V3_ASSET_ROOT = resolve(
  /* turbopackIgnore: true */ process.cwd(),
  "content-assets/results/v3",
);

/**
 * Historical Perler files remain available to dev-only asset review; they are
 * intentionally not part of the active result asset contract.
 */
export const V3_ASSET_KINDS = [
  "portrait",
  "perler-preview",
  "perler-pattern",
] as const;

export type V3AssetKind = (typeof V3_ASSET_KINDS)[number];

export function isV3AssetKind(
  value: unknown,
): value is V3AssetKind {
  return (
    typeof value === "string" &&
    V3_ASSET_KINDS.some((kind) => kind === value)
  );
}

const DOWNLOAD_NAMES = {
  portrait: "roamtype-portrait.png",
  "perler-preview": "roamtype-perler-preview.png",
  "perler-pattern": "roamtype-perler-pattern.png",
} as const satisfies Readonly<Record<V3AssetKind, string>>;

function confinedAssetPath(repositoryPath: string): string {
  const absolutePath = resolve(
    /* turbopackIgnore: true */ process.cwd(),
    repositoryPath,
  );
  const fromRoot = relative(V3_ASSET_ROOT, absolutePath);
  if (fromRoot === "" || fromRoot.startsWith("..") || isAbsolute(fromRoot)) {
    throw new Error("V3 asset mapping escapes the configured asset root.");
  }
  return absolutePath;
}

export async function loadV3Asset(
  code: PersonalityTypeCode,
  presentation: AvatarPresentation,
  kind: V3AssetKind,
): Promise<ResultAssetFile | null> {
  const entry = ASSET_PRODUCTION_V3_ENTRIES.find(
    (candidate) =>
      candidate.code === code && candidate.presentation === presentation,
  );
  if (!entry) return null;

  const repositoryPath =
    kind === "portrait"
      ? entry.portrait.repo_path
      : kind === "perler-preview"
        ? entry.perler.clean_png_repo_path
        : entry.perler.printable_png_repo_path;

  try {
    const bytes = await readFile(confinedAssetPath(repositoryPath));
    return {
      bytes: new Uint8Array(bytes),
      contentType: "image/png",
      downloadName: DOWNLOAD_NAMES[kind],
    };
  } catch {
    return null;
  }
}
