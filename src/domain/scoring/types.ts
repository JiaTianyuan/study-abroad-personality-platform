import type {
  DimensionId,
  PersonalityTypeCode,
  StyleId,
  TestMode,
} from "../type-system";

export type QuestionId = `question:${string}`;
export type OptionId = `option:${string}`;
export type ContentKey = `scoring.${string}`;
export type ScoreValue = 0 | 1 | 2;
export type ScoringMode = TestMode;

type TieBreakMetadata =
  | Readonly<{ isTieBreak: true; tieBreakOrder: number }>
  | Readonly<{ isTieBreak: false; tieBreakOrder?: never }>;

type ScoringQuestionBase = Readonly<{
  id: QuestionId;
  contentKey: ContentKey;
  dimensionId: DimensionId;
  isHighDiscrimination: boolean;
}> &
  TieBreakMetadata;

export type QuickScoringOption = Readonly<{
  id: OptionId;
  primaryStyleId: StyleId;
}>;

export type DeepScoringOption = Readonly<{
  id: OptionId;
  primaryStyleId: StyleId;
  secondaryStyleId?: StyleId;
}>;

export type QuickScoringQuestion = ScoringQuestionBase &
  Readonly<{
    mode: "quick";
    options: readonly QuickScoringOption[];
  }>;

export type DeepScoringQuestion = ScoringQuestionBase &
  Readonly<{
    mode: "deep";
    options: readonly DeepScoringOption[];
  }>;

export type ScoringQuestion = QuickScoringQuestion | DeepScoringQuestion;

export type QuickQuestionBank = Readonly<{
  mode: "quick";
  questions: readonly QuickScoringQuestion[];
}>;

export type DeepQuestionBank = Readonly<{
  mode: "deep";
  questions: readonly DeepScoringQuestion[];
}>;

export type QuestionBank = QuickQuestionBank | DeepQuestionBank;

export type AssessmentAnswer = Readonly<{
  questionId: QuestionId;
  optionId: OptionId;
}>;

export type AssessmentResponse = Readonly<{
  mode: ScoringMode;
  answers: readonly AssessmentAnswer[];
}>;

export type StyleScoreTotals = Readonly<Partial<Record<StyleId, number>>>;
export type DimensionScoreTotals = Readonly<
  Record<DimensionId, StyleScoreTotals>
>;

export type TieBreakLevel =
  | "total-score"
  | "high-discrimination"
  | "tie-break-question"
  | "style-order";

export type DimensionScoreResult = Readonly<{
  dimensionId: DimensionId;
  winningStyleId: StyleId;
  totals: StyleScoreTotals;
  highDiscriminationTotals: StyleScoreTotals;
  tieBreakLevel: TieBreakLevel;
  decidingTieBreakQuestionId?: QuestionId;
}>;

export type AssessmentScoreResult = Readonly<{
  typeSystemVersion: string;
  scoringRulesVersion: string;
  mode: ScoringMode;
  typeCode: PersonalityTypeCode;
  dimensions: Readonly<Record<DimensionId, DimensionScoreResult>>;
  scoredQuestionCount: number;
}>;

export type QuestionBankValidationIssueCode =
  | "duplicate-question-id"
  | "invalid-question-count"
  | "invalid-dimension-count"
  | "invalid-option-count"
  | "duplicate-option-id"
  | "mode-mismatch"
  | "invalid-dimension"
  | "invalid-style"
  | "cross-dimension-style"
  | "quick-secondary-style"
  | "same-primary-secondary-style"
  | "insufficient-high-discrimination"
  | "invalid-tie-break-order"
  | "duplicate-tie-break-order"
  | "unexpected-tie-break-order";

export type QuestionBankValidationIssue = Readonly<{
  code: QuestionBankValidationIssueCode;
  message: string;
  questionId?: string;
  optionId?: string;
  dimensionId?: string;
}>;

export type QuestionBankValidationResult =
  | Readonly<{ valid: true; issues: readonly [] }>
  | Readonly<{
      valid: false;
      issues: readonly QuestionBankValidationIssue[];
    }>;
