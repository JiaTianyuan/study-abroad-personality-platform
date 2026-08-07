import type {
  DimensionId,
  PersonalityTypeCode,
  StyleId,
  TestMode,
} from "../type-system";

export type QuestionId = `question:${string}`;
export type ContentKey = `scoring.${string}`;
export type ScenarioKey = `scenario.${string}`;
export type BinaryAnswerValue = "yes" | "no";
export type ScoringMode = TestMode;
export type StylePair = readonly [StyleId, StyleId];
export type StylePairKey = `${DimensionId}:${StyleId}-${StyleId}`;
export type PairOrder = 1 | 2 | 3;

type BinaryScoringQuestionBase = Readonly<{
  id: QuestionId;
  contentKey: ContentKey;
  scenarioKey: ScenarioKey;
  dimensionId: DimensionId;
  pair: StylePair;
  pairKey: StylePairKey;
  pairOrder: PairOrder;
  yesStyleId: StyleId;
  noStyleId: StyleId;
  isHighDiscrimination: boolean;
  isDesignatedPairTieBreak: boolean;
}>;

export type QuickBinaryScoringQuestion = BinaryScoringQuestionBase &
  Readonly<{ mode: "quick" }>;

export type DeepBinaryScoringQuestion = BinaryScoringQuestionBase &
  Readonly<{ mode: "deep" }>;

export type BinaryScoringQuestion =
  | QuickBinaryScoringQuestion
  | DeepBinaryScoringQuestion;

type BinaryQuestionBankBase = Readonly<{
  version: string;
}>;

export type QuickBinaryQuestionBank = BinaryQuestionBankBase &
  Readonly<{
    mode: "quick";
    questions: readonly QuickBinaryScoringQuestion[];
  }>;

export type DeepBinaryQuestionBank = BinaryQuestionBankBase &
  Readonly<{
    mode: "deep";
    questions: readonly DeepBinaryScoringQuestion[];
  }>;

export type BinaryQuestionBank =
  | QuickBinaryQuestionBank
  | DeepBinaryQuestionBank;

export type AssessmentAnswer = Readonly<{
  questionId: QuestionId;
  value: BinaryAnswerValue;
}>;

export type AssessmentResponse = Readonly<{
  mode: ScoringMode;
  answers: readonly AssessmentAnswer[];
}>;

export type StyleScoreTotals = Readonly<Partial<Record<StyleId, number>>>;
export type DimensionScoreTotals = Readonly<
  Record<DimensionId, StyleScoreTotals>
>;

export type HeadToHeadScore = Readonly<{
  pairKey: StylePairKey;
  pair: StylePair;
  questionIds: readonly QuestionId[];
  firstStyleScore: number;
  secondStyleScore: number;
  winningStyleId?: StyleId;
}>;

export type TieBreakLevel =
  | "total-score"
  | "head-to-head"
  | "high-discrimination"
  | "designated-pair-question"
  | "style-order";

export type TieBreakTraceStep = Readonly<{
  level: TieBreakLevel;
  candidatesBefore: readonly StyleId[];
  candidatesAfter: readonly StyleId[];
  scores?: StyleScoreTotals;
  pairKey?: StylePairKey;
  questionId?: QuestionId;
  eliminatedStyleId?: StyleId;
}>;

export type DimensionScoreResult = Readonly<{
  dimensionId: DimensionId;
  winningStyleId: StyleId;
  totals: StyleScoreTotals;
  highDiscriminationTotals: StyleScoreTotals;
  headToHeadScores: readonly HeadToHeadScore[];
  tieBreakLevel: TieBreakLevel;
  tieBreakTrace: readonly TieBreakTraceStep[];
  cycleDetected: boolean;
  decidingPairKey?: StylePairKey;
  decidingQuestionId?: QuestionId;
}>;

export type ResponseQualityFlag =
  | Readonly<{ code: "all-yes" }>
  | Readonly<{ code: "all-no" }>
  | Readonly<{
      code: "long-same-answer-run";
      value: BinaryAnswerValue;
      runLength: number;
      startQuestionId: QuestionId;
      endQuestionId: QuestionId;
    }>;

export type AssessmentScoreResult = Readonly<{
  typeSystemVersion: string;
  scoringRulesVersion: string;
  questionBankVersion: string;
  mode: ScoringMode;
  typeCode: PersonalityTypeCode;
  dimensions: Readonly<Record<DimensionId, DimensionScoreResult>>;
  scoredQuestionCount: number;
  qualityFlags: readonly ResponseQualityFlag[];
}>;

export type QuestionBankValidationIssueCode =
  | "invalid-bank-version"
  | "duplicate-question-id"
  | "invalid-question-count"
  | "invalid-dimension-count"
  | "mode-mismatch"
  | "invalid-dimension"
  | "invalid-style"
  | "same-style-pair"
  | "cross-dimension-style"
  | "invalid-pair"
  | "invalid-pair-key"
  | "invalid-pair-order"
  | "invalid-pair-count"
  | "invalid-style-exposure"
  | "invalid-direction-balance"
  | "invalid-high-discrimination-count"
  | "invalid-high-discrimination-exposure"
  | "invalid-high-discrimination-direction-balance"
  | "invalid-designated-pair-tie-break-count"
  | "duplicate-pair-scenario"
  | "invalid-quick-direction-reversal"
  | "invalid-deep-direction-orientation"
  | "overlapping-tie-break-evidence";

export type QuestionBankValidationIssue = Readonly<{
  code: QuestionBankValidationIssueCode;
  message: string;
  questionId?: string;
  dimensionId?: string;
  styleId?: string;
  pairKey?: string;
}>;

export type QuestionBankValidationResult =
  | Readonly<{ valid: true; issues: readonly [] }>
  | Readonly<{
      valid: false;
      issues: readonly QuestionBankValidationIssue[];
    }>;
