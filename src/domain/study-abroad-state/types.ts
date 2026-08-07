import type { LocalizedText } from "../type-system";
import type { STUDY_ABROAD_STATE_TAXONOMY_VERSION } from "./versions";

export type StudyAbroadStage =
  | "pre-abroad"
  | "in-abroad"
  | "post-abroad";

export type StudyAbroadFocus =
  | "language-communication"
  | "applications-decisions"
  | "moving-logistics"
  | "academics-coursework"
  | "social-belonging"
  | "career-next-chapter";

export type StudyAbroadActivityPhase =
  | "preparing"
  | "active"
  | "waiting"
  | "transitioning";

export type StudyAbroadStateDefinition<TId extends string> = Readonly<{
  id: TId;
  label: LocalizedText;
  description: LocalizedText;
}>;

export type StudyAbroadStateSnapshot = Readonly<{
  stateTaxonomyVersion: typeof STUDY_ABROAD_STATE_TAXONOMY_VERSION;
  stage: StudyAbroadStage;
  primaryFocus: StudyAbroadFocus;
  secondaryFocus: StudyAbroadFocus | null;
  activityPhase: StudyAbroadActivityPhase;
}>;

export type StudyAbroadStateInput = Omit<
  StudyAbroadStateSnapshot,
  "stateTaxonomyVersion"
>;
