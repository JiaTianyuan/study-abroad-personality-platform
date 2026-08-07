import { createHash } from "node:crypto";
import { describe, expect, expectTypeOf, it } from "vitest";
import {
  SCORING_RULES_VERSION,
  STYLE_PAIRS_BY_DIMENSION,
  createStylePairKey,
  scoreAssessment,
  validateQuestionBank,
  type AssessmentResponse,
} from "../../../domain/scoring";
import {
  DIMENSION_ORDER,
  STYLE_IDS_BY_DIMENSION,
  TYPE_SYSTEM_VERSION,
  type StyleId,
} from "../../../domain/type-system";
import type { BilingualQuickQuestion } from "../types";
import {
  QUICK_24_BANK_STATUS,
  QUICK_24_BANK_VERSION,
  QUICK_24_QUESTION_BANK,
} from "./bank";

const LEGACY_STYLE_IDS = new Set(["A", "Y", "H", "M", "V"]);
const BANNED_ABSOLUTE_TERMS = /\b(?:always|never|obviously)\b/i;

function englishWordCount(text: string): number {
  return text.trim().match(/\S+/g)?.length ?? 0;
}

// Chinese length is the count of Unicode Han-script characters. Spaces,
// Latin characters, digits, and punctuation do not consume the copy limit.
function chineseCharacterCount(text: string): number {
  return text.match(/\p{Script=Han}/gu)?.length ?? 0;
}

function responseWith(
  valueFor: (question: BilingualQuickQuestion, index: number) => "yes" | "no",
): AssessmentResponse {
  return {
    mode: "quick",
    answers: QUICK_24_QUESTION_BANK.questions.map((question, index) => ({
      questionId: question.id,
      value: valueFor(question, index),
    })),
  };
}

