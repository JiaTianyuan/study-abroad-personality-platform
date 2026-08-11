import type { AvatarPresentation } from "../../../domain/avatar-presentation";
import type { PersonalityTypeCode } from "../../../domain/type-system";

import source from "./asset-production-manifest-v2.json";

export const ASSET_PRODUCTION_MANIFEST_V2_VERSION =
  "asset-production-manifest-v2" as const;

export type AssetProductionV2Status = "generated-production-candidate-v2";

export type AssetProductionManifestV2Entry = Readonly<{
  code: PersonalityTypeCode;
  name_zh: string;
  name_en: string;
  presentation: AvatarPresentation;
  portrait: Readonly<{
    logical_grid: "48x48";
    output_size: "768x768";
    format: "png";
    background_mard_code: "H13";
    filename: string;
    repo_path: string;
    status: AssetProductionV2Status;
  }>;
  perler: Readonly<{
    grid: "48x48";
    png_filename: string;
    json_filename: string;
    png_repo_path: string;
    json_repo_path: string;
    status: AssetProductionV2Status;
  }>;
}>;

export type AssetProductionManifestV2 = Readonly<{
  project: "ROAMTYPE";
  version: typeof ASSET_PRODUCTION_MANIFEST_V2_VERSION;
  source_spec: "roamtype-square-portrait-v2";
  summary: Readonly<{
    personality_types: 81;
    presentations_per_type: 2;
    portrait_assets: 162;
    perler_png_assets: 162;
    perler_json_assets: 162;
  }>;
  entries: readonly AssetProductionManifestV2Entry[];
}>;

export const ROAMTYPE_ASSET_PRODUCTION_MANIFEST_V2 = Object.freeze(
  source as AssetProductionManifestV2,
);

export const ASSET_PRODUCTION_V2_ENTRIES =
  ROAMTYPE_ASSET_PRODUCTION_MANIFEST_V2.entries;
