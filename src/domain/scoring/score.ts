import {
  createPersonalityTypeCode,
  DIMENSION_ORDER,
  STYLE_IDS_BY_DIMENSION,
  TYPE_SYSTEM_VERSION,
  type DimensionId,
  type StyleId,
} from "../type-system";
import {
  BINARY_ANSWER_SCORE,
  LONG_SAME_ANSWER_RUN_THRESHOLD,
  SCORING_RULES_VERSION,
} from "./constants";
import { ScoringError } from "./errors";
import type {
  AssessmentResponse,
  AssessmentScoreResult,
  BinaryAnswerValue,
  BinaryQuestionBank,
  BinaryScoringQuestion,
  DimensionScoreResult,
  HeadToHeadScore,
  QuestionId,
  ResponseQualityFlag,
  StylePairKey,
  StyleScoreTotals,
  TieBreakLevel,
  TieBreakTraceStep,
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
  score: number = BINARY_ANSWER_SCORE,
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
  const highest = Math.max(
    ...candidates.map((styleId) => scoreForStyle(totals, styleId)),
  );
  return candidates.filter(
    (styleId) => scoreForStyle(totals, styleId) === highest,
  );
}

function winningStyleFor(
  question: BinaryScoringQuestion,
  value: BinaryAnswerValue,
): StyleId {
  return value === "yes" ? question.yesStyleId : question.noStyleId;
}

function createHeadToHeadScores(
  questions: readonly BinaryScoringQuestion[],
  answersByQuestionId: ReadonlyMap<
    QuestionId,
    AssessmentResponse["answers"][number]
  >,
): HeadToHeadScore[] {
  const questionsByPair = new Map<StylePairKey, BinaryScoringQuestion[]>();
  for (const question of questions) {
    const pairQuestions = questionsByPair.get(question.pairKey) ?? [];
    pairQuestions.push(question);
    questionsByPair.set(question.pairKey, pairQuestions);
  }

  return [...questionsByPair.values()]
    .sort((left, right) => left[0].pairOrder - right[0].pairOrder)
    .map((pairQuestions) => {
      const pair = pairQuestions[0].pair;
      let firstStyleScore = 0;
      let secondStyleScore = 0;
      for (const question of pairQuestions) {
        const answer = answersByQuestionId.get(question.id)!;
        const winner = winningStyleFor(question, answer.value);
        if (winner === pair[0]) {
          firstStyleScore += BINARY_ANSWER_SCORE;
        } else {
          secondStyleScore += BINARY_ANSWER_SCORE;
        }
      }
      return {
        pairKey: pairQuestions[0].pairKey,
        pair,
        questionIds: pairQuestions.map(({ id }) => id),
        firstStyleScore,
        secondStyleScore,
        ...(firstStyleScore === secondStyleScore
          ? {}
          : {
              winningStyleId:
                firstStyleScore > secondStyleScore ? pair[0] : pair[1],
            }),
      };
    });
}

function containsDirectedCycle(
  candidates: readonly StyleId[],
  headToHeadScores: readonly HeadToHeadScore[],
): boolean {
  if (candidates.length < 3) {
    return false;
  }
  const candidateSet = new Set(candidates);
  const edges = new Map<StyleId, StyleId[]>(
    candidates.map((styleId) => [styleId, []]),
  );
  for (const score of headToHeadScores) {
    if (
      score.winningStyleId === undefined ||
      !candidateSet.has(score.pair[0]) ||
      !candidateSet.has(score.pair[1])
    ) {
      continue;
    }
    const loser =
      score.winningStyleId === score.pair[0] ? score.pair[1] : score.pair[0];
    edges.get(score.winningStyleId)!.push(loser);
  }

  const visiting = new Set<StyleId>();
  const visited = new Set<StyleId>();
  const visit = (styleId: StyleId): boolean => {
    if (visiting.has(styleId)) return true;
    if (visited.has(styleId)) return false;
    visiting.add(styleId);
    for (const next of edges.get(styleId) ?? []) {
      if (visit(next)) return true;
    }
    visiting.delete(styleId);
    visited.add(styleId);
    return false;
  };
  return candidates.some((styleId) => visit(styleId));
}

