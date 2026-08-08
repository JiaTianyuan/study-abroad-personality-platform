import { describe, expect, it } from "vitest";

import {
  createStylePairKey,
  SCORING_RULES_VERSION,
  scoreAssessment,
  STYLE_PAIRS_BY_DIMENSION,
  validateQuestionBank,
  type AssessmentResponse,
} from "../../../domain/scoring";
import {
  DIMENSION_ORDER,
  isPersonalityTypeCode,
  STYLE_IDS_BY_DIMENSION,
  TYPE_SYSTEM_VERSION,
} from "../../../domain/type-system";
import type { BilingualBehavioralAdvancedQuestion } from "../types";
import {
  ADVANCED_36_BANK_STATUS,
  ADVANCED_36_BANK_VERSION,
  ADVANCED_36_QUESTION_BANK,
  binaryValueForAdvancedChoice,
} from ".";

const PROHIBITED_CHINESE = /而不是|而非|与其.+不如/;
const PROHIBITED_ENGLISH = /\b(?:rather than|instead of)\b/i;

function wordCount(text: string): number {
  return text.trim().match(/\S+/g)?.length ?? 0;
}

function hanCount(text: string): number {
  return text.match(/\p{Script=Han}/gu)?.length ?? 0;
}

function responseFor(
  valueFor: (question: BilingualBehavioralAdvancedQuestion, index: number) => "yes" | "no",
): AssessmentResponse {
  return {
    mode: "deep",
    answers: ADVANCED_36_QUESTION_BANK.questions.map((question, index) => ({
      questionId: question.id,
      value: valueFor(question, index),
    })),
  };
}