describe("Quick 24 release-candidate question bank", () => {
  it("declares explicit candidate and compatibility versions", () => {
    expect(QUICK_24_BANK_VERSION).toBe("quick-81-v1-rc.1");
    expect(QUICK_24_BANK_STATUS).toBe("release-candidate");
    expect(QUICK_24_QUESTION_BANK.typeSystemVersion).toBe(TYPE_SYSTEM_VERSION);
    expect(QUICK_24_QUESTION_BANK.scoringRulesVersion).toBe(
      SCORING_RULES_VERSION,
    );
    expect(QUICK_24_QUESTION_BANK.mode).toBe("quick");
  });

  it("contains exactly 24 stable, uniquely ordered questions", () => {
    const questions = QUICK_24_QUESTION_BANK.questions;
    const expectedSequences = Array.from({ length: 24 }, (_, index) => index + 1);
    const expectedIds = expectedSequences.map(
      (sequence) =>
        `question:quick-81-v1:${String(sequence).padStart(2, "0")}`,
    );

    expect(questions).toHaveLength(24);
    expect(questions.map(({ sequence }) => sequence)).toEqual(expectedSequences);
    expect(questions.map(({ id }) => id)).toEqual(expectedIds);
    expect(new Set(questions.map(({ id }) => id))).toHaveLength(24);
    expect(new Set(questions.map(({ sequence }) => sequence))).toHaveLength(24);
    expect(new Set(questions.map(({ contentKey }) => contentKey))).toHaveLength(24);
    expect(new Set(questions.map(({ scenarioKey }) => scenarioKey))).toHaveLength(24);
    expect(new Set(questions.map(({ contextKey }) => contextKey))).toHaveLength(24);
  });

  it("preserves the approved per-question scoring metadata", () => {
    const signatures = QUICK_24_QUESTION_BANK.questions.map((question) =>
      [
        String(question.sequence).padStart(2, "0"),
        question.dimensionId,
        question.pair.join("-"),
        `${question.yesStyleId}>${question.noStyleId}`,
        question.isHighDiscrimination ? "H" : "D",
        question.contextKey.replace("quick-context:", ""),
      ].join("|"),
    );

    expect(signatures).toEqual([
      "01|exploration|N-B|N>B|H|new-city",
      "02|taskPlanning|W-Z|Z>W|H|busy-study-week",
      "03|socialConnection|K-L|K>L|H|group-chat",
      "04|uncertaintyResponse|C-R|R>C|D|transit-disruption",
      "05|exploration|N-D|N>D|D|unfamiliar-transit",
      "06|taskPlanning|X-Z|Z>X|D|long-study-session",
      "07|socialConnection|G-K|K>G|D|before-class",
      "08|uncertaintyResponse|C-U|U>C|H|late-night-email",
      "09|exploration|B-D|B>D|H|club-fair",
      "10|taskPlanning|W-X|W>X|H|group-project",
      "11|socialConnection|G-L|L>G|H|shared-house-discussion",
      "12|uncertaintyResponse|R-U|U>R|D|residence-conflict",
      "13|exploration|N-B|B>N|D|grocery-shopping",
      "14|taskPlanning|W-Z|W>Z|D|overlapping-deadlines",
      "15|socialConnection|K-L|L>K|D|awkward-story",
      "16|uncertaintyResponse|C-R|C>R|H|campus-app",
      "17|exploration|N-D|D>N|H|orientation",
      "18|taskPlanning|X-Z|X>Z|H|household-chores",
      "19|socialConnection|G-K|G>K|H|new-classmates",
      "20|uncertaintyResponse|C-U|C>U|D|unexplained-change",
      "21|exploration|B-D|D>B|D|first-free-afternoon",
      "22|taskPlanning|W-X|X>W|D|weekly-assignment",
      "23|socialConnection|G-L|G>L|D|disconnected-classmates",
      "24|uncertaintyResponse|R-U|R>U|H|failed-group-plan",
    ]);
  });

  it("preserves the three red-team PASS prompts verbatim", () => {
    expect(
      QUICK_24_QUESTION_BANK.questions
        .filter(({ sequence }) => [3, 9, 17].includes(sequence))
        .map(({ sequence, prompt }) => ({ sequence, prompt })),
    ).toEqual([
      {
        sequence: 3,
        prompt: {
          en: "When a group chat slows down, would you introduce a fresh prompt rather than respond to the last message?",
          zhCN: "群聊慢下来时，你会抛出一个新话题，而不是回应上一条消息吗？",
        },
      },
      {
        sequence: 9,
        prompt: {
          en: "At a club fair, would you browse several groups first rather than join the first activity that catches you?",
          zhCN: "逛社团招新活动时，你会先看看几个社团，而不是直接加入第一个吸引你的活动吗？",
        },
      },
      {
        sequence: 17,
        prompt: {
          en: "At orientation, would you join the first activity to learn as you go rather than study the schedule beforehand?",
          zhCN: "参加迎新活动时，你会先加入一个现场活动边做边了解，而不是提前研究流程吗？",
        },
      },
    ]);
  });

  it("preserves all 17 candidate.2-frozen bilingual prompts verbatim", () => {
    const frozenSequences = new Set([
      1, 2, 3, 4, 5, 7, 9, 10, 11, 12, 13, 14, 17, 18, 19, 22, 24,
    ]);
    const frozenPromptPayload = QUICK_24_QUESTION_BANK.questions
      .filter(({ sequence }) => frozenSequences.has(sequence))
      .map(({ sequence, prompt }) => [sequence, prompt.en, prompt.zhCN]);
    const digest = createHash("sha256")
      .update(JSON.stringify(frozenPromptPayload))
      .digest("hex");

    expect(digest).toBe(
      "741fa72b479c86a50f9ccbac66be0d26da19a9294706e7311de6847563f74f4c",
    );
  });

  it("freezes the complete RC1 bilingual public prompt payload", () => {
    // Normalization is fixed as an ordered JSON array of
    // [question ID, sequence, NFC English, NFC Simplified Chinese]. Any
    // intentional prompt edit requires a new bank version and an explicit
    // baseline update in the same reviewed change.
    const normalizedPublicPromptPayload = QUICK_24_QUESTION_BANK.questions.map(
      ({ id, sequence, prompt }) => [
        id,
        sequence,
        prompt.en.normalize("NFC"),
        prompt.zhCN.normalize("NFC"),
      ],
    );
    const digest = createHash("sha256")
      .update(JSON.stringify(normalizedPublicPromptPayload))
      .digest("hex");

    expect(digest).toBe(
      "53fdb79b1df1cbe1ee5b9a32d4781f7e0a7a45b3e8753219255269619fb9af57",
    );
  });

  it("uses a fixed interleaved dimension order", () => {
    const dimensions = QUICK_24_QUESTION_BANK.questions.map(
      ({ dimensionId }) => dimensionId,
    );
    for (let start = 0; start < dimensions.length; start += 4) {
      expect(new Set(dimensions.slice(start, start + 4))).toEqual(
        new Set(DIMENSION_ORDER),
      );
    }
  });

  it("contains six questions and all three reversed pairs per dimension", () => {
    for (const dimensionId of DIMENSION_ORDER) {
      const dimensionQuestions = QUICK_24_QUESTION_BANK.questions.filter(
        (question) => question.dimensionId === dimensionId,
      );
      expect(dimensionQuestions).toHaveLength(6);

      for (const pair of STYLE_PAIRS_BY_DIMENSION[dimensionId]) {
        const pairKey = createStylePairKey(dimensionId, pair);
        const pairQuestions = dimensionQuestions.filter(
          (question) => question.pairKey === pairKey,
        );
        expect(pairQuestions).toHaveLength(2);
        expect(pairQuestions[0].yesStyleId).toBe(pairQuestions[1].noStyleId);
        expect(pairQuestions[0].noStyleId).toBe(pairQuestions[1].yesStyleId);
        expect(pairQuestions[0].scenarioKey).not.toBe(
          pairQuestions[1].scenarioKey,
        );
      }
    }
  });

  it("balances every Style to four exposures, two Yes and two No", () => {
    for (const dimensionId of DIMENSION_ORDER) {
      const questions = QUICK_24_QUESTION_BANK.questions.filter(
        (question) => question.dimensionId === dimensionId,
      );
      for (const styleId of STYLE_IDS_BY_DIMENSION[dimensionId]) {
        const yesCount = questions.filter(
          (question) => question.yesStyleId === styleId,
        ).length;
        const noCount = questions.filter(
          (question) => question.noStyleId === styleId,
        ).length;
        expect({ styleId, exposure: yesCount + noCount, yesCount, noCount }).toEqual(
          { styleId, exposure: 4, yesCount: 2, noCount: 2 },
        );
      }
    }
  });

  it("uses only current same-dimension Styles and no legacy mappings", () => {
    for (const question of QUICK_24_QUESTION_BANK.questions) {
      const allowedStyles: readonly StyleId[] =
        STYLE_IDS_BY_DIMENSION[question.dimensionId];
      expect(allowedStyles).toContain(question.yesStyleId);
      expect(allowedStyles).toContain(question.noStyleId);
      expect(question.yesStyleId).not.toBe(question.noStyleId);
      expect(LEGACY_STYLE_IDS.has(question.yesStyleId)).toBe(false);
      expect(LEGACY_STYLE_IDS.has(question.noStyleId)).toBe(false);
    }
  });

  it("keeps bilingual copy present, concise, and free of banned absolutes", () => {
    for (const question of QUICK_24_QUESTION_BANK.questions) {
      const englishCount = englishWordCount(question.prompt.en);
      const chineseCount = chineseCharacterCount(question.prompt.zhCN);

      expect(question.prompt.en.trim()).not.toBe("");
      expect(question.prompt.zhCN.trim()).not.toBe("");
      expect(englishCount, question.id).toBeLessThanOrEqual(28);
      expect(chineseCount, question.id).toBeLessThanOrEqual(44);
      expect(question.prompt.en, question.id).not.toMatch(BANNED_ABSOLUTE_TERMS);
      expect(question.prompt.zhCN, question.id).not.toMatch(/总是|从不|显然/);
    }
  });

  it("uses one shared direction mapping for both localized prompts", () => {
    type LocaleSpecificScoringKey = Extract<
      keyof BilingualQuickQuestion["prompt"],
      "yesStyleId" | "noStyleId" | "pairKey"
    >;
    expectTypeOf<LocaleSpecificScoringKey>().toEqualTypeOf<never>();

    for (const question of QUICK_24_QUESTION_BANK.questions) {
      expect(Object.keys(question.prompt).sort()).toEqual(["en", "zhCN"]);
      expect(question.yesStyleId).toBeDefined();
      expect(question.noStyleId).toBeDefined();
    }
  });

  it("keeps high-discrimination and designated evidence balanced and separate", () => {
    for (const dimensionId of DIMENSION_ORDER) {
      const dimensionQuestions = QUICK_24_QUESTION_BANK.questions.filter(
        (question) => question.dimensionId === dimensionId,
      );
      const highQuestions = dimensionQuestions.filter(
        (question) => question.isHighDiscrimination,
      );
      expect(highQuestions).toHaveLength(3);

      for (const pair of STYLE_PAIRS_BY_DIMENSION[dimensionId]) {
        const pairKey = createStylePairKey(dimensionId, pair);
        const pairQuestions = dimensionQuestions.filter(
          (question) => question.pairKey === pairKey,
        );
        const high = pairQuestions.filter(
          (question) => question.isHighDiscrimination,
        );
        const designated = pairQuestions.filter(
          (question) => question.isDesignatedPairTieBreak,
        );
        expect(high).toHaveLength(1);
        expect(designated).toHaveLength(1);
        expect(high[0].id).not.toBe(designated[0].id);
      }

      for (const styleId of STYLE_IDS_BY_DIMENSION[dimensionId]) {
        expect(
          highQuestions.filter((question) => question.yesStyleId === styleId),
        ).toHaveLength(1);
        expect(
          highQuestions.filter((question) => question.noStyleId === styleId),
        ).toHaveLength(1);
      }
    }
  });

  it("is accepted by the canonical scoring validator", () => {
    expect(validateQuestionBank(QUICK_24_QUESTION_BANK)).toEqual({
      valid: true,
      issues: [],
    });
  });

  it.each([
    ["all Yes", () => "yes" as const],
    ["all No", () => "no" as const],
    ["alternating", (_question: BilingualQuickQuestion, index: number) =>
      index % 2 === 0 ? ("yes" as const) : ("no" as const)],
  ])("scores the deterministic %s sample without errors", (_, valueFor) => {
    const response = responseWith(valueFor);
    const firstResult = scoreAssessment(QUICK_24_QUESTION_BANK, response);
    const secondResult = scoreAssessment(QUICK_24_QUESTION_BANK, response);

    expect(firstResult).toEqual(secondResult);
    expect(firstResult.scoredQuestionCount).toBe(24);
    expect(firstResult.questionBankVersion).toBe(QUICK_24_BANK_VERSION);
    expect(firstResult.scoringRulesVersion).toBe(SCORING_RULES_VERSION);
    expect(firstResult.typeSystemVersion).toBe(TYPE_SYSTEM_VERSION);
  });
});
