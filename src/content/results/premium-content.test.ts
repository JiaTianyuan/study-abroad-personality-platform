import { describe, expect, expectTypeOf, it } from "vitest";
import type { AssessmentResponse } from "../../domain/scoring";
import {
  isPersonalityTypeCode,
} from "../../domain/type-system";
import type { StudyAbroadStage } from "../../domain/study-abroad-state";
import {
  APPROVED_PREMIUM_ENTERTAINMENT_CONTENT_VERSION,
  ENTERTAINMENT_DISCLAIMER_CANDIDATE,
  ENTERTAINMENT_DISCLAIMER_CONTRACT_VERSION,
  isCompleteEntertainmentDisclaimer,
  PREMIUM_ENTERTAINMENT_CONTENT_CONTRACT_VERSION,
  type PremiumEntertainmentResultContent,
  validatePremiumEntertainmentResultContent,
} from "./index";

function createTestOnlyPremiumContent(): PremiumEntertainmentResultContent {
  return {
    contractVersion: PREMIUM_ENTERTAINMENT_CONTENT_CONTRACT_VERSION,
    code: "NWGC",
    stateReveal: {
      en: "Test-only state reveal.",
      zhCN: "仅供测试的状态描述。",
    },
    dayInLifeTimeline: [
      {
        sequence: 1,
        daypartLabel: { en: "Earlier", zhCN: "早些时候" },
        scene: { en: "Test-only scene one.", zhCN: "仅供测试的场景一。" },
      },
      {
        sequence: 2,
        daypartLabel: { en: "Later", zhCN: "晚些时候" },
        scene: { en: "Test-only scene two.", zhCN: "仅供测试的场景二。" },
        innerOsLine: { en: "Test-only inner line.", zhCN: "仅供测试的内心台词。" },
      },
    ],
    innerOsLines: [
      { en: "Test-only inner OS line.", zhCN: "仅供测试的内心系统台词。" },
    ],
    relatableMoments: [
      { en: "Test-only relatable moment.", zhCN: "仅供测试的共鸣时刻。" },
    ],
    closingLine: { en: "Test-only closing line.", zhCN: "仅供测试的结尾。" },
  };
}

describe("entertainment disclaimer contract", () => {
  it("provides complete bilingual candidate copy without claiming final legal review", () => {
    expect(isCompleteEntertainmentDisclaimer(ENTERTAINMENT_DISCLAIMER_CANDIDATE)).toBe(
      true,
    );
    expect(ENTERTAINMENT_DISCLAIMER_CANDIDATE).toMatchObject({
      contractVersion: ENTERTAINMENT_DISCLAIMER_CONTRACT_VERSION,
      reviewStatus: "candidate-copy",
    });
    expect(ENTERTAINMENT_DISCLAIMER_CANDIDATE.copy.en).toContain(
      "entertainment and light self-reflection",
    );
    expect(ENTERTAINMENT_DISCLAIMER_CANDIDATE.copy.zhCN).toContain(
      "娱乐和轻度自我观察",
    );
  });

  it.each([
    { en: "", zhCN: "中文" },
    { en: "English", zhCN: "" },
  ])("rejects an incomplete bilingual disclaimer", (copy) => {
    expect(
      isCompleteEntertainmentDisclaimer({
        ...ENTERTAINMENT_DISCLAIMER_CANDIDATE,
        copy,
      }),
    ).toBe(false);
  });
});

describe("premium entertainment content contract", () => {
  it("accepts fixed entertainment content for a current 81-type code", () => {
    const content = createTestOnlyPremiumContent();

    expect(isPersonalityTypeCode(content.code)).toBe(true);
    expect(validatePremiumEntertainmentResultContent(content)).toEqual({
      valid: true,
      issues: [],
    });
  });

  it("rejects legacy-only codes", () => {
    const content = { ...createTestOnlyPremiumContent(), code: "AWGM" };

    expect(validatePremiumEntertainmentResultContent(content).issues).toContainEqual(
      expect.objectContaining({ field: "code" }),
    );
  });

  it("requires every minimal premium section to contain content", () => {
    const base = createTestOnlyPremiumContent();
    const cases = [
      { ...base, stateReveal: { en: "", zhCN: "" } },
      { ...base, dayInLifeTimeline: [] },
      { ...base, innerOsLines: [] },
      { ...base, relatableMoments: [] },
      { ...base, closingLine: { en: "", zhCN: "" } },
    ];

    for (const content of cases) {
      expect(validatePremiumEntertainmentResultContent(content).valid).toBe(false);
    }
  });

  it("requires deterministic, contiguous timeline ordering", () => {
    const base = createTestOnlyPremiumContent();
    const reversed = {
      ...base,
      dayInLifeTimeline: [...base.dayInLifeTimeline].reverse(),
    };

    expect(validatePremiumEntertainmentResultContent(reversed).issues).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ field: "dayInLifeTimeline[0].sequence" }),
        expect.objectContaining({ field: "dayInLifeTimeline[1].sequence" }),
      ]),
    );
  });

  it("keeps user, assessment, payment, and advice fields outside the contract", () => {
    type ForbiddenPremiumKey = Extract<
      keyof PremiumEntertainmentResultContent,
      | "userId"
      | "sessionId"
      | "rawAnswers"
      | "scoringTrace"
      | "consentState"
      | "analyticsId"
      | "referralAttribution"
      | "installationId"
      | "internalDatabaseId"
      | "paymentStatus"
      | "entitlementStatus"
      | "recommendations"
      | "actionPlan"
      | "careerMatches"
      | "immigrationPaths"
      | "strengthRanking"
      | "weaknessRanking"
    >;

    expectTypeOf<ForbiddenPremiumKey>().toEqualTypeOf<never>();

    const withPrivateState = {
      ...createTestOnlyPremiumContent(),
      sessionId: "private-session",
      paymentStatus: "paid",
    };
    expect(validatePremiumEntertainmentResultContent(withPrivateState).issues).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ field: "sessionId" }),
        expect.objectContaining({ field: "paymentStatus" }),
      ]),
    );
  });

  it("does not make study-abroad stage part of result codes or scoring input", () => {
    type ScoringStageKey = Extract<keyof AssessmentResponse, "studyStage">;
    type PremiumStageKey = Extract<
      keyof PremiumEntertainmentResultContent,
      "studyStage"
    >;
    const supportedAudienceStages: readonly StudyAbroadStage[] = [
      "pre-abroad",
      "in-abroad",
      "post-abroad",
    ];

    expectTypeOf<ScoringStageKey>().toEqualTypeOf<never>();
    expectTypeOf<PremiumStageKey>().toEqualTypeOf<never>();
    expect(supportedAudienceStages.map(() => isPersonalityTypeCode("NWGC"))).toEqual([
      true,
      true,
      true,
    ]);
  });

  it("keeps the production premium-content version unresolved", () => {
    expect(APPROVED_PREMIUM_ENTERTAINMENT_CONTENT_VERSION).toBeNull();
  });
});
