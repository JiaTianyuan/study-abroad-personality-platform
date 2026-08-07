import { SCORING_RULES_VERSION } from "../scoring";
import type {
  Locale,
  PersonalityTypeCode,
  TestMode,
} from "../type-system";
import { TYPE_SYSTEM_VERSION } from "../type-system";
import type { Platform, VersionIdentifier } from "./types";

export const SESSION_LIFECYCLE_STATES = [
  "started",
  "active",
  "completed",
  "abandoned",
  "withdrawn",
  "deleted",
] as const;

export type SessionLifecycleState =
  (typeof SESSION_LIFECYCLE_STATES)[number];

export type SessionProgressSnapshot = Readonly<{
  mode: TestMode;
  platform: Platform;
  locale: Locale;
  answeredQuestionCount: number;
  lastAnsweredQuestionSequence: number | null;
  completionState: SessionLifecycleState;
  typeSystemVersion: typeof TYPE_SYSTEM_VERSION;
  questionBankVersion: VersionIdentifier;
  scoringRulesVersion: typeof SCORING_RULES_VERSION;
  resultContentVersion: VersionIdentifier | null;
  resultTypeCode: PersonalityTypeCode | null;
}>;

export function isSessionLifecycleState(
  value: unknown,
): value is SessionLifecycleState {
  return (
    typeof value === "string" &&
    SESSION_LIFECYCLE_STATES.some((state) => state === value)
  );
}
