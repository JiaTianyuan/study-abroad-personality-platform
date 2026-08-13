import type { AvatarPresentation } from "../avatar-presentation";
import type { EntitlementAssessmentMode } from "../entitlements";
import type {
  GoldResultFullContent,
  GoldResultIdentityContent,
} from "../../content/results/restricted/gold-result-contract";
import type { PersonalityTypeCode } from "../type-system";
import { RESULT_DELIVERY_CONTRACT_VERSION } from "./contract";
import type { FavoriteEightDeliveryProfile } from "../../content/favorite-eight";

export type ResultDeliveryContext =
  | Readonly<{
      mode: "verified-entitlement";
      entitlementReference: string;
    }>
  | Readonly<{
      mode: "development-preview";
    }>;

export type ResultImageAsset = Readonly<{
  src: `/${string}`;
  width: 512 | 640 | 768 | 960;
  height: 640 | 768 | 960;
}>;

/**
 * Authorized structured content consumed by the shared Full-result renderer.
 * The delivery context describes authorization origin without representing a
 * payment, order, or transaction state.
 */
export type FullResultExperiencePayload = Readonly<{
  kind: "full-result-experience";
  contractVersion: typeof RESULT_DELIVERY_CONTRACT_VERSION;
  deliveryContext: ResultDeliveryContext;
  assessmentMode: EntitlementAssessmentMode;
  code: PersonalityTypeCode;
  contentVersion: string;
  avatarPresentation: AvatarPresentation;
  portraitAsset: ResultImageAsset;
  identity: GoldResultIdentityContent;
  full: GoldResultFullContent;
  statePersonalization: Readonly<{ status: "not-authored" }>;
  favoriteEight: FavoriteEightDeliveryProfile | null;
}>;

export type DevelopmentPreviewResultPayload = FullResultExperiencePayload &
  Readonly<{
    deliveryContext: Readonly<{ mode: "development-preview" }>;
    code: PersonalityTypeCode;
  }>;
