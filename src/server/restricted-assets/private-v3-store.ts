import "server-only";

import { readFile } from "node:fs/promises";
import { isAbsolute, relative, resolve } from "node:path";

import { ASSET_PRODUCTION_V3_ENTRIES } from "../../content/results/restricted/asset-production-manifest-v3";
import type { AvatarPresentation } from "../../domain/avatar-presentation";
import type { PersonalityTypeCode } from "../../domain/type-system";
import type { RestrictedAssetFile } from "./types";

const PRIVATE_V3_ROOT = resolve(
  /* turbopackIgnore: true */ process.cwd(),
  "private-assets/results/v3",
);

/**
 * Historical Perler files remain available to dev-only asset review; they are
 * intentionally not part of the active restricted result asset contract.
 */
export const PRIVATE_V3_ASSET_KINDS = [
  "portrait",
  "perler-preview",
  "perler-pattern",
] as const;

export type PrivateV3AssetKind = (typeof PRIVATE_V3_ASSET_KINDS)[number];

export function isPrivateV3AssetKind(
  value: unknown,
): value is PrivateV3AssetKind {
  return (
    typeof value === "string" &&
    PRIVATE_V3_ASSET_KINDS.some((kind) => kind === value)
  );
}

const DOWNLOAD_NAMES = {
  portrait: "roamtype-portrait.png",
  "perler-preview": "roamtype-perler-preview.png",
  "perler-pattern": "roamtype-perler-pattern.png",
} as const satisfies Readonly<Record<PrivateV3AssetKind, string>>;

function confinedPrivatePath(repositoryPath: string): string {
  const absolutePath = resolve(
    /* turbopackIgnore: true */ process.cwd(),
    repositoryPath,
  );
  const fromRoot = relative(PRIVATE_V3_ROOT, absolutePath);
  if (fromRoot === "" || fromRoot.startsWith("..") || isAbsolute(fromRoot)) {
    throw new Error("Restricted asset mapping escapes the private V3 root.");
  }
  return absolutePath;
}

export async function loadPrivateV3Asset(
  code: PersonalityTypeCode,
  presentation: AvatarPresentation,
  kind: PrivateV3AssetKind,
): Promise<RestrictedAssetFile | null> {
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
    const bytes = await readFile(confinedPrivatePath(repositoryPath));
    return {
      bytes: new Uint8Array(bytes),
      contentType: "image/png",
      downloadName: DOWNLOAD_NAMES[kind],
    };
  } catch {
    return null;
  }
}
