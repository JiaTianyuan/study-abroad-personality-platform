import { describe, expect, it } from "vitest";
import {
  DIMENSION_ORDER,
  STYLE_IDS_BY_DIMENSION,
} from "../type-system";
import {
  createStylePairKey,
  HIGH_DISCRIMINATION_COUNTS_BY_MODE,
  QUESTION_COUNTS_BY_MODE,
  SCORING_RULES_VERSION,
  STYLE_PAIRS_BY_DIMENSION,
  TOTAL_QUESTION_COUNT_BY_MODE,
} from "./constants";
import {
  createDeepQuestionBankFixture,
  createQuickQuestionBankFixture,
} from "./test-fixtures";

describe("81-type binary scoring contract invariants", () => {
  it("uses the approved breaking version and 24/36 question counts", () => {
    expect(SCORING_RULES_VERSION).toBe("binary-scoring-81-v1");
    expect(TOTAL_QUESTION_COUNT_BY_MODE).toEqual({ quick: 24, deep: 36 });
    expect(QUESTION_COUNTS_BY_MODE.quick).toEqual({
      exploration: 6,
      taskPlanning: 6,
      socialConnection: 6,
      uncertaintyResponse: 6,
    });
    expect(QUESTION_COUNTS_BY_MODE.deep).toEqual({
      exploration: 9,
      taskPlanning: 9,
      socialConnection: 9,
      uncertaintyResponse: 9,
    });
  });

  it.each(DIMENSION_ORDER)(
    "derives all three canonical %s pairs from the type system",
    (dimensionId) => {
      const styles = STYLE_IDS_BY_DIMENSION[dimensionId];
      expect(STYLE_PAIRS_BY_DIMENSION[dimensionId]).toEqual([
        [styles[0], styles[1]],
        [styles[0], styles[2]],
        [styles[1], styles[2]],
      ]);
    },
  );

  it("uses the same pair key regardless of pair direction", () => {
    expect(createStylePairKey("exploration", ["N", "B"])).toBe(
      createStylePairKey("exploration", ["B", "N"]),
    );
  });

  it.each(DIMENSION_ORDER)(
    "gives every Quick %s style four exposures split 2/2",
    (dimensionId) => {
      const questions = createQuickQuestionBankFixture().questions.filter(
        (question) => question.dimensionId === dimensionId,
      );
      for (const styleId of STYLE_IDS_BY_DIMENSION[dimensionId]) {
        expect(
          questions.filter((question) => question.yesStyleId === styleId),
        ).toHaveLength(2);
        expect(
          questions.filter((question) => question.noStyleId === styleId),
        ).toHaveLength(2);
      }
    },
  );

  it.each(DIMENSION_ORDER)(
    "uses two reversed Quick scenarios for every %s pair",
    (dimensionId) => {
      const questions = createQuickQuestionBankFixture().questions.filter(
        (question) => question.dimensionId === dimensionId,
      );
      for (let pairOrder = 1; pairOrder <= 3; pairOrder += 1) {
        const pairQuestions = questions.filter(
          (question) => question.pairOrder === pairOrder,
        );
        expect(pairQuestions).toHaveLength(2);
        expect(new Set(pairQuestions.map(({ scenarioKey }) => scenarioKey)).size).toBe(2);
        expect(pairQuestions[0].yesStyleId).toBe(pairQuestions[1].noStyleId);
        expect(pairQuestions[0].noStyleId).toBe(pairQuestions[1].yesStyleId);
        expect(
          pairQuestions.filter((question) => question.isHighDiscrimination),
        ).toHaveLength(1);
        expect(
          pairQuestions.filter(
            (question) => question.isDesignatedPairTieBreak,
          ),
        ).toHaveLength(1);
        expect(
          pairQuestions.some(
            (question) =>
              question.isHighDiscrimination &&
              question.isDesignatedPairTieBreak,
          ),
        ).toBe(false);
      }
    },
  );

  it.each(DIMENSION_ORDER)(
    "gives every Deep %s style six exposures split 3/3",
    (dimensionId) => {
      const questions = createDeepQuestionBankFixture().questions.filter(
        (question) => question.dimensionId === dimensionId,
      );
      for (const styleId of STYLE_IDS_BY_DIMENSION[dimensionId]) {
        expect(
          questions.filter((question) => question.yesStyleId === styleId),
        ).toHaveLength(3);
        expect(
          questions.filter((question) => question.noStyleId === styleId),
        ).toHaveLength(3);
      }
    },
  );

  it.each(DIMENSION_ORDER)(
    "uses three distinct Deep scenarios with stable 2/1 direction for every %s pair",
    (dimensionId) => {
      const questions = createDeepQuestionBankFixture().questions.filter(
        (question) => question.dimensionId === dimensionId,
      );
      for (let pairOrder = 1; pairOrder <= 3; pairOrder += 1) {
        const pairQuestions = questions.filter(
          (question) => question.pairOrder === pairOrder,
        );
        expect(pairQuestions).toHaveLength(3);
        expect(
          new Set(pairQuestions.map(({ scenarioKey }) => scenarioKey)).size,
        ).toBe(3);
        const firstStyle = pairQuestions[0].pair[0];
        const firstStyleYesCount = pairQuestions.filter(
          (question) => question.yesStyleId === firstStyle,
        ).length;
        expect([1, 2]).toContain(firstStyleYesCount);
        expect(
          pairQuestions.filter((question) => question.isHighDiscrimination),
        ).toHaveLength(1);
        expect(
          pairQuestions.filter(
            (question) => question.isDesignatedPairTieBreak,
          ),
        ).toHaveLength(1);
        expect(
          pairQuestions.some(
            (question) =>
              question.isHighDiscrimination &&
              question.isDesignatedPairTieBreak,
          ),
        ).toBe(false);
      }
    },
  );

  it.each(["quick", "deep"] as const)(
    "balances %s high-discrimination evidence once in each direction per Style",
    (mode) => {
      const bank =
        mode === "quick"
          ? createQuickQuestionBankFixture()
          : createDeepQuestionBankFixture();
      for (const dimensionId of DIMENSION_ORDER) {
        const highQuestions = bank.questions.filter(
          (question) =>
            question.dimensionId === dimensionId &&
            question.isHighDiscrimination,
        );
        expect(highQuestions).toHaveLength(
          HIGH_DISCRIMINATION_COUNTS_BY_MODE[mode],
        );
        for (const styleId of STYLE_IDS_BY_DIMENSION[dimensionId]) {
          expect(
            highQuestions.filter((question) => question.yesStyleId === styleId),
          ).toHaveLength(1);
          expect(
            highQuestions.filter((question) => question.noStyleId === styleId),
          ).toHaveLength(1);
        }
      }
    },
  );
});
