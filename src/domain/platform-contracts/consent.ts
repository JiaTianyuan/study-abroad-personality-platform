import type { Locale } from "../type-system";
import type { Platform, VersionIdentifier } from "./types";

export const CONSENT_CONTRACT_VERSION = "consent-contract-v1" as const;

export const CONSENT_KEYS = [
  "anonymous_assessment_storage",
  "anonymous_product_analytics",
] as const;

export type ConsentKey = (typeof CONSENT_KEYS)[number];

export type ConsentChoices = Readonly<{
  anonymousAssessmentStorage: boolean;
  anonymousProductAnalytics: boolean;
}>;

export type VersionedConsentContract = Readonly<{
  consentContractVersion: typeof CONSENT_CONTRACT_VERSION;
  privacyNoticeVersion: VersionIdentifier;
  platform: Platform;
  locale: Locale;
  choices: ConsentChoices;
}>;
