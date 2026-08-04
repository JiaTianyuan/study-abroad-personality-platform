import {
  DIMENSION_ORDER,
  STYLE_IDS_BY_DIMENSION,
  type DimensionId,
  type StyleId,
} from "../type-system";
import {
  MIN_HIGH_DISCRIMINATION_BY_MODE,
  QUESTION_COUNTS_BY_MODE,
} from "./constants";
import type {
  AssessmentResponse,
  DeepQuestionBank,
  DeepScoringQuestion,
  OptionId,
  QuestionBank,
  QuestionId,
  QuickQuestionBank,
  QuickScoringQuestion,
  ScoringMode,
} from "./types";

export type Mutable<T> = T extends readonly (infer TItem)[]
  ? Mutable<TItem>[]
  : T extends object
    ? { -readonly [TKey in keyof T]: Mutable<T[TKey]> }
    : T;

function questionId(mode: ScoringMode, dimensionId: DimensionId, index: number): QuestionId {
  return `question:fixture:${mode}:${dimensionId}:${index}`;
}

function optionId(question: QuestionId, index: number): OptionId {
  return `option:${question}:${index}`;
}

function secondaryStyleFor(
  styles: readonly StyleId[],
  index: number,
): StyleId {
  return styles[(index + 1) % styles.length];
}

export function createQuickQuestionBankFixture(): QuickQuestionBank {
  const questions: QuickScoringQuestion[] = [];

  for (const dimensionId of DIMENSION_ORDER) {
    const styles = STYLE_IDS_BY_DIMENSION[dimensionId];
    const count = QUESTION_COUNTS_BY_MODE.quick[dimensionId];
    for (let index = 0; index < count; index += 1) {
      const id = questionId("quick", dimensionId, index);
      questions.push({
        id,
        contentKey: `scoring.fixture.quick.${dimensionId}.${index}`,
        mode: "quick",
        dimensionId,
        isHighDiscrimination:
          index < MIN_HIGH_DISCRIMINATION_BY_MODE.quick,
        isTieBreak: index < 2,
        tieBreakOrder: index < 2 ? index + 1 : undefined,
        options: styles.map((styleId, optionIndex) => ({
          id: optionId(id, optionIndex),
          primaryStyleId: styleId,
        })),
      } as QuickScoringQuestion);
    }
  }

  return { mode: "quick", questions };
}

export function createDeepQuestionBankFixture(): DeepQuestionBank {
  const questions: DeepScoringQuestion[] = [];

  for (const dimensionId of DIMENSION_ORDER) {
    const styles = STYLE_IDS_BY_DIMENSION[dimensionId];
    const count = QUESTION_COUNTS_BY_MODE.deep[dimensionId];
    for (let index = 0; index < count; index += 1) {
      const id = questionId("deep", dimensionId, index);
      questions.push({
        id,
        contentKey: `scoring.fixture.deep.${dimensionId}.${index}`,
        mode: "deep",
        dimensionId,
        isHighDiscrimination:
          index < MIN_HIGH_DISCRIMINATION_BY_MODE.deep,
        isTieBreak: index < 2,
        tieBreakOrder: index < 2 ? index + 1 : undefined,
        options: styles.map((styleId, optionIndex) => ({
          id: optionId(id, optionIndex),
          primaryStyleId: styleId,
          secondaryStyleId: secondaryStyleFor(styles, optionIndex),
        })),
      } as DeepScoringQuestion);
    }
  }

  return { mode: "deep", questions };
}

export function createResponseFixture(
  questionBank: QuestionBank,
  selectOptionIndex: (
    dimensionId: DimensionId,
    dimensionQuestionIndex: number,
  ) => number = () => 0,
): AssessmentResponse {
  const questionIndexes = Object.fromEntries(
    DIMENSION_ORDER.map((dimensionId) => [dimensionId, 0]),
  ) as Record<DimensionId, number>;

  return {
    mode: questionBank.mode,
    answers: questionBank.questions.map((question) => {
      const index = questionIndexes[question.dimensionId];
      questionIndexes[question.dimensionId] += 1;
      const selectedOptionIndex = selectOptionIndex(question.dimensionId, index);
      return {
        questionId: question.id,
        optionId: question.options[selectedOptionIndex].id,
      };
    }),
  };
}

export function cloneFixture<T>(value: T): Mutable<T> {
  return JSON.parse(JSON.stringify(value)) as Mutable<T>;
}
