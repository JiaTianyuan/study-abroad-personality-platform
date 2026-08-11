import type { AvatarPresentation } from "../../../domain/avatar-presentation";
import type { PersonalityTypeCode } from "../../../domain/type-system";

import source from "./asset-production-manifest-v3.json";

export const ASSET_PRODUCTION_MANIFEST_V3_VERSION = "asset-production-manifest-v3" as const;
export type AssetProductionV3Status = "generated-production-candidate-v3";

export type AssetProductionManifestV3Entry = Readonly<{
  code: PersonalityTypeCode;
  name_zh: string;
  name_en: string;
  presentation: AvatarPresentation;
  semantic_elements: readonly string[];
  portrait: Readonly<{
    logical_grid: "96x96";
    output_size: "960x960";
    format: "png";
    background_mard_code: "H13";
    filename: string;
    repo_path: `private-assets/results/v3/portraits/${string}.png`;
    master_repo_path: string;
    status: AssetProductionV3Status;
  }>;
  perler: Readonly<{
    grid: "64x64";
    clean_png_filename: string;
    printable_png_filename: string;
    json_filename: string;
    clean_png_repo_path: `private-assets/results/v3/perler/preview/${string}.png`;
    printable_png_repo_path: `private-assets/results/v3/perler/pattern/${string}.png`;
    json_repo_path: string;
    status: AssetProductionV3Status;
  }>;
}>;

export type AssetProductionManifestV3 = Readonly<{
  project: "ROAMTYPE";
  version: typeof ASSET_PRODUCTION_MANIFEST_V3_VERSION;
  source_spec: "roamtype-square-portrait-v3";
  source_registry: "roamtype-element-render-registry-v3";
  summary: Readonly<{
    personality_types: 81;
    presentations_per_type: 2;
    portrait_assets: 162;
    portrait_master_matrices: 162;
    perler_clean_png_assets: 162;
    perler_printable_png_assets: 162;
    perler_json_assets: 162;
  }>;
  entries: readonly AssetProductionManifestV3Entry[];
}>;

export const ROAMTYPE_ASSET_PRODUCTION_MANIFEST_V3 = Object.freeze(
  source as AssetProductionManifestV3,
);
export const ASSET_PRODUCTION_V3_ENTRIES = ROAMTYPE_ASSET_PRODUCTION_MANIFEST_V3.entries;
