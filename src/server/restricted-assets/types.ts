import type { UnlockOfferId } from "../../domain/entitlements";

export const RESTRICTED_RESULT_ASSET_KINDS = [
  "portrait",
  "perler-preview",
  "perler-pattern",
] as const;

export type RestrictedResultAssetKind =
  (typeof RESTRICTED_RESULT_ASSET_KINDS)[number];

export function isRestrictedResultAssetKind(
  value: unknown,
): value is RestrictedResultAssetKind {
  return (
    typeof value === "string" &&
    RESTRICTED_RESULT_ASSET_KINDS.some((kind) => kind === value)
  );
}

export interface ResultEntitlementRepository {
  findActiveOfferIds(resultSessionId: string): Promise<readonly UnlockOfferId[] | null>;
}

export type RestrictedAssetFile = Readonly<{
  bytes: Uint8Array;
  contentType: "image/png";
  downloadName: "roamtype-portrait.png" | "roamtype-perler-preview.png" | "roamtype-perler-pattern.png";
}>;
