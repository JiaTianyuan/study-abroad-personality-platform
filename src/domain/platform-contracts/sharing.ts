import {
  TYPE_SYSTEM_VERSION,
  type Locale,
  type PersonalityTypeCode,
} from "../type-system";
import type { VersionIdentifier } from "./types";

export const PUBLIC_SHARE_PAYLOAD_VERSION = "public-share-payload-v1" as const;

export type PublicSafeSharePayload = Readonly<{
  payloadVersion: typeof PUBLIC_SHARE_PAYLOAD_VERSION;
  typeSystemVersion: typeof TYPE_SYSTEM_VERSION;
  resultTypeCode: PersonalityTypeCode;
  localizedResultName: string;
  localizedTagline: string;
  publicAvatarAssetReference: string;
  resultContentVersion: VersionIdentifier;
  avatarAssetVersion: VersionIdentifier;
  shareTemplateId: string;
  locale: Locale;
  referralCode: string;
  entertainmentDisclaimer: string;
}>;
