import {
  DIMENSION_ORDER,
  STYLE_IDS_BY_DIMENSION,
  type DimensionId,
  type StyleId,
} from "../type-system";
import {
  createStylePairKey,
  STYLE_PAIRS_BY_DIMENSION,
} from "./constants";
import type {
  AssessmentResponse,
  BinaryAnswerValue,
  BinaryQuestionBank,
  BinaryScoringQuestion,
  DeepBinaryQuestionBank,
  PairOrder,
  QuestionId,
  QuickBinaryQuestionBank,
  ScenarioKey,
  ScoringMode,
  StylePair,
} from "./types";

export type Mutable<T> = T extends readonly (infer TItem)[]
  ? Mutable<TItem>[]
  : T extends object
    ? { -readonly [TKey in keyof T]: Mutable<T[TKey]> }
    : T;

const QUICK_YES_HEAVY_STYLE_INDEXES: Readonly<
  Record<DimensionId, readonly [number, number]>
> = {
  exploration: [0, 1],
  taskPlanning: [1, 2],
  socialConnection: [2, 3],
  uncertaintyResponse: [3, 0],
};

const QUICK_HIGH_PAIR_INDEXES = new Set([0, 2, 3, 5]);

function questionId(
  mode: ScoringMode,
  dimensionId: DimensionId,
  pairOrder: number,
  occurrence: number,
): QuestionId {
  return `question:fixture:${mode}:${dimensionId}:pair-${pairOrder}:scene-${occurrence}`;
}

function scenarioKey(
  mode: ScoringMode,
  dimensionId: DimensionId,
  pairOrder: number,
  occurrence: number,
): ScenarioKey {
  return `scenario.fixture.${mode}.${dimensionId}.pair-${pairOrder}.scene-${occurrence}`;
}

function findQuickYesStyles(
  dimensionId: DimensionId,
  pairs: readonly StylePair[],
): StyleId[] {
  const styles = STYLE_IDS_BY_DIMENSION[dimensionId];
  const heavyIndexes = QUICK_YES_HEAVY_STYLE_INDEXES[dimensionId];
  const targetCounts = styles.map((_, index) =>
    heavyIndexes.includes(index) ? 2 : 1,
  );

  for (let mask = 0; mask < 2 ** pairs.length; mask += 1) {
    const yesStyles = pairs.map((pair, pairIndex) =>
      mask & (1 << pairIndex) ? pair[0] : pair[1],
    );
    const counts = styles.map(
      (styleId) => yesStyles.filter((candidate) => candidate === styleId).length,
    );
    if (counts.every((count, index) => count === targetCounts[index])) {
      return yesStyles;
    }
  }
  throw new Error(`Unable to balance Quick directions for ${dimensionId}.`);
}

function createQuestion(
  mode: ScoringMode,
  dimensionId: DimensionId,
  pair: StylePair,
  pairIndex: number,
  occurrence: number,
  yesStyleId: StyleId,
  isHighDiscrimination: boolean,
  isDesignatedPairTieBreak: boolean,
): BinaryScoringQuestion {
  const id = questionId(mode, dimensionId, pairIndex + 1, occurrence);
  const noStyleId = pair.find((styleId) => styleId !== yesStyleId)!;
  return {
    id,
    contentKey: `scoring.fixture.${mode}.${dimensionId}.pair-${pairIndex + 1}.scene-${occurrence}`,
    scenarioKey: scenarioKey(
      mode,
      dimensionId,
      pairIndex + 1,
      occurrence,
    ),
    mode,
    dimensionId,
    pair,
    pairKey: createStylePairKey(dimensionId, pair),
    pairOrder: (pairIndex + 1) as PairOrder,
    yesStyleId,
    noStyleId,
    isHighDiscrimination,
    isDesignatedPairTieBreak,
  } as BinaryScoringQuestion;
}

export function createQuickQuestionBankFixture(): QuickBinaryQuestionBank {
  const questions: BinaryScoringQuestion[] = [];
  for (const dimensionId of DIMENSION_ORDER) {
    const pairs = STYLE_PAIRS_BY_DIMENSION[dimensionId];
    const yesStyles = findQuickYesStyles(dimensionId, pairs);
    pairs.forEach((pair, pairIndex) => {
      questions.push(
        createQuestion(
          "quick",
          dimensionId,
          pair,
          pairIndex,
          1,
          yesStyles[pairIndex],
          QUICK_HIGH_PAIR_INDEXES.has(pairIndex),
          true,
        ),
      );
    });
  }
  return {
    version: "fixture-quick-binary-v1",
    mode: "quick",
    questions: questions as QuickBinaryQuestionBank["questions"],
  };
}

export function createDeepQuestionBankFixture(): DeepBinaryQuestionBank {
  const questions: BinaryScoringQuestion[] = [];
  for (const dimensionId of DIMENSION_ORDER) {
    const pairs = STYLE_PAIRS_BY_DIMENSION[dimensionId];
    pairs.forEach((pair, pairIndex) => {
      questions.push(
        createQuestion(
          "deep",
          dimensionId,
          pair,
          pairIndex,
          1,
          pair[0],
          true,
          false,
        ),
        createQuestion(
          "deep",
          dimensionId,
          pair,
          pairIndex,
          2,
          pair[1],
          false,
          true,
        ),
      );
    });
  }
  return {
    version: "fixture-deep-binary-v1",
    mode: "deep",
    questions: questions as DeepBinaryQuestionBank["questions"],
  };
}

export function createResponseFixture(
  questionBank: BinaryQuestionBank,
  selectValue: (
    question: BinaryScoringQuestion,
    questionIndex: number,
  ) => BinaryAnswerValue = () => "yes",
): AssessmentResponse {
  return {
    mode: questionBank.mode,
    answers: questionBank.questions.map((question, questionIndex) => ({
      questionId: question.id,
      value: selectValue(question, questionIndex),
    })),
  };
}

export function createResponseForWinningStyles(
  questionBank: BinaryQuestionBank,
  winners: Readonly<Record<DimensionId, StyleId>>,
): AssessmentResponse {
  return createResponseFixture(questionBank, (question) =>
    question.yesStyleId === winners[question.dimensionId] ? "yes" : "no",
  );
}

export function cloneFixture<T>(value: T): Mutable<T> {
  return JSON.parse(JSON.stringify(value)) as Mutable<T>;
}
