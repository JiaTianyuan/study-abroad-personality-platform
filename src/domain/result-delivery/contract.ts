import type { AvatarPresentation } from "../avatar-presentation";
import type { EntitlementAssessmentMode, UnlockOfferId } from "../entitlements";
import type { AssessmentAnswer } from "../scoring";
import type { StudyAbroadStateSnapshot } from "../study-abroad-state";
import type { LocalizedText, PersonalityTypeCode } from "../type-system";

export const RESULT_DELIVERY_CONTRACT_VERSION =
  "roamtype-server-result-entitlement-v1" as const;

declare const resultSessionIdBrand: unique symbol;

/** Opaque transport identifier. Possession never implies entitlement. */
export type ResultSessionId = string & {
  readonly [resultSessionIdBrand]: "ResultSessionId";
};

/**
 * Browser-submitted completion evidence. Every field is untrusted and must be
 * validated before the server recomputes the canonical result.
 *
 * A claimed PersonalityTypeCode or entitlement is deliberately not accepted.
 */
export type ResultSessionCreationInput = Readonly<{
  assessmentMode: EntitlementAssessmentMode;
  personalityAnswers: readonly AssessmentAnswer[];
  studyAbroadState: StudyAbroadStateSnapshot;
  avatarPresentation: AvatarPresentation;
}>;

export type ResultSessionCreationResponse = Readonly<{
  resultSessionId: ResultSessionId;
  publicResult: PublicResultPayload;
}>;

export type PublicUnlockOffer = Readonly<{
  id: UnlockOfferId;
  amountFen: number;
  currency: "CNY";
}>;

export type PublicResultPayload = Readonly<{
  kind: "public";
  contractVersion: typeof RESULT_DELIVERY_CONTRACT_VERSION;
  resultSessionId: ResultSessionId;
  assessmentMode: EntitlementAssessmentMode;
  stateTeaser: LocalizedText;
  resultGate: Readonly<{
    portraitPlaceholder: "abstract-locked-silhouette";
    identityLocked: true;
  }>;
  unlockOffers: readonly PublicUnlockOffer[];
}>;

export type ProtectedPortraitReference = Readonly<{
  assetId: `portrait:${string}`;
  deliveryUrl: string;
  expiresAt?: string;
}>;

export type IdentityResultPayload = Readonly<{
  kind: "identity";
  contractVersion: typeof RESULT_DELIVERY_CONTRACT_VERSION;
  resultSessionId: ResultSessionId;
  code: PersonalityTypeCode;
  title: LocalizedText;
  basicSummary: LocalizedText;
  avatarPresentation: AvatarPresentation;
  portrait: ProtectedPortraitReference;
}>;

export type FullResultPayload = Readonly<{
  kind: "full";
  contractVersion: typeof RESULT_DELIVERY_CONTRACT_VERSION;
  resultSessionId: ResultSessionId;
  identity: IdentityResultPayload;
  premium: Readonly<{
    stateInterpretation: LocalizedText;
    detailedSections: readonly Readonly<{
      key: string;
      title: LocalizedText;
      body: LocalizedText;
    }>[];
  }>;
}>;

export type ProtectedPerlerReference = Readonly<{
  assetId: `perler:${string}`;
  deliveryUrl: string;
  expiresAt?: string;
}>;

export type PerlerResultPayload = Readonly<{
  kind: "perler";
  contractVersion: typeof RESULT_DELIVERY_CONTRACT_VERSION;
  resultSessionId: ResultSessionId;
  pattern: ProtectedPerlerReference;
}>;

export type FullWithPerlerResultPayload = Readonly<{
  kind: "full-with-perler";
  result: FullResultPayload;
  perler: PerlerResultPayload;
}>;

export type AuthorizedResultPayload =
  | PublicResultPayload
  | IdentityResultPayload
  | FullResultPayload
  | FullWithPerlerResultPayload;

export const RESULT_DELIVERY_ERROR_CODES = [
  "INVALID_ASSESSMENT",
  "RESULT_SESSION_NOT_FOUND",
  "INVALID_AVATAR_PRESENTATION",
  "ENTITLEMENT_REQUIRED",
  "INVALID_ENTITLEMENT",
  "RESULT_CONTENT_UNAVAILABLE",
] as const;

export type ResultDeliveryErrorCode =
  (typeof RESULT_DELIVERY_ERROR_CODES)[number];

export type ResultDeliveryError = Readonly<{
  error: Readonly<{
    code: ResultDeliveryErrorCode;
    message: string;
  }>;
}>;
