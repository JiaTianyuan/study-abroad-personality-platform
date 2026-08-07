import { SCORING_RULES_VERSION } from "../scoring";
import { TYPE_SYSTEM_VERSION } from "../type-system";
import { CONSENT_CONTRACT_VERSION } from "./consent";
import { ANALYTICS_EVENT_CONTRACT_VERSION } from "./analytics";
import { PUBLIC_SHARE_PAYLOAD_VERSION } from "./sharing";
import type { VersionIdentifier } from "./types";

export const PLATFORM_CONTRACTS_VERSION = "platform-contracts-v1" as const;

export type CrossPlatformVersionRegistry = Readonly<{
  platformContractsVersion: typeof PLATFORM_CONTRACTS_VERSION;
  typeSystemVersion: typeof TYPE_SYSTEM_VERSION;
  scoringRulesVersion: typeof SCORING_RULES_VERSION;
  questionBankVersion: VersionIdentifier | null;
  resultContentVersion: VersionIdentifier | null;
  avatarAssetVersion: VersionIdentifier | null;
  sharePayloadVersion: typeof PUBLIC_SHARE_PAYLOAD_VERSION;
  analyticsEventVersion: typeof ANALYTICS_EVENT_CONTRACT_VERSION;
  consentContractVersion: typeof CONSENT_CONTRACT_VERSION;
  privacyNoticeVersion: VersionIdentifier | null;
}>;

export const INITIAL_CROSS_PLATFORM_VERSION_REGISTRY = Object.freeze({
  platformContractsVersion: PLATFORM_CONTRACTS_VERSION,
  typeSystemVersion: TYPE_SYSTEM_VERSION,
  scoringRulesVersion: SCORING_RULES_VERSION,
  questionBankVersion: null,
  resultContentVersion: null,
  avatarAssetVersion: null,
  sharePayloadVersion: PUBLIC_SHARE_PAYLOAD_VERSION,
  analyticsEventVersion: ANALYTICS_EVENT_CONTRACT_VERSION,
  consentContractVersion: CONSENT_CONTRACT_VERSION,
  privacyNoticeVersion: null,
}) satisfies CrossPlatformVersionRegistry;
