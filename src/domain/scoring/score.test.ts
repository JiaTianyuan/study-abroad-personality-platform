import { describe, expect, it } from "vitest";
import {
  generateAllPersonalityTypeCodes,
  isPersonalityTypeCode,
  parsePersonalityTypeCode,
  type DimensionId,
  type StyleId,
} from "../type-system";
import { LONG_SAME_ANSWER_RUN_THRESHOLD } from "./constants";
import { ScoringError } from "./errors";
import { scoreAssessment } from "./score";
import {
  cloneFixture,
  createDeepQuestionBankFixture,
  createQuickQuestionBankFixture,
  createResponseFixture,
  createResponseForWinningStyles,
} from "./test-fixtures";
import type {
  AssessmentResponse,
  BinaryQuestionBank,
  TieBreakLevel,
} from "./types";

const FIRST_STYLES: Readonly<Record<DimensionId, StyleId>> = {
  exploration: "N",
  taskPlanning: "W",
  socialConnection: "G",
  uncertaintyResponse: "C",
};

function errorCode(run: () => unknown): string | undefined {
  try {
    run();
  } catch (error) {
    return error instanceof ScoringError ? error.code : undefined;
  }
  return undefined;
}

function totalPoints(result: ReturnType<typeof scoreAssessment>): number {
  return Object.values(result.dimensions).reduce(
    (assessmentTotal, dimension) =>
      assessmentTotal +
      Object.values(dimension.totals).reduce(
        (dimensionTotal, value) => dimensionTotal + (value ?? 0),
        0,
      ),
    0,
  );
}

function findQuickResponse(
  level: TieBreakLevel,
  requireCycle = false,
): AssessmentResponse | undefined {
  const bank = createQuickQuestionBankFixture();
  const explorationIndexes = bank.questions
    .map((question, index) => ({ question, index }))
    .filter(({ question }) => question.dimensionId === "exploration");
  const base = createResponseForWinningStyles(bank, FIRST_STYLES);
  for (let mask = 0; mask < 2 ** explorationIndexes.length; mask += 1) {
    const response = cloneFixture(base);
    explorationIndexes.forEach(({ index }, bit) => {
      response.answers[index].value = mask & (1 << bit) ? "yes" : "no";
    });
    const result = scoreAssessment(bank, response).dimensions.exploration;
    if (result.tieBreakLevel === level && (!requireCycle || result.cycleDetected)) {
      return response;
    }
  }
  return undefined;
}

function findDeepResponse(level: TieBreakLevel): AssessmentResponse | undefined {
  const bank = createDeepQuestionBankFixture();
  const explorationIndexes = bank.questions
    .map((question, index) => ({ question, index }))
    .filter(({ question }) => question.dimensionId === "exploration");
  const base = createResponseForWinningStyles(bank, FIRST_STYLES);
  for (let mask = 0; mask < 2 ** explorationIndexes.length; mask += 1) {
    const response = cloneFixture(base);
    explorationIndexes.forEach(({ index }, bit) => {
      response.answers[index].value = mask & (1 << bit) ? "yes" : "no";
    });
    if (
      scoreAssessment(bank, response).dimensions.exploration.tieBreakLevel ===
      level
    ) {
      return response;
    }
  }
  return undefined;
}

function findQuickCycleResponse(): AssessmentResponse | undefined {
  const bank = createQuickQuestionBankFixture();
  const explorationIndexes = bank.questions
    .map((question, index) => ({ question, index }))
    .filter(({ question }) => question.dimensionId === "exploration");
  const base = createResponseForWinningStyles(bank, FIRST_STYLES);
  for (let mask = 0; mask < 2 ** explorationIndexes.length; mask += 1) {
    const response = cloneFixture(base);
    explorationIndexes.forEach(({ index }, bit) => {
      response.answers[index].value = mask & (1 << bit) ? "yes" : "no";
    });
    if (scoreAssessment(bank, response).dimensions.exploration.cycleDetected) {
      return response;
    }
  }
  return undefined;
}

