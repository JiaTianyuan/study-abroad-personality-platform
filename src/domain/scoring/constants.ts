import {
  DIMENSION_ORDER,
  STYLE_IDS_BY_DIMENSION,
  type DimensionId,
  type StyleId,
} from "../type-system";
import type {
  PairOrder,
  ScoringMode,
  StylePair,
  StylePairKey,
} from "./types";

export const SCORING_RULES_VERSION = "binary-scoring-v1" as const;
export const BINARY_ANSWER_SCORE = 1 as const;
export const LONG_SAME_ANSWER_RUN_THRESHOLD = 8 as const;

export const QUESTION_COUNTS_BY_MODE = Object.freeze({
  quick: Object.freeze({
    exploration: 6,
    taskPlanning: 6,
    socialConnection: 6,
    uncertaintyResponse: 6,
  }),
  deep: Object.freeze({
    exploration: 12,
    taskPlanning: 12,
    socialConnection: 12,
    uncertaintyResponse: 12,
  }),
}) satisfies Readonly<
  Record<ScoringMode, Readonly<Record<DimensionId, number>>>
>;

export const TOTAL_QUESTION_COUNT_BY_MODE = Object.freeze({
  quick: 24,
  deep: 48,
}) satisfies Readonly<Record<ScoringMode, number>>;

export const PAIR_OCCURRENCES_BY_MODE = Object.freeze({
  quick: 1,
  deep: 2,
}) satisfies Readonly<Record<ScoringMode, number>>;

export const STYLE_EXPOSURES_BY_MODE = Object.freeze({
  quick: 3,
  deep: 6,
}) satisfies Readonly<Record<ScoringMode, number>>;

export const HIGH_DISCRIMINATION_COUNTS_BY_MODE = Object.freeze({
  quick: 4,
  deep: 6,
}) satisfies Readonly<Record<ScoringMode, number>>;

export const HIGH_DISCRIMINATION_STYLE_EXPOSURES_BY_MODE = Object.freeze({
  quick: 2,
  deep: 3,
}) satisfies Readonly<Record<ScoringMode, number>>;

export function createStylePairKey(
  dimensionId: DimensionId,
  pair: StylePair,
): StylePairKey {
  const styles: readonly StyleId[] = STYLE_IDS_BY_DIMENSION[dimensionId];
  const firstIndex = styles.indexOf(pair[0]);
  const secondIndex = styles.indexOf(pair[1]);
  const [firstStyleId, secondStyleId] =
    firstIndex >= 0 && secondIndex >= 0 && firstIndex > secondIndex
      ? [pair[1], pair[0]]
      : pair;
  return `${dimensionId}:${firstStyleId}-${secondStyleId}`;
}

function createPairs(dimensionId: DimensionId): readonly StylePair[] {
  const styles = STYLE_IDS_BY_DIMENSION[dimensionId];
  const pairs: StylePair[] = [];
  for (let first = 0; first < styles.length; first += 1) {
    for (let second = first + 1; second < styles.length; second += 1) {
      pairs.push([styles[first], styles[second]]);
    }
  }
  return Object.freeze(pairs);
}

export const STYLE_PAIRS_BY_DIMENSION = Object.freeze(
  Object.fromEntries(
    DIMENSION_ORDER.map((dimensionId) => [
      dimensionId,
      createPairs(dimensionId),
    ]),
  ) as Readonly<Record<DimensionId, readonly StylePair[]>>,
);

export function pairOrderFor(
  dimensionId: DimensionId,
  pair: StylePair,
): PairOrder | undefined {
  const pairKey = createStylePairKey(dimensionId, pair);
  const index = STYLE_PAIRS_BY_DIMENSION[dimensionId].findIndex(
    (candidate) => createStylePairKey(dimensionId, candidate) === pairKey,
  );
  return index < 0 ? undefined : ((index + 1) as PairOrder);
}

export const TIE_BREAK_STYLE_ORDER = STYLE_IDS_BY_DIMENSION;
export const SCORING_DIMENSION_ORDER = DIMENSION_ORDER;

export function canonicalStylePair(
  dimensionId: DimensionId,
  firstStyleId: StyleId,
  secondStyleId: StyleId,
): StylePair | undefined {
  return STYLE_PAIRS_BY_DIMENSION[dimensionId].find(
    ([first, second]) =>
      (first === firstStyleId && second === secondStyleId) ||
      (first === secondStyleId && second === firstStyleId),
  );
}
