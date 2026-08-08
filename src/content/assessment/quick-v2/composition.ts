import { STUDY_ABROAD_STATE_TAXONOMY_VERSION } from "../../../domain/study-abroad-state";
import { QUICK_24_AB_QUESTION_BANK } from "../quick-24-ab";
import { STUDY_ABROAD_STATE_QUESTIONS } from "../study-abroad-state";
import type { QuickV2AssessmentComposition } from "../types";

export const QUICK_V2_ASSESSMENT_VERSION = "quick-81-v2-candidate.2" as const;

const personalityScreens = QUICK_24_AB_QUESTION_BANK.questions.map((question) =>
  Object.freeze({ kind: "personality" as const, sequence: question.sequence, question }),
);
const stateScreens = STUDY_ABROAD_STATE_QUESTIONS.map((question) =>
  Object.freeze({ kind: "state" as const, sequence: question.sequence, question }),
);

export const QUICK_V2_ASSESSMENT = Object.freeze({
  version: QUICK_V2_ASSESSMENT_VERSION,
  personalityQuestionBank: QUICK_24_AB_QUESTION_BANK,
  stateTaxonomyVersion: STUDY_ABROAD_STATE_TAXONOMY_VERSION,
  screens: Object.freeze([...personalityScreens, ...stateScreens]),
}) satisfies QuickV2AssessmentComposition;