describe("Advanced 36 production-candidate question bank", () => {
  it("declares distinct candidate and compatibility versions", () => {
    expect(ADVANCED_36_BANK_VERSION).toBe("advanced-81-v1-candidate.1");
    expect(ADVANCED_36_BANK_STATUS).toBe("production-candidate");
    expect(ADVANCED_36_QUESTION_BANK.typeSystemVersion).toBe(TYPE_SYSTEM_VERSION);
    expect(ADVANCED_36_QUESTION_BANK.scoringRulesVersion).toBe(SCORING_RULES_VERSION);
    expect(ADVANCED_36_QUESTION_BANK.mode).toBe("deep");
  });

  it("contains 36 unique ordered personality questions and no State questions", () => {
    const questions = ADVANCED_36_QUESTION_BANK.questions;
    expect(questions).toHaveLength(36);
    expect(questions.map(({ sequence }) => sequence)).toEqual(
      Array.from({ length: 36 }, (_, index) => index + 1),
    );
    expect(new Set(questions.map(({ id }) => id))).toHaveLength(36);
    expect(new Set(questions.map(({ contentKey }) => contentKey))).toHaveLength(36);
    expect(new Set(questions.map(({ scenarioKey }) => scenarioKey))).toHaveLength(36);
    expect(questions.every(({ id }) => id.startsWith("question:advanced-81-v1:"))).toBe(true);
    expect(questions.some(({ id }) => id.includes("study-abroad-state"))).toBe(false);
  });

  it("balances dimensions, pairs, Style exposure, and 2/1 orientation", () => {
    for (const dimensionId of DIMENSION_ORDER) {
      const questions = ADVANCED_36_QUESTION_BANK.questions.filter(
        (question) => question.dimensionId === dimensionId,
      );
      expect(questions).toHaveLength(9);
      for (const pair of STYLE_PAIRS_BY_DIMENSION[dimensionId]) {
        const pairQuestions = questions.filter(
          ({ pairKey }) => pairKey === createStylePairKey(dimensionId, pair),
        );
        expect(pairQuestions).toHaveLength(3);
        expect(new Set(pairQuestions.map(({ scenarioKey }) => scenarioKey))).toHaveLength(3);
        expect([1, 2]).toContain(
          pairQuestions.filter(({ yesStyleId }) => yesStyleId === pair[0]).length,
        );
      }
      for (const styleId of STYLE_IDS_BY_DIMENSION[dimensionId]) {
        expect(questions.filter(({ pair }) => pair.includes(styleId))).toHaveLength(6);
        expect(questions.filter(({ yesStyleId }) => yesStyleId === styleId)).toHaveLength(3);
        expect(questions.filter(({ noStyleId }) => noStyleId === styleId)).toHaveLength(3);
      }
    }
  });

  it("keeps discrimination and designated tie evidence complete and separate", () => {
    for (const dimensionId of DIMENSION_ORDER) {
      const questions = ADVANCED_36_QUESTION_BANK.questions.filter(
        (question) => question.dimensionId === dimensionId,
      );
      const highQuestions = questions.filter(({ isHighDiscrimination }) => isHighDiscrimination);
      expect(highQuestions).toHaveLength(3);
      for (const pair of STYLE_PAIRS_BY_DIMENSION[dimensionId]) {
        const pairQuestions = questions.filter(
          ({ pairKey }) => pairKey === createStylePairKey(dimensionId, pair),
        );
        const high = pairQuestions.filter(({ isHighDiscrimination }) => isHighDiscrimination);
        const designated = pairQuestions.filter(
          ({ isDesignatedPairTieBreak }) => isDesignatedPairTieBreak,
        );
        expect(high).toHaveLength(1);
        expect(designated).toHaveLength(1);
        expect(high[0].id).not.toBe(designated[0].id);
      }
      for (const styleId of STYLE_IDS_BY_DIMENSION[dimensionId]) {
        expect(highQuestions.filter(({ yesStyleId }) => yesStyleId === styleId)).toHaveLength(1);
        expect(highQuestions.filter(({ noStyleId }) => noStyleId === styleId)).toHaveLength(1);
      }
    }
  });

  it("maps visible A/B choices to fixed binary scoring directions", () => {
    for (const question of ADVANCED_36_QUESTION_BANK.questions) {
      expect(question.options[0]).toMatchObject({ choice: "a", scoreAs: "yes" });
      expect(question.options[1]).toMatchObject({ choice: "b", scoreAs: "no" });
      expect(binaryValueForAdvancedChoice(question, "a")).toBe("yes");
      expect(binaryValueForAdvancedChoice(question, "b")).toBe("no");
      expect(STYLE_IDS_BY_DIMENSION[question.dimensionId]).toContain(question.yesStyleId);
      expect(STYLE_IDS_BY_DIMENSION[question.dimensionId]).toContain(question.noStyleId);
    }
  });

  it("provides concise bilingual copy without prohibited comparisons", () => {
    for (const question of ADVANCED_36_QUESTION_BANK.questions) {
      for (const text of [question.prompt, ...question.options.map(({ text }) => text)]) {
        expect(text.en.trim(), question.id).not.toBe("");
        expect(text.zhCN.trim(), question.id).not.toBe("");
        expect(text.en, question.id).not.toMatch(PROHIBITED_ENGLISH);
        expect(text.zhCN, question.id).not.toMatch(PROHIBITED_CHINESE);
      }
      expect(wordCount(question.prompt.en), question.id).toBeLessThanOrEqual(22);
      expect(hanCount(question.prompt.zhCN), question.id).toBeLessThanOrEqual(32);
      for (const option of question.options) {
        expect(wordCount(option.text.en), question.id).toBeLessThanOrEqual(14);
        expect(hanCount(option.text.zhCN), question.id).toBeLessThanOrEqual(24);
      }
    }
  });

  it("uses distinct prompts and distinct A/B option pairs", () => {
    const questions = ADVANCED_36_QUESTION_BANK.questions;
    for (const locale of ["en", "zhCN"] as const) {
      expect(new Set(questions.map(({ prompt }) => prompt[locale]))).toHaveLength(36);
      expect(new Set(questions.map(({ options }) =>
        `${options[0].text[locale]}\u0000${options[1].text[locale]}`,
      ))).toHaveLength(36);
    }
  });

  it("uses a deliberate one-third study-abroad scenario mix", () => {
    const count = ADVANCED_36_QUESTION_BANK.questions.filter(
      ({ scenarioScope }) => scenarioScope === "study-abroad",
    ).length;
    expect(count).toBe(12);
    expect(count / 36).toBeCloseTo(1 / 3);
  });

  it("is accepted by the existing binary-scoring-81-v1 validator", () => {
    expect(validateQuestionBank(ADVANCED_36_QUESTION_BANK)).toEqual({ valid: true, issues: [] });
  });

  it.each([
    ["all A", () => "yes" as const],
    ["all B", () => "no" as const],
    ["alternating", (_question: BilingualBehavioralAdvancedQuestion, index: number) => index % 2 === 0 ? "yes" as const : "no" as const],
    ["three-step", (_question: BilingualBehavioralAdvancedQuestion, index: number) => index % 3 === 0 ? "no" as const : "yes" as const],
    ["seeded mixed", (_question: BilingualBehavioralAdvancedQuestion, index: number) => ((index * 17 + 11) % 23) < 12 ? "yes" as const : "no" as const],
  ])("scores a deterministic valid result for %s", (_, valueFor) => {
    const response = responseFor(valueFor);
    const first = scoreAssessment(ADVANCED_36_QUESTION_BANK, response);
    expect(scoreAssessment(ADVANCED_36_QUESTION_BANK, response)).toEqual(first);
    expect(isPersonalityTypeCode(first.typeCode)).toBe(true);
    expect(first.scoredQuestionCount).toBe(36);
    expect(first.questionBankVersion).toBe(ADVANCED_36_BANK_VERSION);
    expect(first.scoringRulesVersion).toBe(SCORING_RULES_VERSION);
    expect(first.typeSystemVersion).toBe(TYPE_SYSTEM_VERSION);
  });
});
