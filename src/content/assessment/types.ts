import {
  SCORING_RULES_VERSION,
  type QuickBinaryQuestionBank,
  type QuickBinaryScoringQuestion,
} from "../../domain/scoring";
import {
  TYPE_SYSTEM_VERSION,
  type LocalizedText,
} from "../../domain/type-system";

export type AssessmentContentStatus =
  | "production-candidate"
  | "release-candidate";
export type QuickQuestionContextKey = `quick-context:${string}`;

export type BilingualQuickQuestion = QuickBinaryScoringQuestion &
  Readonly<{
    sequence: number;
    contextKey: QuickQuestionContextKey;
    prompt: LocalizedText;
  }>;

export type BilingualQuickQuestionBank = QuickBinaryQuestionBank &
  Readonly<{
    status: AssessmentContentStatus;
    typeSystemVersion: typeof TYPE_SYSTEM_VERSION;
    scoringRulesVersion: typeof SCORING_RULES_VERSION;
    questions: readonly BilingualQuickQuestion[];
  }>;
