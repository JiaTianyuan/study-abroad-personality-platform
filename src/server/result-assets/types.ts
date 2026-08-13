import type { UnlockOfferId } from "../../domain/entitlements";

export const RESULT_ASSET_KINDS = [
  "portrait",
] as const;

export type ResultAssetKind =
  (typeof RESULT_ASSET_KINDS)[number];

export function isResultAssetKind(
  value: unknown,
): value is ResultAssetKind {
  return (
    typeof value === "string" &&
    RESULT_ASSET_KINDS.some((kind) => kind === value)
  );
}

export interface ResultEntitlementRepository {
  findActiveOfferIds(resultSessionId: string): Promise<readonly UnlockOfferId[] | null>;
}

export type ResultAssetFile = Readonly<{
  bytes: Uint8Array;
  contentType: "image/png";
  downloadName: string;
}>;
