import {
  isStudyAbroadActivityPhase,
  isStudyAbroadFocus,
  isStudyAbroadStage,
} from "./definitions";
import type {
  StudyAbroadStateInput,
  StudyAbroadStateSnapshot,
} from "./types";
import { STUDY_ABROAD_STATE_TAXONOMY_VERSION } from "./versions";

export type StudyAbroadStateValidationIssueCode =
  | "invalid-state"
  | "invalid-taxonomy-version"
  | "invalid-stage"
  | "invalid-primary-focus"
  | "invalid-secondary-focus"
  | "duplicate-focus"
  | "invalid-activity-phase"
  | "private-field-not-allowed";

export type StudyAbroadStateValidationIssue = Readonly<{
  code: StudyAbroadStateValidationIssueCode;
  field: string;
  message: string;
}>;

export type StudyAbroadStateValidationResult =
  | Readonly<{ valid: true; issues: readonly [] }>
  | Readonly<{
      valid: false;
      issues: readonly StudyAbroadStateValidationIssue[];
    }>;

const FORBIDDEN_FIELDS = [
  "personalityCode",
  "typeCode",
  "school",
  "schoolName",
  "country",
  "destination",
  "exactLocation",
  "employer",
  "visaType",
  "visaStatus",
  "graduationDate",
  "identity",
  "userId",
  "sessionId",
] as const;

function isObject(value: unknown): value is Readonly<Record<string, unknown>> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function validateStudyAbroadState(
  input: unknown,
): StudyAbroadStateValidationResult {
  if (!isObject(input)) {
    return {
      valid: false,
      issues: [
        {
          code: "invalid-state",
          field: "state",
          message: "Study-abroad state must be an object.",
        },
      ],
    };
  }

  const issues: StudyAbroadStateValidationIssue[] = [];

  if (input.stateTaxonomyVersion !== STUDY_ABROAD_STATE_TAXONOMY_VERSION) {
    issues.push({
      code: "invalid-taxonomy-version",
      field: "stateTaxonomyVersion",
      message: `stateTaxonomyVersion must be ${STUDY_ABROAD_STATE_TAXONOMY_VERSION}.`,
    });
  }

  if (!isStudyAbroadStage(input.stage)) {
    issues.push({
      code: "invalid-stage",
      field: "stage",
      message: "stage must use an approved Study Abroad State value.",
    });
  }

  if (!isStudyAbroadFocus(input.primaryFocus)) {
    issues.push({
      code: "invalid-primary-focus",
      field: "primaryFocus",
      message: "primaryFocus must use an approved focus value.",
    });
  }

  if (input.secondaryFocus !== null && !isStudyAbroadFocus(input.secondaryFocus)) {
    issues.push({
      code: "invalid-secondary-focus",
      field: "secondaryFocus",
      message: "secondaryFocus must be an approved focus value or null.",
    });
  }

  if (
    isStudyAbroadFocus(input.primaryFocus) &&
    input.secondaryFocus === input.primaryFocus
  ) {
    issues.push({
      code: "duplicate-focus",
      field: "secondaryFocus",
      message: "secondaryFocus must differ from primaryFocus.",
    });
  }

  if (!isStudyAbroadActivityPhase(input.activityPhase)) {
    issues.push({
      code: "invalid-activity-phase",
      field: "activityPhase",
      message: "activityPhase must use an approved phase value.",
    });
  }

  for (const field of FORBIDDEN_FIELDS) {
    if (field in input) {
      issues.push({
        code: "private-field-not-allowed",
        field,
        message: `${field} must not be stored in a Study Abroad State snapshot.`,
      });
    }
  }

  return issues.length === 0
    ? { valid: true, issues: [] }
    : { valid: false, issues };
}

export class StudyAbroadStateValidationError extends Error {
  readonly issues: readonly StudyAbroadStateValidationIssue[];

  constructor(issues: readonly StudyAbroadStateValidationIssue[]) {
    super(`Study Abroad State failed validation with ${issues.length} issue(s).`);
    this.name = "StudyAbroadStateValidationError";
    this.issues = issues;
  }
}

export function assertValidStudyAbroadState(
  input: unknown,
): asserts input is StudyAbroadStateSnapshot {
  const validation = validateStudyAbroadState(input);
  if (!validation.valid) {
    throw new StudyAbroadStateValidationError(validation.issues);
  }
}

export function createStudyAbroadStateSnapshot(
  input: StudyAbroadStateInput,
): StudyAbroadStateSnapshot {
  const snapshot: StudyAbroadStateSnapshot = Object.freeze({
    stateTaxonomyVersion: STUDY_ABROAD_STATE_TAXONOMY_VERSION,
    ...input,
  });
  assertValidStudyAbroadState(snapshot);
  return snapshot;
}