function resolveDimension(
  dimensionId: DimensionId,
  questions: readonly BinaryScoringQuestion[],
  totals: StyleScoreTotals,
  highDiscriminationTotals: StyleScoreTotals,
  answersByQuestionId: ReadonlyMap<
    QuestionId,
    AssessmentResponse["answers"][number]
  >,
): DimensionScoreResult {
  const trace: TieBreakTraceStep[] = [];
  const allStyles = STYLE_IDS_BY_DIMENSION[dimensionId];
  const headToHeadScores = createHeadToHeadScores(
    questions,
    answersByQuestionId,
  );
  let candidates = keepHighest(allStyles, totals);
  trace.push({
    level: "total-score",
    candidatesBefore: [...allStyles],
    candidatesAfter: [...candidates],
    scores: totals,
  });

  const result = (
    winningStyleId: StyleId,
    tieBreakLevel: TieBreakLevel,
    cycleDetected: boolean,
    details: Readonly<{
      decidingPairKey?: StylePairKey;
      decidingQuestionId?: QuestionId;
    }> = {},
  ): DimensionScoreResult => ({
    dimensionId,
    winningStyleId,
    totals,
    highDiscriminationTotals,
    headToHeadScores,
    tieBreakLevel,
    tieBreakTrace: trace,
    cycleDetected,
    ...details,
  });

  if (candidates.length === 1) {
    return result(candidates[0], "total-score", false);
  }

  const initialTiedCandidates = [...candidates];
  const cycleDetected = containsDirectedCycle(
    initialTiedCandidates,
    headToHeadScores,
  );
  const headToHeadTotals = createTotals(dimensionId);
  const candidateSet = new Set(candidates);
  for (const score of headToHeadScores) {
    if (!candidateSet.has(score.pair[0]) || !candidateSet.has(score.pair[1])) {
      continue;
    }
    addScore(headToHeadTotals, score.pair[0], score.firstStyleScore);
    addScore(headToHeadTotals, score.pair[1], score.secondStyleScore);
  }
  const beforeHeadToHead = [...candidates];
  candidates = keepHighest(candidates, headToHeadTotals);
  trace.push({
    level: "head-to-head",
    candidatesBefore: beforeHeadToHead,
    candidatesAfter: [...candidates],
    scores: headToHeadTotals,
  });
  if (candidates.length === 1) {
    const directPair =
      beforeHeadToHead.length === 2
        ? headToHeadScores.find(
            ({ pair }) =>
              beforeHeadToHead.includes(pair[0]) &&
              beforeHeadToHead.includes(pair[1]),
          )
        : undefined;
    return result(candidates[0], "head-to-head", cycleDetected, {
      decidingPairKey: directPair?.pairKey,
    });
  }

  const beforeHighDiscrimination = [...candidates];
  candidates = keepHighest(candidates, highDiscriminationTotals);
  trace.push({
    level: "high-discrimination",
    candidatesBefore: beforeHighDiscrimination,
    candidatesAfter: [...candidates],
    scores: highDiscriminationTotals,
  });
  if (candidates.length === 1) {
    return result(
      candidates[0],
      "high-discrimination",
      cycleDetected,
    );
  }

  const designatedQuestions = questions
    .filter((question) => question.isDesignatedPairTieBreak)
    .sort((left, right) => left.pairOrder - right.pairOrder);
  let decidingQuestion: BinaryScoringQuestion | undefined;
  for (const question of designatedQuestions) {
    if (
      !candidates.includes(question.pair[0]) ||
      !candidates.includes(question.pair[1])
    ) {
      continue;
    }
    const answer = answersByQuestionId.get(question.id)!;
    const winner = winningStyleFor(question, answer.value);
    const loser = winner === question.pair[0] ? question.pair[1] : question.pair[0];
    const before = [...candidates];
    candidates = candidates.filter((styleId) => styleId !== loser);
    trace.push({
      level: "designated-pair-question",
      candidatesBefore: before,
      candidatesAfter: [...candidates],
      pairKey: question.pairKey,
      questionId: question.id,
      eliminatedStyleId: loser,
    });
    decidingQuestion = question;
    if (candidates.length === 1) {
      return result(
        candidates[0],
        "designated-pair-question",
        cycleDetected,
        {
          decidingPairKey: question.pairKey,
          decidingQuestionId: question.id,
        },
      );
    }
  }

  const beforeStyleOrder = [...candidates];
  const winningStyleId = allStyles.find((styleId) =>
    candidates.includes(styleId),
  )!;
  candidates = [winningStyleId];
  trace.push({
    level: "style-order",
    candidatesBefore: beforeStyleOrder,
    candidatesAfter: [...candidates],
  });
  return result(winningStyleId, "style-order", cycleDetected, {
    decidingPairKey: decidingQuestion?.pairKey,
    decidingQuestionId: decidingQuestion?.id,
  });
}

