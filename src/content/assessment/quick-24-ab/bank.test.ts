import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";

import {
  createStylePairKey,
  scoreAssessment,
  STYLE_PAIRS_BY_DIMENSION,
  validateQuestionBank,
  type AssessmentResponse,
} from "../../../domain/scoring";
import { DIMENSION_ORDER } from "../../../domain/type-system";
import { QUICK_24_QUESTION_BANK } from "../quick-24";
import {
  binaryValueForBehavioralChoice,
  QUICK_24_AB_BANK_VERSION,
  QUICK_24_AB_QUESTION_BANK,
} from ".";

const PROHIBITED_CHINESE_COMPARISON = /而不是|而非|相比于|与其.+不如/;
const PROHIBITED_ENGLISH_COMPARISON = /\b(?:rather than|instead of)\b/i;

function hanCount(text: string): number {
  return text.match(/\p{Script=Han}/gu)?.length ?? 0;
}

function wordCount(text: string): number {
  return text.trim().match(/\S+/g)?.length ?? 0;
}

function scorePattern(pattern: (index: number) => "yes" | "no") {
  const response: AssessmentResponse = {
    mode: "quick",
    answers: QUICK_24_QUESTION_BANK.questions.map((question, index) => ({
      questionId: question.id,
      value: pattern(index),
    })),
  };
  const choices = QUICK_24_AB_QUESTION_BANK.questions.map((question, index) => {
    const choice = pattern(index) === "yes" ? "a" : "b";
    return {
      questionId: question.id,
      value: binaryValueForBehavioralChoice(question, choice),
    };
  });

  return {
    rc1: scoreAssessment(QUICK_24_QUESTION_BANK, response),
    rc3: scoreAssessment(QUICK_24_AB_QUESTION_BANK, {
      mode: "quick",
      answers: choices,
    }),
  };
}

describe("Quick 24 A/B behavioral-discrimination candidate", () => {
  it("creates RC3 separately while preserving the frozen RC1 hash", () => {
    expect(QUICK_24_AB_BANK_VERSION).toBe("quick-81-v1-rc.3");
    expect(QUICK_24_QUESTION_BANK.version).toBe("quick-81-v1-rc.1");
    const payload = QUICK_24_QUESTION_BANK.questions.map((question) => [
      question.id,
      question.sequence,
      question.prompt.en.normalize("NFC"),
      question.prompt.zhCN.normalize("NFC"),
    ]);
    expect(createHash("sha256").update(JSON.stringify(payload)).digest("hex")).toBe(
      "53fdb79b1df1cbe1ee5b9a32d4781f7e0a7a45b3e8753219255269619fb9af57",
    );
  });

  it("preserves every scoring and structural invariant from RC1", () => {
    expect(QUICK_24_AB_QUESTION_BANK.questions).toHaveLength(24);
    expect(validateQuestionBank(QUICK_24_AB_QUESTION_BANK)).toEqual({
      valid: true,
      issues: [],
    });

    QUICK_24_AB_QUESTION_BANK.questions.forEach((question, index) => {
      const original = QUICK_24_QUESTION_BANK.questions[index];
      expect({
        id: question.id,
        sequence: question.sequence,
        contextKey: question.contextKey,
        dimensionId: question.dimensionId,
        pair: question.pair,
        pairKey: question.pairKey,
        pairOrder: question.pairOrder,
        yesStyleId: question.yesStyleId,
        noStyleId: question.noStyleId,
        isHighDiscrimination: question.isHighDiscrimination,
        isDesignatedPairTieBreak: question.isDesignatedPairTieBreak,
      }).toEqual({
        id: original.id,
        sequence: original.sequence,
        contextKey: original.contextKey,
        dimensionId: original.dimensionId,
        pair: original.pair,
        pairKey: original.pairKey,
        pairOrder: original.pairOrder,
        yesStyleId: original.yesStyleId,
        noStyleId: original.noStyleId,
        isHighDiscrimination: original.isHighDiscrimination,
        isDesignatedPairTieBreak: original.isDesignatedPairTieBreak,
      });
    });
  });

  it("maps A to yesStyle and B to noStyle for all 24 questions", () => {
    for (const question of QUICK_24_AB_QUESTION_BANK.questions) {
      expect(binaryValueForBehavioralChoice(question, "a")).toBe("yes");
      expect(binaryValueForBehavioralChoice(question, "b")).toBe("no");
      expect(question.options[0]).toMatchObject({ choice: "a", scoreAs: "yes" });
      expect(question.options[1]).toMatchObject({ choice: "b", scoreAs: "no" });
    }
  });

  it("keeps six questions per dimension and two appearances per pair", () => {
    for (const dimensionId of DIMENSION_ORDER) {
      const questions = QUICK_24_AB_QUESTION_BANK.questions.filter(
        (question) => question.dimensionId === dimensionId,
      );
      expect(questions).toHaveLength(6);
      for (const pair of STYLE_PAIRS_BY_DIMENSION[dimensionId]) {
        expect(
          questions.filter(
            ({ pairKey }) => pairKey === createStylePairKey(dimensionId, pair),
          ),
        ).toHaveLength(2);
      }
    }
  });

  it("uses eight study-abroad scenarios and keeps every prompt and option distinct", () => {
    const questions = QUICK_24_AB_QUESTION_BANK.questions;
    expect(questions.filter(({ scenarioScope }) => scenarioScope === "study-abroad")).toHaveLength(8);
    for (const locale of ["en", "zhCN"] as const) {
      expect(new Set(questions.map(({ prompt }) => prompt[locale]))).toHaveLength(24);
      expect(new Set(questions.flatMap(({ options }) => options.map(({ text }) => text[locale])))).toHaveLength(48);
      expect(
        questions.every(
          ({ options }) =>
            String(options[0].text[locale]) !== String(options[1].text[locale]),
        ),
      ).toBe(true);
    }
  });

  it.each([
    ["all A", () => "yes" as const],
    ["all B", () => "no" as const],
    ["alternating", (index: number) => (index % 2 === 0 ? "yes" as const : "no" as const)],
    ["three-step", (index: number) => (index % 3 === 0 ? "no" as const : "yes" as const)],
  ])("produces identical full scoring evidence for %s", (_, pattern) => {
    const { rc1, rc3 } = scorePattern(pattern);
    expect(rc3.typeCode).toBe(rc1.typeCode);
    expect(rc3.dimensions).toEqual(rc1.dimensions);
    expect(rc3.qualityFlags).toEqual(rc1.qualityFlags);
    expect(rc3.scoredQuestionCount).toBe(rc1.scoredQuestionCount);
  });

  it("keeps all bilingual prompts and options concise and comparison-free", () => {
    for (const question of QUICK_24_AB_QUESTION_BANK.questions) {
      expect(question.prompt.en).not.toMatch(PROHIBITED_ENGLISH_COMPARISON);
      expect(question.prompt.zhCN).not.toMatch(PROHIBITED_CHINESE_COMPARISON);
      expect(wordCount(question.prompt.en)).toBeLessThanOrEqual(17);
      expect(hanCount(question.prompt.zhCN)).toBeLessThanOrEqual(26);

      for (const option of question.options) {
        expect(option.text.en).not.toMatch(PROHIBITED_ENGLISH_COMPARISON);
        expect(option.text.zhCN).not.toMatch(PROHIBITED_CHINESE_COMPARISON);
        expect(wordCount(option.text.en)).toBeLessThanOrEqual(13);
        expect(hanCount(option.text.zhCN)).toBeLessThanOrEqual(22);
      }
    }
  });
});
