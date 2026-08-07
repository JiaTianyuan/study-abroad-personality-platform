import {
  DIMENSION_ORDER,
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

// The extra Yes direction forms a cycle across the three canonical pairs:
// style 1 over style 2, style 3 over style 1, and style 2 over style 3.
// Every ordinal Style therefore receives one extra Yes and one extra No.
const EXTRA_YES_INDEX_BY_PAIR = [0, 1, 0] as const satisfies readonly (
  | 0
  | 1
)[];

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
    STYLE_PAIRS_BY_DIMENSION[dimensionId].forEach((pair, pairIndex) => {
      const extraYesStyle = pair[EXTRA_YES_INDEX_BY_PAIR[pairIndex]];
      const reversedStyle = pair.find(
        (styleId) => styleId !== extraYesStyle,
      )!;
      questions.push(
        createQuestion(
          "quick",
          dimensionId,
          pair,
          pairIndex,
          1,
          extraYesStyle,
          true,
          false,
        ),
        createQuestion(
          "quick",
          dimensionId,
          pair,
          pairIndex,
          2,
          reversedStyle,
          false,
          true,
        ),
      );
    });
  }
  return {
    version: "fixture-quick-binary-81-v1",
    mode: "quick",
    questions: questions as QuickBinaryQuestionBank["questions"],
  };
}

export function createDeepQuestionBankFixture(): DeepBinaryQuestionBank {
  const questions: BinaryScoringQuestion[] = [];
  for (const dimensionId of DIMENSION_ORDER) {
    STYLE_PAIRS_BY_DIMENSION[dimensionId].forEach((pair, pairIndex) => {
      const extraYesStyle = pair[EXTRA_YES_INDEX_BY_PAIR[pairIndex]];
      const reversedStyle = pair.find(
        (styleId) => styleId !== extraYesStyle,
      )!;
      questions.push(
        createQuestion(
          "deep",
          dimensionId,
          pair,
          pairIndex,
          1,
          extraYesStyle,
          true,
          false,
        ),
        createQuestion(
          "deep",
          dimensionId,
          pair,
          pairIndex,
          2,
          reversedStyle,
          false,
          true,
        ),
        createQuestion(
          "deep",
          dimensionId,
          pair,
          pairIndex,
          3,
          extraYesStyle,
          false,
          false,
        ),
      );
    });
  }
  return {
    version: "fixture-deep-binary-81-v1",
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
