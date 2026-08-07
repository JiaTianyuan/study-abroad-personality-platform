import { describe, expect, expectTypeOf, it } from "vitest";
import { SCORING_RULES_VERSION } from "../scoring";
import {
  ANALYTICS_EVENT_CONTRACT_VERSION,
  APPROVED_BETA_ANALYTICS_EVENTS,
  CONSENT_CONTRACT_VERSION,
  INITIAL_CROSS_PLATFORM_VERSION_REGISTRY,
  isAnalyticsEventName,
  isLocale,
  isPlatform,
  isSessionLifecycleState,
  PLATFORMS,
  PUBLIC_SHARE_PAYLOAD_VERSION,
  SESSION_LIFECYCLE_STATES,
  SUPPORTED_LOCALES,
  type ConsentChoices,
  type PublicSafeSharePayload,
} from "./index";

describe("shared platform contracts", () => {
  it("accepts only the approved platforms", () => {
    expect(PLATFORMS).toEqual(["web", "wechat-mini-program"]);
    expect(isPlatform("web")).toBe(true);
    expect(isPlatform("wechat-mini-program")).toBe(true);
    expect(isPlatform("wechat")).toBe(false);
    expect(isPlatform("ios")).toBe(false);
    expect(isPlatform(1)).toBe(false);
  });

  it("accepts only the canonical supported locales", () => {
    expect(SUPPORTED_LOCALES).toEqual(["en", "zh-CN"]);
    expect(isLocale("en")).toBe(true);
    expect(isLocale("zh-CN")).toBe(true);
    expect(isLocale("zh")).toBe(false);
    expect(isLocale("fr-CA")).toBe(false);
  });

  it("keeps session lifecycle values stable", () => {
    expect(SESSION_LIFECYCLE_STATES).toEqual([
      "started",
      "active",
      "completed",
      "abandoned",
      "withdrawn",
      "deleted",
    ]);
    expect(SESSION_LIFECYCLE_STATES.every(isSessionLifecycleState)).toBe(true);
    expect(isSessionLifecycleState("expired")).toBe(false);
  });

  it("keeps assessment-storage and analytics consent independent", () => {
    const combinations: readonly ConsentChoices[] = [
      {
        anonymousAssessmentStorage: false,
        anonymousProductAnalytics: false,
      },
      {
        anonymousAssessmentStorage: true,
        anonymousProductAnalytics: false,
      },
      {
        anonymousAssessmentStorage: false,
        anonymousProductAnalytics: true,
      },
      {
        anonymousAssessmentStorage: true,
        anonymousProductAnalytics: true,
      },
    ];

    expect(combinations).toHaveLength(4);
    expect(
      new Set(combinations.map((combination) => JSON.stringify(combination))),
    ).toHaveLength(4);
  });

  it("keeps the approved Beta analytics event allowlist stable", () => {
    expect(APPROVED_BETA_ANALYTICS_EVENTS).toEqual([
      "landing_viewed",
      "test_started",
      "test_completed",
      "result_viewed",
      "share_initiated",
      "referral_opened",
      "referred_test_started",
      "referred_test_completed",
    ]);
    expect(APPROVED_BETA_ANALYTICS_EVENTS.every(isAnalyticsEventName)).toBe(true);
    expect(isAnalyticsEventName("share_completed")).toBe(false);
    expect(isAnalyticsEventName("custom_event")).toBe(false);
  });

  it("keeps public share payloads free of private assessment fields", () => {
    type ForbiddenPublicShareKey = Extract<
      keyof PublicSafeSharePayload,
      | "sessionId"
      | "rawAnswers"
      | "consentState"
      | "qualityFlags"
      | "completedAt"
      | "installationId"
      | "shareId"
    >;

    expectTypeOf<ForbiddenPublicShareKey>().toEqualTypeOf<never>();

    const payload: PublicSafeSharePayload = {
      payloadVersion: PUBLIC_SHARE_PAYLOAD_VERSION,
      typeSystemVersion: "v3.0.0",
      resultTypeCode: "NWGC",
      localizedResultName: "The Reliable Pathfinder",
      localizedTagline: "Find your footing, then move.",
      publicAvatarAssetReference: "avatars/NWGC.png",
      resultContentVersion: "result-content-review-draft",
      avatarAssetVersion: "avatar-assets-review-draft",
      shareTemplateId: "field-guide-card",
      locale: "en",
      referralCode: "public-opaque-code",
      entertainmentDisclaimer: "For entertainment only.",
    };

    expect(Object.keys(payload)).not.toEqual(
      expect.arrayContaining([
        "sessionId",
        "rawAnswers",
        "consentState",
        "qualityFlags",
        "completedAt",
        "installationId",
        "shareId",
      ]),
    );
  });

  it("references the canonical scoring version and leaves unresolved versions unset", () => {
    expect(INITIAL_CROSS_PLATFORM_VERSION_REGISTRY).toEqual({
      platformContractsVersion: "platform-contracts-v1",
      typeSystemVersion: "v3.0.0",
      scoringRulesVersion: SCORING_RULES_VERSION,
      questionBankVersion: null,
      resultContentVersion: null,
      avatarAssetVersion: null,
      sharePayloadVersion: PUBLIC_SHARE_PAYLOAD_VERSION,
      analyticsEventVersion: ANALYTICS_EVENT_CONTRACT_VERSION,
      consentContractVersion: CONSENT_CONTRACT_VERSION,
      privacyNoticeVersion: null,
    });
    expect(INITIAL_CROSS_PLATFORM_VERSION_REGISTRY.scoringRulesVersion).toBe(
      "binary-scoring-81-v1",
    );
  });
});
