import {
  DIMENSION_ORDER,
  STYLE_IDS_BY_DIMENSION,
  type DimensionId,
} from "../type-system";
import type { ScoringMode } from "./types";

export const SCORING_RULES_VERSION = "v2.0.0" as const;

export const QUICK_PRIMARY_SCORE = 1 as const;
export const DEEP_PRIMARY_SCORE = 2 as const;
export const DEEP_SECONDARY_SCORE = 1 as const;

export const QUESTION_COUNTS_BY_MODE = Object.freeze({
  quick: Object.freeze({
    exploration: 5,
    taskPlanning: 5,
    socialConnection: 5,
    uncertaintyResponse: 5,
  }),
  deep: Object.freeze({
    exploration: 13,
    taskPlanning: 12,
    socialConnection: 13,
    uncertaintyResponse: 12,
  }),
}) satisfies Readonly<
  Record<ScoringMode, Readonly<Record<DimensionId, number>>>
>;

export const TOTAL_QUESTION_COUNT_BY_MODE = Object.freeze({
  quick: 20,
  deep: 50,
}) satisfies Readonly<Record<ScoringMode, number>>;

export const MIN_HIGH_DISCRIMINATION_BY_MODE = Object.freeze({
  quick: 1,
  deep: 2,
}) satisfies Readonly<Record<ScoringMode, number>>;

// This is a direct reference to the approved type-system order, not a second
// independently maintained set of style definitions.
export const TIE_BREAK_STYLE_ORDER = STYLE_IDS_BY_DIMENSION;
export const SCORING_DIMENSION_ORDER = DIMENSION_ORDER;
