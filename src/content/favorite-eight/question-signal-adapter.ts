import type {
  AssessmentAnswer,
  BinaryQuestionBank,
  QuestionId,
} from "../../domain/scoring";
import type { StyleId } from "../../domain/type-system";
import type {
  FavoriteEightSignalKey,
  FavoriteEightSignalObservation,
} from "./favorite-eight-types";

export const FAVORITE_EIGHT_QUESTION_SIGNAL_ADAPTER_VERSION =
  "favorite-eight-question-signals-v1" as const;

type SignalContribution = Readonly<{
  signal: FavoriteEightSignalKey;
  delta: number;
}>;

/**
 * Reviewed semantic adapter for canonical style evidence.
 *
 * Every Quick and Advanced answer already resolves, through canonical question
 * metadata, to one winning style. This adapter translates only that metadata;
 * it never reads prompt prose and never computes or changes the personality
 * type. High-discrimination questions receive a modest confidence weight.
 */
export const FAVORITE_EIGHT_SIGNAL_CONTRIBUTIONS_BY_STYLE = {
  N: [
    { signal: "planningDiscipline", delta: 0.35 },
    { signal: "structureNeed", delta: 0.5 },
    { signal: "riskTolerance", delta: -0.35 },
  ],
  B: [
    { signal: "noveltySeeking", delta: 0.75 },
    { signal: "imaginationStyle", delta: 0.4 },
    { signal: "riskTolerance", delta: 0.2 },
  ],
  D: [
    { signal: "noveltySeeking", delta: 0.55 },
    { signal: "pacePreference", delta: 0.7 },
    { signal: "riskTolerance", delta: 0.6 },
  ],
  W: [
    { signal: "planningDiscipline", delta: 0.85 },
    { signal: "structureNeed", delta: 0.7 },
    { signal: "stabilityPreference", delta: 0.35 },
  ],
  X: [
    { signal: "planningDiscipline", delta: 0.5 },
    { signal: "structureNeed", delta: 0.45 },
    { signal: "independence", delta: 0.4 },
  ],
  Z: [
    { signal: "pacePreference", delta: 0.45 },
    { signal: "structureNeed", delta: -0.55 },
    { signal: "stabilityPreference", delta: -0.3 },
  ],
  G: [
    { signal: "socialEnergy", delta: 0.65 },
    { signal: "softnessWarmth", delta: 0.35 },
    { signal: "planningDiscipline", delta: 0.25 },
  ],
  K: [
    { signal: "socialEnergy", delta: 0.8 },
    { signal: "emotionalExpressiveness", delta: 0.7 },
    { signal: "noveltySeeking", delta: 0.25 },
  ],
  L: [
    { signal: "socialEnergy", delta: -0.25 },
    { signal: "softnessWarmth", delta: 0.8 },
    { signal: "emotionalExpressiveness", delta: -0.2 },
  ],
  C: [
    { signal: "structureNeed", delta: 0.75 },
    { signal: "riskTolerance", delta: -0.5 },
    { signal: "planningDiscipline", delta: 0.3 },
  ],
  R: [
    { signal: "pressureResilience", delta: 0.65 },
    { signal: "pacePreference", delta: 0.65 },
    { signal: "riskTolerance", delta: 0.45 },
    { signal: "stabilityPreference", delta: -0.45 },
  ],
  U: [
    { signal: "pressureResilience", delta: 0.45 },
    { signal: "pacePreference", delta: -0.55 },
    { signal: "softnessWarmth", delta: 0.35 },
    { signal: "riskTolerance", delta: -0.2 },
  ],
} as const satisfies Readonly<Record<StyleId, readonly SignalContribution[]>>;

type ReviewedQuestionOutcome = Readonly<{
  questionId: QuestionId;
  yesStyleId: StyleId;
  noStyleId: StyleId;
}>;

function reviewed(
  scope: "quick-81-v1" | "advanced-81-v1",
  rows: readonly (readonly [number, StyleId, StyleId])[],
): readonly ReviewedQuestionOutcome[] {
  return rows.map(([sequence, yesStyleId, noStyleId]) => ({
    questionId: `question:${scope}:${String(sequence).padStart(2, "0")}`,
    yesStyleId,
    noStyleId,
  }));
}

