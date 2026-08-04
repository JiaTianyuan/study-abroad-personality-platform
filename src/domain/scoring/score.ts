import {
  createPersonalityTypeCode,
  DIMENSION_ORDER,
  STYLE_IDS_BY_DIMENSION,
  TYPE_SYSTEM_VERSION,
  type DimensionId,
  type StyleId,
} from "../type-system";
import {
  DEEP_PRIMARY_SCORE,
  DEEP_SECONDARY_SCORE,
  QUICK_PRIMARY_SCORE,
  SCORING_RULES_VERSION,
} from "./constants";
import { ScoringError } from "./errors";
import type {
  AssessmentResponse,
  AssessmentScoreResult,
  DimensionScoreResult,
  QuestionBank,
  QuestionId,
  ScoringQuestion,
  StyleScoreTotals,
} from "./types";
import { validateQuestionBank } from "./validate";

type MutableStyleTotals = Partial<Record<StyleId, number>>;

function createTotals(dimensionId: DimensionId): MutableStyleTotals {
  return Object.fromEntries(
    STYLE_IDS_BY_DIMENSION[dimensionId].map((styleId) => [styleId, 0]),
  ) as MutableStyleTotals;
}

function addScore(
  totals: MutableStyleTotals,
  styleId: StyleId,
  score: number,
): void {
  totals[styleId] = (totals[styleId] ?? 0) + score;
}

function scoreForStyle(totals: StyleScoreTotals, styleId: StyleId): number {
  return totals[styleId] ?? 0;
}

function keepHighest(
  candidates: readonly StyleId[],
  totals: StyleScoreTotals,
): StyleId[] {
  const highest = Math.max(...candidates.map((styleId) => scoreForStyle(totals, styleId)));
  return candidates.filter(
    (styleId) => scoreForStyle(totals, styleId) === highest,
  );
}

function resolveDimension(
  dimensionId: DimensionId,
  totals: StyleScoreTotals,
  highDiscriminationTotals: StyleScoreTotals,
  tieBreakQuestionTotals: ReadonlyMap<QuestionId, StyleScoreTotals>,
  tieBreakQuestions: readonly ScoringQuestion[],
): DimensionScoreResult {
  let candidates = keepHighest(STYLE_IDS_BY_DIMENSION[dimensionId], totals);
  if (candidates.length === 1) {
    return {
      dimensionId,
      winningStyleId: candidates[0],
      totals,
      highDiscriminationTotals,
      tieBreakLevel: "total-score",
    };
  }

  candidates = keepHighest(candidates, highDiscriminationTotals);
  if (candidates.length === 1) {
    return {
      dimensionId,
      winningStyleId: candidates[0],
      totals,
      highDiscriminationTotals,
      tieBreakLevel: "high-discrimination",
    };
  }

  for (const question of tieBreakQuestions) {
    const questionTotals = tieBreakQuestionTotals.get(question.id);
    if (!questionTotals) {
      continue;
    }
    candidates = keepHighest(candidates, questionTotals);
    if (candidates.length === 1) {
      return {
        dimensionId,
        winningStyleId: candidates[0],
        totals,
        highDiscriminationTotals,
        tieBreakLevel: "tie-break-question",
        decidingTieBreakQuestionId: question.id,
      };
    }
  }

  const winningStyleId = STYLE_IDS_BY_DIMENSION[dimensionId].find((styleId) =>
    candidates.some((candidate) => candidate === styleId),
  )!;

  return {
    dimensionId,
    winningStyleId,
    totals,
    highDiscriminationTotals,
    tieBreakLevel: "style-order",
  };
}