describe("scoreAssessment binary paired comparison", () => {
  it("returns identical results for identical input", () => {
    const bank = createQuickQuestionBankFixture();
    const response = createResponseFixture(bank);
    expect(scoreAssessment(bank, response)).toEqual(
      scoreAssessment(bank, response),
    );
  });

  it.each([
    ["quick", createQuickQuestionBankFixture],
    ["deep", createDeepQuestionBankFixture],
  ] as const)("awards exactly one point for every %s answer", (_, createBank) => {
    const bank = createBank();
    const result = scoreAssessment(bank, createResponseFixture(bank));
    expect(totalPoints(result)).toBe(bank.questions.length);
  });

  it("maps Yes to yesStyleId and No to noStyleId", () => {
    const bank = createQuickQuestionBankFixture();
    const yesQuestion = bank.questions[0];
    const noQuestion = bank.questions[1];
    const response = createResponseFixture(bank, (question) =>
      question.id === noQuestion.id ? "no" : "yes",
    );
    const result = scoreAssessment(bank, response);
    expect(result.dimensions.exploration.totals[yesQuestion.yesStyleId]).toBeGreaterThan(0);
    expect(result.dimensions.exploration.totals[noQuestion.noStyleId]).toBeGreaterThan(0);
  });

  it("uses the same one-point rule in Deep mode", () => {
    const bank = createDeepQuestionBankFixture();
    const result = scoreAssessment(bank, createResponseFixture(bank));
    expect(totalPoints(result)).toBe(36);
    expect(
      Object.values(result.dimensions.exploration.totals).reduce(
        (sum, value) => sum + (value ?? 0),
        0,
      ),
    ).toBe(9);
  });

  it("scores all four dimensions independently in approved code order", () => {
    const bank = createQuickQuestionBankFixture();
    const response = createResponseForWinningStyles(bank, {
      exploration: "B",
      taskPlanning: "Z",
      socialConnection: "L",
      uncertaintyResponse: "U",
    });
    const result = scoreAssessment(bank, response);
    expect(result.typeCode).toBe("BZLU");
    expect(result.dimensions.exploration.winningStyleId).toBe("B");
    expect(result.dimensions.taskPlanning.winningStyleId).toBe("Z");
    expect(result.dimensions.socialConnection.winningStyleId).toBe("L");
    expect(result.dimensions.uncertaintyResponse.winningStyleId).toBe("U");
    expect(isPersonalityTypeCode(result.typeCode)).toBe(true);
  });

  it("keeps all 81 fixed type codes reachable", () => {
    const bank = createQuickQuestionBankFixture();
    for (const code of generateAllPersonalityTypeCodes()) {
      const [exploration, taskPlanning, socialConnection, uncertaintyResponse] =
        parsePersonalityTypeCode(code);
      const response = createResponseForWinningStyles(bank, {
        exploration,
        taskPlanning,
        socialConnection,
        uncertaintyResponse,
      });
      expect(scoreAssessment(bank, response).typeCode).toBe(code);
    }
  });

  it("rejects an invalid question bank before scoring", () => {
    const bank = cloneFixture(createQuickQuestionBankFixture());
    bank.questions.pop();
    expect(
      errorCode(() =>
        scoreAssessment(
          bank as unknown as BinaryQuestionBank,
          createResponseFixture(bank as unknown as BinaryQuestionBank),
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

  it("rejects an invalid binary answer value", () => {
    const bank = createQuickQuestionBankFixture();
    const response = cloneFixture(createResponseFixture(bank));
    Object.assign(response.answers[0], { value: "maybe" });
    expect(errorCode(() => scoreAssessment(bank, response))).toBe(
      "invalid-answer-value",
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
    const result = scoreAssessment(
      bank,
      createResponseForWinningStyles(bank, FIRST_STYLES),
    );
    expect(result.dimensions.exploration.tieBreakLevel).toBe("total-score");
  });

  it("records unresolved Quick head-to-head evidence before later tie levels", () => {
    const bank = createQuickQuestionBankFixture();
    const result = scoreAssessment(bank, createResponseFixture(bank));
    const exploration = result.dimensions.exploration;
    expect(
      exploration.tieBreakTrace.some(({ level }) => level === "head-to-head"),
    ).toBe(true);
    expect(
      exploration.headToHeadScores.some(
        ({ firstStyleScore, secondStyleScore }) =>
          firstStyleScore === 1 && secondStyleScore === 1,
      ),
    ).toBe(true);
  });

  it("records a stable Deep head-to-head majority", () => {
    const bank = createDeepQuestionBankFixture();
    const response = createResponseFixture(bank);
    const result = scoreAssessment(bank, response);
    const pair = result.dimensions.exploration.headToHeadScores[0];
    expect(pair.firstStyleScore).toBe(2);
    expect(pair.secondStyleScore).toBe(1);
    expect(pair.winningStyleId).toBe(pair.pair[0]);
  });

  it("uses high-discrimination scores after unresolved head-to-head evidence", () => {
    const bank = createQuickQuestionBankFixture();
    const response = findQuickResponse("high-discrimination");
    expect(response).toBeDefined();
    expect(
      scoreAssessment(bank, response!).dimensions.exploration.tieBreakLevel,
    ).toBe("high-discrimination");
  });

  it("uses designated pair questions after earlier tie levels remain tied", () => {
    const bank = createDeepQuestionBankFixture();
    const response = findDeepResponse("designated-pair-question");
    expect(response).toBeDefined();
    const result = scoreAssessment(bank, response!).dimensions.exploration;
    expect(result.tieBreakLevel).toBe("designated-pair-question");
    expect(result.decidingPairKey).toBeDefined();
    expect(result.decidingQuestionId).toBeDefined();
  });

  it("accepts and records a non-transitive preference cycle", () => {
    const bank = createQuickQuestionBankFixture();
    const response = findQuickCycleResponse();
    expect(response).toBeDefined();
    const result = scoreAssessment(bank, response!).dimensions.exploration;
    expect(result.cycleDetected).toBe(true);
    expect(result.winningStyleId).toBeDefined();
  });

  it("emits all-Yes and long-run quality hints without invalidating scoring", () => {
    const bank = createQuickQuestionBankFixture();
    const result = scoreAssessment(bank, createResponseFixture(bank));
    expect(result.qualityFlags.map(({ code }) => code)).toContain("all-yes");
    expect(result.qualityFlags.map(({ code }) => code)).toContain(
      "long-same-answer-run",
    );
    expect(totalPoints(result)).toBe(24);
  });

  it("emits an all-No quality hint", () => {
    const bank = createQuickQuestionBankFixture();
    const result = scoreAssessment(
      bank,
      createResponseFixture(bank, () => "no"),
    );
    expect(result.qualityFlags.map(({ code }) => code)).toContain("all-no");
    expect(totalPoints(result)).toBe(24);
  });

  it("detects a fixed-threshold long same-answer run in bank order", () => {
    const bank = createQuickQuestionBankFixture();
    const response = createResponseFixture(bank, (_, index) =>
      index < LONG_SAME_ANSWER_RUN_THRESHOLD
        ? "yes"
        : index % 2 === 0
          ? "yes"
          : "no",
    );
    const flag = scoreAssessment(bank, response).qualityFlags.find(
      ({ code }) => code === "long-same-answer-run",
    );
    expect(flag).toMatchObject({
      code: "long-same-answer-run",
      value: "yes",
      runLength: LONG_SAME_ANSWER_RUN_THRESHOLD + 1,
    });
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

  it("reports scoring, bank, mode, and question-count versions", () => {
    const bank = createQuickQuestionBankFixture();
    const result = scoreAssessment(bank, createResponseFixture(bank));
    expect(result).toMatchObject({
      typeSystemVersion: "v3.0.0",
      scoringRulesVersion: "binary-scoring-81-v1",
      questionBankVersion: "fixture-quick-binary-81-v1",
      mode: "quick",
      scoredQuestionCount: 24,
    });
  });
});