/**
 * Frozen review of every current canonical answer outcome. These rows are
 * deliberately explicit: a future bank edit must update this review and its
 * tests instead of silently changing Favorite Eight semantics.
 */
export const REVIEWED_QUICK_QUESTION_STYLE_OUTCOMES = reviewed("quick-81-v1", [
  [1, "N", "B"], [2, "Z", "W"], [3, "K", "L"], [4, "R", "C"],
  [5, "N", "D"], [6, "Z", "X"], [7, "K", "G"], [8, "U", "C"],
  [9, "B", "D"], [10, "W", "X"], [11, "L", "G"], [12, "U", "R"],
  [13, "B", "N"], [14, "W", "Z"], [15, "L", "K"], [16, "C", "R"],
  [17, "D", "N"], [18, "X", "Z"], [19, "G", "K"], [20, "C", "U"],
  [21, "D", "B"], [22, "X", "W"], [23, "G", "L"], [24, "R", "U"],
] as const);

export const REVIEWED_ADVANCED_QUESTION_STYLE_OUTCOMES = reviewed(
  "advanced-81-v1",
  [
    [1, "N", "B"], [2, "W", "X"], [3, "G", "K"], [4, "C", "R"],
    [5, "D", "N"], [6, "Z", "W"], [7, "L", "G"], [8, "U", "C"],
    [9, "B", "D"], [10, "X", "Z"], [11, "K", "L"], [12, "R", "U"],
    [13, "B", "N"], [14, "X", "W"], [15, "K", "G"], [16, "R", "C"],
    [17, "N", "D"], [18, "W", "Z"], [19, "G", "L"], [20, "C", "U"],
    [21, "D", "B"], [22, "Z", "X"], [23, "L", "K"], [24, "U", "R"],
    [25, "N", "B"], [26, "W", "X"], [27, "G", "K"], [28, "C", "R"],
    [29, "D", "N"], [30, "Z", "W"], [31, "L", "G"], [32, "U", "C"],
    [33, "B", "D"], [34, "X", "Z"], [35, "K", "L"], [36, "R", "U"],
  ] as const,
);

export const REVIEWED_QUESTION_STYLE_OUTCOMES = Object.freeze(
  Object.fromEntries(
    [
      ...REVIEWED_QUICK_QUESTION_STYLE_OUTCOMES,
      ...REVIEWED_ADVANCED_QUESTION_STYLE_OUTCOMES,
    ].map((outcome) => [outcome.questionId, outcome]),
  ) as Readonly<Record<QuestionId, ReviewedQuestionOutcome>>,
);

export function buildFavoriteEightSignalObservations(
  questionBank: BinaryQuestionBank,
  answers: readonly AssessmentAnswer[],
): readonly FavoriteEightSignalObservation[] {
  const answersById = new Map(answers.map((answer) => [answer.questionId, answer.value]));

  return questionBank.questions.flatMap((question) => {
    const reviewedOutcome = REVIEWED_QUESTION_STYLE_OUTCOMES[question.id];
    if (
      !reviewedOutcome ||
      reviewedOutcome.yesStyleId !== question.yesStyleId ||
      reviewedOutcome.noStyleId !== question.noStyleId
    ) {
      throw new Error(
        `Favorite Eight canonical question mapping requires review: ${question.id}`,
      );
    }
    const value = answersById.get(question.id);
    if (value !== "yes" && value !== "no") {
      throw new Error(`Favorite Eight evidence missing canonical answer: ${question.id}`);
    }
    const style =
      value === "yes"
        ? reviewedOutcome.yesStyleId
        : reviewedOutcome.noStyleId;
    const weight = question.isHighDiscrimination ? 1 : 0.75;
    return FAVORITE_EIGHT_SIGNAL_CONTRIBUTIONS_BY_STYLE[style].map(({ signal, delta }) => ({
      sourceId: question.id,
      signal,
      delta,
      weight,
    }));
  });
}