export function scoreAssessment(
  questionBank: QuestionBank,
  response: AssessmentResponse,
): AssessmentScoreResult {
  const validation = validateQuestionBank(questionBank);
  if (!validation.valid) {
    throw new ScoringError(
      "invalid-question-bank",
      "Question bank failed scoring validation.",
      { validationIssues: validation.issues },
    );
  }

  if (response.mode !== questionBank.mode) {
    throw new ScoringError(
      "mode-mismatch",
      `Response mode "${response.mode}" does not match question bank mode "${questionBank.mode}".`,
    );
  }

  const questionsById = new Map(
    questionBank.questions.map((question) => [question.id, question]),
  );
  const answersByQuestionId = new Map<
    QuestionId,
    AssessmentResponse["answers"][number]
  >();

  for (const answer of response.answers) {
    const question = questionsById.get(answer.questionId);
    if (!question) {
      throw new ScoringError(
        "unknown-question",
        `Answer references unknown question "${answer.questionId}".`,
        { questionId: answer.questionId },
      );
    }
    if (answersByQuestionId.has(answer.questionId)) {
      throw new ScoringError(
        "duplicate-answer",
        `Question "${answer.questionId}" has more than one answer.`,
        { questionId: answer.questionId },
      );
    }
    if (!question.options.some((option) => option.id === answer.optionId)) {
      throw new ScoringError(
        "invalid-option",
        `Option "${answer.optionId}" does not belong to question "${answer.questionId}".`,
        { questionId: answer.questionId, optionId: answer.optionId },
      );
    }
    answersByQuestionId.set(answer.questionId, answer);
  }

  for (const question of questionBank.questions) {
    if (!answersByQuestionId.has(question.id)) {
      throw new ScoringError(
        "missing-answer",
        `Question "${question.id}" has no answer.`,
        { questionId: question.id },
      );
    }
  }

  const totals = Object.fromEntries(
    DIMENSION_ORDER.map((dimensionId) => [dimensionId, createTotals(dimensionId)]),
  ) as Record<DimensionId, MutableStyleTotals>;
  const highDiscriminationTotals = Object.fromEntries(
    DIMENSION_ORDER.map((dimensionId) => [dimensionId, createTotals(dimensionId)]),
  ) as Record<DimensionId, MutableStyleTotals>;
  const tieBreakQuestionTotals = new Map<QuestionId, MutableStyleTotals>();

  for (const question of questionBank.questions) {
    const answer = answersByQuestionId.get(question.id)!;
    const option = question.options.find(
      (candidate) => candidate.id === answer.optionId,
    )!;
    const primaryScore =
      question.mode === "quick" ? QUICK_PRIMARY_SCORE : DEEP_PRIMARY_SCORE;
    const secondaryStyleId = (option as { secondaryStyleId?: StyleId })
      .secondaryStyleId;

    addScore(totals[question.dimensionId], option.primaryStyleId, primaryScore);
    if (question.isHighDiscrimination) {
      addScore(
        highDiscriminationTotals[question.dimensionId],
        option.primaryStyleId,
        primaryScore,
      );
    }

    const questionTotals = createTotals(question.dimensionId);
    addScore(questionTotals, option.primaryStyleId, primaryScore);

    if (question.mode === "deep" && secondaryStyleId !== undefined) {
      addScore(
        totals[question.dimensionId],
        secondaryStyleId,
        DEEP_SECONDARY_SCORE,
      );
      if (question.isHighDiscrimination) {
        addScore(
          highDiscriminationTotals[question.dimensionId],
          secondaryStyleId,
          DEEP_SECONDARY_SCORE,
        );
      }
      addScore(questionTotals, secondaryStyleId, DEEP_SECONDARY_SCORE);
    }

    if (question.isTieBreak) {
      tieBreakQuestionTotals.set(question.id, questionTotals);
    }
  }

  const dimensions = Object.fromEntries(
    DIMENSION_ORDER.map((dimensionId) => {
      const tieBreakQuestions = questionBank.questions
        .filter(
          (question) =>
            question.dimensionId === dimensionId && question.isTieBreak,
        )
        .sort(
          (left, right) =>
            (left.tieBreakOrder ?? 0) - (right.tieBreakOrder ?? 0),
        );

      return [
        dimensionId,
        resolveDimension(
          dimensionId,
          totals[dimensionId],
          highDiscriminationTotals[dimensionId],
          tieBreakQuestionTotals,
          tieBreakQuestions,
        ),
      ];
    }),
  ) as Record<DimensionId, DimensionScoreResult>;

  const typeCode = createPersonalityTypeCode(
    dimensions.exploration.winningStyleId as "A" | "B" | "C" | "D",
    dimensions.taskPlanning.winningStyleId as "W" | "X" | "Y" | "Z",
    dimensions.socialConnection.winningStyleId as "G" | "H" | "K" | "L",
    dimensions.uncertaintyResponse.winningStyleId as "M" | "R" | "U" | "V",
  );

  return {
    typeSystemVersion: TYPE_SYSTEM_VERSION,
    scoringRulesVersion: SCORING_RULES_VERSION,
    mode: questionBank.mode,
    typeCode,
    dimensions,
    scoredQuestionCount: questionBank.questions.length,
  };
}
