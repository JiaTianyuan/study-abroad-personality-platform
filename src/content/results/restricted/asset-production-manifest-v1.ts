import type { AvatarPresentation } from "../../../domain/avatar-presentation";
import type { PersonalityTypeCode } from "../../../domain/type-system";

import source from "./asset-production-manifest-v1.json";

export const ASSET_PRODUCTION_MANIFEST_VERSION =
  "asset-production-manifest-v1" as const;

export type AssetProductionStatus = "generated-production-candidate-v1";

export type AssetProductionManifestEntry = Readonly<{
  code: PersonalityTypeCode;
  name_zh: string;
  name_en: string;
  presentation: AvatarPresentation;
  visual_dna_ref: PersonalityTypeCode;
  portrait: Readonly<{
    source_grid: "32x48";
    output_size: "512x768";
    format: "png";
    transparent_background: true;
    nearest_neighbor_scale: 16;
    palette_limit: string;
    filename: string;
    planned_repo_path: string;
    status: AssetProductionStatus;
  }>;
  perler: Readonly<{
    derived_from_portrait: true;
    grid: "32x48";
    pattern_png_filename: string;
    pattern_json_filename: string;
    planned_png_repo_path: string;
    planned_json_repo_path: string;
    status: AssetProductionStatus;
    required_json_fields: readonly string[];
  }>;
}>;

export type AssetProductionManifest = Readonly<{
  project: "ROAMTYPE";
  version: typeof ASSET_PRODUCTION_MANIFEST_VERSION;
  summary: Readonly<{
    personality_types: 81;
    presentations_per_type: 2;
    portrait_assets: 162;
    perler_png_assets: 162;
    perler_json_assets: 162;
  }>;
  global_rules: Readonly<{
    portrait_source_grid: string;
    portrait_output: string;
    background: string;
    scaling: string;
    palette: string;
    outline: string;
    shading: string;
    perler_source_of_truth: string;
    no_scenery: true;
    no_asset_fabrication: true;
  }>;
  entries: readonly AssetProductionManifestEntry[];
}>;

/** Restricted production metadata for the physically present candidate assets. */
export const ROAMTYPE_ASSET_PRODUCTION_MANIFEST = Object.freeze(
  source as AssetProductionManifest,
);

export const ASSET_PRODUCTION_ENTRIES =
  ROAMTYPE_ASSET_PRODUCTION_MANIFEST.entries;
