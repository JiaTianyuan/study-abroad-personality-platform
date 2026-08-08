import {
  STUDY_ABROAD_ACTIVITY_PHASES,
  STUDY_ABROAD_FOCUSES,
  STUDY_ABROAD_STAGES,
  STUDY_ABROAD_STATE_TAXONOMY_VERSION,
} from "../../../domain/study-abroad-state";
import { STYLE_IDS_BY_DIMENSION } from "../../../domain/type-system";
import { PUBLIC_STATE_CONTENT_HEADER, PUBLIC_STATE_TEASERS } from "./public";
import {
  LOCKED_STATE_REVEALS,
  RESTRICTED_STATE_CONTENT_HEADER,
  STATE_PHASE_TITLES,
} from "./restricted";
import {
  STATE_FOCUS_IDENTITIES,
  STATE_FOCUS_PERSONALITY_MAPPINGS,
} from "./restricted-metadata";
import type { StateContentValidationIssue, StateContentValidationResult } from "./types";
import { STATE_CONTENT_CONTRACT_VERSION, STATE_CONTENT_VERSION } from "./versions";

const pairKeys = STUDY_ABROAD_STAGES.flatMap((stage) =>
  STUDY_ABROAD_FOCUSES.map((focus) => `${stage}:${focus}`),
);
const phaseKeys = STUDY_ABROAD_STAGES.flatMap((stage) =>
  STUDY_ABROAD_FOCUSES.flatMap((focus) =>
    STUDY_ABROAD_ACTIVITY_PHASES.map((phase) => `${stage}:${focus}:${phase}`),
  ),
);

function completeText(value: { en: string; zhCN: string }): boolean {
  return value.en.trim().length > 0 && value.zhCN.trim().length > 0;
}

function exactKeys(actual: readonly string[], expected: readonly string[]): boolean {
  return actual.length === expected.length &&
    new Set(actual).size === expected.length &&
    expected.every((key) => actual.includes(key));
}

export function validateStateContent(): StateContentValidationResult {
  const issues: StateContentValidationIssue[] = [];
  const add = (code: string, message: string) => issues.push({ code, message });

  for (const header of [PUBLIC_STATE_CONTENT_HEADER, RESTRICTED_STATE_CONTENT_HEADER]) {
    if (header.contractVersion !== STATE_CONTENT_CONTRACT_VERSION) add("invalid-contract-version", "State content contract version does not match.");
    if (header.contentVersion !== STATE_CONTENT_VERSION) add("invalid-content-version", "State candidate content version does not match.");
    if (header.stateTaxonomyVersion !== STUDY_ABROAD_STATE_TAXONOMY_VERSION) add("invalid-taxonomy-version", "State taxonomy version does not match.");
  }

  if (!exactKeys(PUBLIC_STATE_TEASERS.map(({ stage, focus }) => `${stage}:${focus}`), pairKeys)) add("invalid-teaser-matrix", "Public teasers must cover every Stage × Focus pair exactly once.");
  if (!PUBLIC_STATE_TEASERS.every(({ teaserHook }) => completeText(teaserHook))) add("invalid-teaser-copy", "Every teaser must be bilingual.");
  if (!exactKeys(LOCKED_STATE_REVEALS.map(({ stage, focus }) => `${stage}:${focus}`), pairKeys)) add("invalid-reveal-matrix", "Locked reveals must cover every Stage × Focus pair exactly once.");
  if (!LOCKED_STATE_REVEALS.every(({ lockedReveal }) => completeText(lockedReveal))) add("invalid-reveal-copy", "Every locked reveal must be bilingual.");
  if (!exactKeys(STATE_PHASE_TITLES.map(({ stage, focus, activityPhase }) => `${stage}:${focus}:${activityPhase}`), phaseKeys)) add("invalid-phase-matrix", "Phase titles must cover every Stage × Focus × Activity Phase exactly once.");
  if (!STATE_PHASE_TITLES.every(({ title }) => completeText(title))) add("invalid-phase-copy", "Every phase title must be bilingual.");

  const identityFocuses = STATE_FOCUS_IDENTITIES.map(({ focus }) => focus);
  if (!exactKeys(identityFocuses, STUDY_ABROAD_FOCUSES)) add("invalid-focus-identities", "Focus identities must represent all six focuses exactly once.");
  if (!STATE_FOCUS_IDENTITIES.every(({ name }) => completeText(name))) add("invalid-focus-identity-copy", "Focus identities must be bilingual.");

  const mappingFocuses = STATE_FOCUS_PERSONALITY_MAPPINGS.map(({ focus }) => focus);
  if (!exactKeys(mappingFocuses, STUDY_ABROAD_FOCUSES)) add("invalid-focus-mappings", "Personality mappings must represent all six focuses exactly once.");
  for (const mapping of STATE_FOCUS_PERSONALITY_MAPPINGS) {
    const validStyles = STYLE_IDS_BY_DIMENSION[mapping.dimensionId];
    if (mapping.styleIds.length !== 3 || !mapping.styleIds.every((id) => validStyles.includes(id as never))) {
      add("invalid-focus-mapping-styles", `${mapping.focus} references styles outside ${mapping.dimensionId}.`);
    }
  }

  return issues.length === 0 ? { valid: true, issues: [] } : { valid: false, issues };
}
