import { describe, expect, it } from "vitest";
import { isPersonalityTypeCode } from "../type-system";
import { ScoringError } from "./errors";
import { scoreAssessment } from "./score";
import {
  cloneFixture,
  createDeepQuestionBankFixture,
  createQuickQuestionBankFixture,
  createResponseFixture,
} from "./test-fixtures";
import type { QuestionBank } from "./types";

function errorCode(run: () => unknown): string | undefined {
  try {
    run();
  } catch (error) {
    return error instanceof ScoringError ? error.code : undefined;
  }
  return undefined;
}

describe("scoreAssessment", () => {
  it("returns identical results for identical input", () => {
    const bank = createQuickQuestionBankFixture();
    const response = createResponseFixture(bank);
    expect(scoreAssessment(bank, response)).toEqual(
      scoreAssessment(bank, response),
    );
  });

  it("awards one point per selected Quick primary style", () => {
    const bank = createQuickQuestionBankFixture();
    const result = scoreAssessment(bank, createResponseFixture(bank));
    expect(result.dimensions.exploration.totals).toEqual({
      A: 5,
      B: 0,
      C: 0,
      D: 0,
    });
  });

  it("awards two primary and one secondary point in Deep mode", () => {
    const bank = createDeepQuestionBankFixture();
    const result = scoreAssessment(bank, createResponseFixture(bank));
    expect(result.dimensions.exploration.totals).toEqual({
      A: 26,
      B: 13,
      C: 0,
      D: 0,
    });
  });

  it("scores all four dimensions independently in approved code order", () => {
    const bank = createQuickQuestionBankFixture();
    const response = createResponseFixture(bank, (dimensionId) => ({
      exploration: 0,
      taskPlanning: 1,
      socialConnection: 2,
      uncertaintyResponse: 3,
    })[dimensionId]);
    const result = scoreAssessment(bank, response);

    expect(result.typeCode).toBe("AXKV");
    expect(result.dimensions.exploration.winningStyleId).toBe("A");
    expect(result.dimensions.taskPlanning.winningStyleId).toBe("X");
    expect(result.dimensions.socialConnection.winningStyleId).toBe("K");
    expect(result.dimensions.uncertaintyResponse.winningStyleId).toBe("V");
    expect(isPersonalityTypeCode(result.typeCode)).toBe(true);
  });

  it("rejects an invalid question bank before scoring", () => {
    const bank = cloneFixture(createQuickQuestionBankFixture());
    bank.questions.pop();
    expect(
      errorCode(() =>
        scoreAssessment(
          bank as unknown as QuestionBank,
          createResponseFixture(bank as unknown as QuestionBank),
        ),
      ),
    ).toBe("invalid-question-bank");
  });

  it("rejects a missing answer", () => {
    const bank = createQuickQuestionBankFixture();
    const response = cloneFixture(createResponseFixture(bank));
    response.answers.pop();
    expect(errorCode(() => scoreAssessment(bank, response))).toBe(
      "missing-answer",
    );
  });

  it("rejects an unknown question", () => {
    const bank = createQuickQuestionBankFixture();
    const response = cloneFixture(createResponseFixture(bank));
    response.answers[0].questionId = "question:fixture:unknown";
    expect(errorCode(() => scoreAssessment(bank, response))).toBe(
      "unknown-question",
    );
  });

  it("rejects an invalid option", () => {
    const bank = createQuickQuestionBankFixture();
    const response = cloneFixture(createResponseFixture(bank));
    response.answers[0].optionId = "option:fixture:unknown";
    expect(errorCode(() => scoreAssessment(bank, response))).toBe(
      "invalid-option",
    );
  });

  it("rejects duplicate answers", () => {
    const bank = createQuickQuestionBankFixture();
    const response = cloneFixture(createResponseFixture(bank));
    response.answers.push(response.answers[0]);
    expect(errorCode(() => scoreAssessment(bank, response))).toBe(
      "duplicate-answer",
    );
  });

  it("rejects response mode mismatch", () => {
    const bank = createQuickQuestionBankFixture();
    const response = cloneFixture(createResponseFixture(bank));
    response.mode = "deep";
    expect(errorCode(() => scoreAssessment(bank, response))).toBe(
      "mode-mismatch",
    );
  });

  it("uses total score when there is a unique leader", () => {
    const bank = createQuickQuestionBankFixture();
    const result = scoreAssessment(bank, createResponseFixture(bank));
    expect(result.dimensions.exploration.tieBreakLevel).toBe("total-score");
  });

  it("uses high-discrimination totals when overall totals tie", () => {
    const bank = createQuickQuestionBankFixture();
    const choices = [0, 1, 1, 0, 2];
    const response = createResponseFixture(bank, (dimensionId, index) =>
      dimensionId === "exploration" ? choices[index] : 0,
    );
    const result = scoreAssessment(bank, response);
    expect(result.dimensions.exploration.winningStyleId).toBe("A");
    expect(result.dimensions.exploration.tieBreakLevel).toBe(
      "high-discrimination",
    );
  });

  it("uses ordered tie-break questions when high-discrimination totals tie", () => {
    const bank = cloneFixture(createQuickQuestionBankFixture());
    bank.questions[1].isHighDiscrimination = true;
    const choices = [0, 1, 1, 0, 2];
    const response = createResponseFixture(bank, (dimensionId, index) =>
      dimensionId === "exploration" ? choices[index] : 0,
    );
    const result = scoreAssessment(bank, response);
    expect(result.dimensions.exploration.winningStyleId).toBe("A");
    expect(result.dimensions.exploration.tieBreakLevel).toBe(
      "tie-break-question",
    );
    expect(
      result.dimensions.exploration.decidingTieBreakQuestionId,
    ).toBe(bank.questions[0].id);
  });

  it("uses stable style order after all earlier tie levels remain tied", () => {
    const bank = cloneFixture(createQuickQuestionBankFixture());
    bank.questions[1].isHighDiscrimination = true;
    for (const question of bank.questions) {
      question.isTieBreak = false;
      delete question.tieBreakOrder;
    }
    const choices = [0, 1, 1, 0, 2];
    const response = createResponseFixture(bank, (dimensionId, index) =>
      dimensionId === "exploration" ? choices[index] : 0,
    );
    const result = scoreAssessment(bank, response);
    expect(result.dimensions.exploration.winningStyleId).toBe("A");
    expect(result.dimensions.exploration.tieBreakLevel).toBe("style-order");
    expect(
      result.dimensions.exploration.decidingTieBreakQuestionId,
    ).toBeUndefined();
  });

  it("does not mutate the question bank or response", () => {
    const bank = createDeepQuestionBankFixture();
    const response = createResponseFixture(bank);
    const bankBefore = JSON.stringify(bank);
    const responseBefore = JSON.stringify(response);
    scoreAssessment(bank, response);
    expect(JSON.stringify(bank)).toBe(bankBefore);
    expect(JSON.stringify(response)).toBe(responseBefore);
  });

  it("reports versions, mode, and scored question count", () => {
    const bank = createQuickQuestionBankFixture();
    const result = scoreAssessment(bank, createResponseFixture(bank));
    expect(result).toMatchObject({
      typeSystemVersion: "v2.0.0",
      scoringRulesVersion: "v2.0.0",
      mode: "quick",
      scoredQuestionCount: 20,
    });
  });
});
