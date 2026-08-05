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

describe("binary scoring contract invariants", () => {
  it("uses the approved breaking version and 24/48 question counts", () => {
    expect(SCORING_RULES_VERSION).toBe("binary-scoring-v1");
    expect(TOTAL_QUESTION_COUNT_BY_MODE).toEqual({ quick: 24, deep: 48 });
    expect(QUESTION_COUNTS_BY_MODE.quick).toEqual({
      exploration: 6,
      taskPlanning: 6,
      socialConnection: 6,
      uncertaintyResponse: 6,
    });
    expect(QUESTION_COUNTS_BY_MODE.deep).toEqual({
      exploration: 12,
      taskPlanning: 12,
      socialConnection: 12,
      uncertaintyResponse: 12,
    });
  });

  it.each(DIMENSION_ORDER)(
    "derives all six canonical %s pairs from the type system",
    (dimensionId) => {
      const styles = STYLE_IDS_BY_DIMENSION[dimensionId];
      expect(STYLE_PAIRS_BY_DIMENSION[dimensionId]).toEqual([
        [styles[0], styles[1]],
        [styles[0], styles[2]],
        [styles[0], styles[3]],
        [styles[1], styles[2]],
        [styles[1], styles[3]],
        [styles[2], styles[3]],
      ]);
    },
  );

  it("uses the same pair key regardless of pair direction", () => {
    expect(createStylePairKey("exploration", ["A", "B"])).toBe(
      createStylePairKey("exploration", ["B", "A"]),
    );
  });

  it.each(DIMENSION_ORDER)(
    "gives every Quick %s style three exposures with balanced direction",
    (dimensionId) => {
      const questions = createQuickQuestionBankFixture().questions.filter(
        (question) => question.dimensionId === dimensionId,
      );
      for (const styleId of STYLE_IDS_BY_DIMENSION[dimensionId]) {
        const yes = questions.filter(
          (question) => question.yesStyleId === styleId,
        ).length;
        const no = questions.filter(
          (question) => question.noStyleId === styleId,
        ).length;
        expect(yes + no).toBe(3);
        expect(Math.abs(yes - no)).toBe(1);
      }
    },
  );

  it("rotates Quick extra-Yes exposure evenly across ordinal style positions", () => {
    const bank = createQuickQuestionBankFixture();
    const heavyPositionCounts = [0, 0, 0, 0];
    for (const dimensionId of DIMENSION_ORDER) {
      const questions = bank.questions.filter(
        (question) => question.dimensionId === dimensionId,
      );
      STYLE_IDS_BY_DIMENSION[dimensionId].forEach((styleId, index) => {
        if (
          questions.filter((question) => question.yesStyleId === styleId)
            .length === 2
        ) {
          heavyPositionCounts[index] += 1;
        }
      });
    }
    expect(heavyPositionCounts).toEqual([2, 2, 2, 2]);
  });

  it.each(DIMENSION_ORDER)(
    "balances Quick %s high-discrimination exposure and designates every pair",
    (dimensionId) => {
      const questions = createQuickQuestionBankFixture().questions.filter(
        (question) => question.dimensionId === dimensionId,
      );
      expect(
        questions.filter((question) => question.isHighDiscrimination),
      ).toHaveLength(HIGH_DISCRIMINATION_COUNTS_BY_MODE.quick);
      expect(
        questions.every((question) => question.isDesignatedPairTieBreak),
      ).toBe(true);
      for (const styleId of STYLE_IDS_BY_DIMENSION[dimensionId]) {
        expect(
          questions.filter(
            (question) =>
              question.isHighDiscrimination &&
              question.pair.includes(styleId),
          ),
        ).toHaveLength(2);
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
    "uses two reversed, distinct Deep scenarios for every %s pair",
    (dimensionId) => {
      const questions = createDeepQuestionBankFixture().questions.filter(
        (question) => question.dimensionId === dimensionId,
      );
      for (let pairOrder = 1; pairOrder <= 6; pairOrder += 1) {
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
      }
    },
  );
});