function createQualityFlags(
  questionBank: BinaryQuestionBank,
  answersByQuestionId: ReadonlyMap<
    QuestionId,
    AssessmentResponse["answers"][number]
  >,
): ResponseQualityFlag[] {
  const orderedAnswers = questionBank.questions.map(
    (question) => answersByQuestionId.get(question.id)!,
  );
  const flags: ResponseQualityFlag[] = [];
  if (orderedAnswers.every(({ value }) => value === "yes")) {
    flags.push({ code: "all-yes" });
  }
  if (orderedAnswers.every(({ value }) => value === "no")) {
    flags.push({ code: "all-no" });
  }

  let runStart = 0;
  const recordRun = (runEnd: number) => {
    const runLength = runEnd - runStart;
    if (runLength < LONG_SAME_ANSWER_RUN_THRESHOLD) return;
    flags.push({
      code: "long-same-answer-run",
      value: orderedAnswers[runStart].value,
      runLength,
      startQuestionId: orderedAnswers[runStart].questionId,
      endQuestionId: orderedAnswers[runEnd - 1].questionId,
    });
  };
  for (let index = 1; index <= orderedAnswers.length; index += 1) {
    if (
      index === orderedAnswers.length ||
      orderedAnswers[index].value !== orderedAnswers[runStart].value
    ) {
      recordRun(index);
      runStart = index;
    }
  }
  return flags;
}

export function scoreAssessment(
  questionBank: BinaryQuestionBank,
  response: AssessmentResponse,
): AssessmentScoreResult {
  const validation = validateQuestionBank(questionBank);
  if (!validation.valid) {
    throw new ScoringError(
      "invalid-question-bank",
      "Binary question bank failed scoring validation.",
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
    const rawValue: string = answer.value;
    if (rawValue !== "yes" && rawValue !== "no") {
      throw new ScoringError(
        "invalid-answer-value",
        `Question "${answer.questionId}" has invalid binary answer "${rawValue}".`,
        { questionId: answer.questionId, answerValue: rawValue },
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

  for (const question of questionBank.questions) {
    const answer = answersByQuestionId.get(question.id)!;
    const winningStyleId = winningStyleFor(question, answer.value);
    addScore(totals[question.dimensionId], winningStyleId);
    if (question.isHighDiscrimination) {
      addScore(
        highDiscriminationTotals[question.dimensionId],
        winningStyleId,
      );
    }
  }

  const dimensions = Object.fromEntries(
    DIMENSION_ORDER.map((dimensionId) => [
      dimensionId,
      resolveDimension(
        dimensionId,
        questionBank.questions.filter(
          (question) => question.dimensionId === dimensionId,
        ),
        totals[dimensionId],
        highDiscriminationTotals[dimensionId],
        answersByQuestionId,
      ),
    ]),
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
    questionBankVersion: questionBank.version,
    mode: questionBank.mode,
    typeCode,
    dimensions,
    scoredQuestionCount: questionBank.questions.length,
    qualityFlags: createQualityFlags(questionBank, answersByQuestionId),
  };
}
