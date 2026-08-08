import type {
  StudyAbroadActivityPhase,
  StudyAbroadFocus,
  StudyAbroadStage,
} from "../../../domain/study-abroad-state";
import type { DimensionId, LocalizedText, StyleId } from "../../../domain/type-system";
import type {
  STATE_CONTENT_CONTRACT_VERSION,
  STATE_CONTENT_VERSION,
} from "./versions";

export type StateContentPairKey = `${StudyAbroadStage}:${StudyAbroadFocus}`;
export type StateContentPhaseKey =
  `${StateContentPairKey}:${StudyAbroadActivityPhase}`;

export type StateContentHeader = Readonly<{
  contractVersion: typeof STATE_CONTENT_CONTRACT_VERSION;
  contentVersion: typeof STATE_CONTENT_VERSION;
  stateTaxonomyVersion: "study-abroad-state-v1";
}>;

export type PublicStateTeaser = Readonly<{
  stage: StudyAbroadStage;
  focus: StudyAbroadFocus;
  teaserHook: LocalizedText;
}>;

export type LockedStateReveal = Readonly<{
  stage: StudyAbroadStage;
  focus: StudyAbroadFocus;
  lockedReveal: LocalizedText;
}>;

export type StatePhaseTitle = Readonly<{
  stage: StudyAbroadStage;
  focus: StudyAbroadFocus;
  activityPhase: StudyAbroadActivityPhase;
  title: LocalizedText;
}>;

export type StateFocusIdentity = Readonly<{
  focus: StudyAbroadFocus;
  name: LocalizedText;
}>;

export type StateFocusPersonalityMapping = Readonly<{
  focus: StudyAbroadFocus;
  dimensionId: DimensionId;
  styleIds: readonly [StyleId, StyleId, StyleId];
}>;

export type StateContentValidationIssue = Readonly<{
  code: string;
  message: string;
}>;

export type StateContentValidationResult =
  | Readonly<{ valid: true; issues: readonly [] }>
  | Readonly<{ valid: false; issues: readonly StateContentValidationIssue[] }>;
