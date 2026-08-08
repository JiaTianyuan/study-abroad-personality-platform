import {
  SCORING_RULES_VERSION,
  type DeepBinaryQuestionBank,
  type DeepBinaryScoringQuestion,
  type QuickBinaryQuestionBank,
  type QuickBinaryScoringQuestion,
} from "../../domain/scoring";
import {
  TYPE_SYSTEM_VERSION,
  type LocalizedText,
} from "../../domain/type-system";
import type {
  StudyAbroadActivityPhase,
  StudyAbroadFocus,
  StudyAbroadStage,
} from "../../domain/study-abroad-state";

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

export type BehavioralChoice = "a" | "b";
export type AssessmentScenarioScope = "general" | "study-abroad";

export type BilingualBehavioralOption = Readonly<{
  choice: BehavioralChoice;
  scoreAs: "yes" | "no";
  text: LocalizedText;
}>;

export type BilingualBehavioralQuickQuestion = BilingualQuickQuestion &
  Readonly<{
    scenarioScope: AssessmentScenarioScope;
    options: readonly [BilingualBehavioralOption, BilingualBehavioralOption];
  }>;

export type BilingualBehavioralQuickQuestionBank = Omit<
  BilingualQuickQuestionBank,
  "questions"
> &
  Readonly<{
    version: "quick-81-v1-rc.3";
    questions: readonly BilingualBehavioralQuickQuestion[];
  }>;

export type AdvancedQuestionContextKey = `advanced-context:${string}`;
export type AdvancedScenarioScope = AssessmentScenarioScope;

export type BilingualBehavioralAdvancedQuestion =
  DeepBinaryScoringQuestion &
    Readonly<{
      sequence: number;
      contextKey: AdvancedQuestionContextKey;
      scenarioScope: AdvancedScenarioScope;
      prompt: LocalizedText;
      options: readonly [
        BilingualBehavioralOption,
        BilingualBehavioralOption,
      ];
    }>;

export type BilingualBehavioralAdvancedQuestionBank =
  DeepBinaryQuestionBank &
    Readonly<{
      version: "advanced-81-v1-candidate.2";
      status: "production-candidate";
      typeSystemVersion: typeof TYPE_SYSTEM_VERSION;
      scoringRulesVersion: typeof SCORING_RULES_VERSION;
      questions: readonly BilingualBehavioralAdvancedQuestion[];
    }>;

export type StateQuestionKind =
  | "stage"
  | "primary-focus"
  | "secondary-focus"
  | "activity-phase";

export type StateQuestionValue =
  | StudyAbroadStage
  | StudyAbroadFocus
  | StudyAbroadActivityPhase
  | null;

export type BilingualStateQuestionOption = Readonly<{
  value: StateQuestionValue;
  label: LocalizedText;
  description?: LocalizedText;
}>;

export type BilingualStateQuestion = Readonly<{
  id: `question:study-abroad-state:${string}`;
  sequence: 25 | 26 | 27 | 28;
  kind: StateQuestionKind;
  prompt: LocalizedText;
  required: boolean;
  selection: "single";
  scoring: "none";
  options: readonly BilingualStateQuestionOption[];
}>;

export type QuickV2AssessmentScreen =
  | Readonly<{ kind: "personality"; sequence: number; question: BilingualQuickQuestion }>
  | Readonly<{ kind: "state"; sequence: 25 | 26 | 27 | 28; question: BilingualStateQuestion }>;

export type QuickV2AssessmentComposition = Readonly<{
  version: "quick-81-v2-candidate.3";
  personalityQuestionBank: BilingualBehavioralQuickQuestionBank;
  stateTaxonomyVersion: "study-abroad-state-v1";
  screens: readonly QuickV2AssessmentScreen[];
}>;
