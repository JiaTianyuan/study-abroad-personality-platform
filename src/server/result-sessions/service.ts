import { createHash } from "node:crypto";

import { QUICK_V2_ASSESSMENT } from "../../content/assessment";
import {
  buildFavoriteEightSignalObservations,
  generateFavoriteEightProfile,
  withoutFavoriteEightDebugReasons,
} from "../../content/favorite-eight";
import { getPublicStateTeaser } from "../../content/results/state-content/public";
import { isAvatarPresentation } from "../../domain/avatar-presentation";
import { UNLOCK_OFFERS } from "../../domain/entitlements";
import {
  RESULT_DELIVERY_CONTRACT_VERSION,
  type PublicResultPayload,
  type ResultSessionCreationInput,
  type ResultSessionCreationResponse,
  type ResultSessionId,
} from "../../domain/result-delivery/contract";
import { SCORING_RULES_VERSION } from "../../domain/scoring/constants";
import { scoreAssessment } from "../../domain/scoring/score";
import type { AssessmentAnswer, BinaryQuestionBank } from "../../domain/scoring/types";
import { createStudyAbroadStateSnapshot } from "../../domain/study-abroad-state/validation";
import { isStudyAbroadActivityPhase, isStudyAbroadFocus, isStudyAbroadStage } from "../../domain/study-abroad-state/definitions";
import { STUDY_ABROAD_STATE_TAXONOMY_VERSION } from "../../domain/study-abroad-state/versions";
import { TYPE_SYSTEM_VERSION } from "../../domain/type-system/definitions";
import type { ResultSessionRepository, StoredResultSession } from "./model";
import { RESULT_SESSION_TTL_MS } from "./model";

export class InvalidAssessmentEvidenceError extends Error {}
export const RESULT_SESSION_ID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function assertPlainObject(input: unknown): asserts input is Record<string, unknown> {
  if (!input || typeof input !== "object" || Array.isArray(input)) throw new InvalidAssessmentEvidenceError();
}

function validateInput(input: unknown): ResultSessionCreationInput {
  assertPlainObject(input);
  const allowed = new Set(["assessmentMode", "personalityAnswers", "studyAbroadState", "avatarPresentation"]);
  if (Object.keys(input).some((key) => !allowed.has(key))) throw new InvalidAssessmentEvidenceError();
  if (input.assessmentMode !== "quick") throw new InvalidAssessmentEvidenceError();
  if (!Array.isArray(input.personalityAnswers) || !isAvatarPresentation(input.avatarPresentation)) throw new InvalidAssessmentEvidenceError();
  assertPlainObject(input.studyAbroadState);
  const state = input.studyAbroadState;
  const stateKeys = new Set(["stateTaxonomyVersion", "stage", "primaryFocus", "secondaryFocus", "activityPhase"]);
  if (Object.keys(state).some((key) => !stateKeys.has(key)) ||
    state.stateTaxonomyVersion !== STUDY_ABROAD_STATE_TAXONOMY_VERSION ||
    !isStudyAbroadStage(state.stage) || !isStudyAbroadFocus(state.primaryFocus) ||
    (state.secondaryFocus !== null && !isStudyAbroadFocus(state.secondaryFocus)) ||
    state.secondaryFocus === state.primaryFocus || !isStudyAbroadActivityPhase(state.activityPhase)) {
    throw new InvalidAssessmentEvidenceError();
  }
  return {
    assessmentMode: input.assessmentMode,
    personalityAnswers: input.personalityAnswers as ResultSessionCreationInput["personalityAnswers"],
    studyAbroadState: createStudyAbroadStateSnapshot({
      stage: state.stage, primaryFocus: state.primaryFocus,
      secondaryFocus: state.secondaryFocus, activityPhase: state.activityPhase,
    }),
    avatarPresentation: input.avatarPresentation,
  };
}

function canonicalAnswers(input: ResultSessionCreationInput, bank: BinaryQuestionBank): readonly AssessmentAnswer[] {
  const submitted = new Map<string, "yes" | "no">();
  for (const answer of input.personalityAnswers) {
    assertPlainObject(answer);
    if (Object.keys(answer).some((key) => key !== "questionId" && key !== "value") ||
      typeof answer.questionId !== "string" || (answer.value !== "yes" && answer.value !== "no") ||
      submitted.has(answer.questionId)) throw new InvalidAssessmentEvidenceError();
    submitted.set(answer.questionId, answer.value);
  }
  if (submitted.size !== bank.questions.length) throw new InvalidAssessmentEvidenceError();
  return bank.questions.map(({ id }) => {
    const value = submitted.get(id);
    if (!value) throw new InvalidAssessmentEvidenceError();
    return { questionId: id, value };
  });
}

function canonicalEvidenceDigest(
  input: ResultSessionCreationInput,
  answers: readonly AssessmentAnswer[],
  questionBankVersion: string,
): string {
  const state = input.studyAbroadState;
  const canonical = JSON.stringify({
    assessmentMode: input.assessmentMode,
    questionBankVersion,
    scoringVersion: SCORING_RULES_VERSION,
    typeSystemVersion: TYPE_SYSTEM_VERSION,
    personalityAnswers: answers,
    studyAbroadState: {
      stateTaxonomyVersion: state.stateTaxonomyVersion, stage: state.stage,
      primaryFocus: state.primaryFocus, secondaryFocus: state.secondaryFocus,
      activityPhase: state.activityPhase,
    },
    avatarPresentation: input.avatarPresentation,
  });
  return createHash("sha256").update(canonical).digest("hex");
}

export function publicResultFor(session: StoredResultSession): PublicResultPayload {
  const teaser = getPublicStateTeaser(session.studyAbroadState.stage, session.studyAbroadState.primaryFocus);
  return {
    kind: "public", contractVersion: RESULT_DELIVERY_CONTRACT_VERSION,
    resultSessionId: session.id as ResultSessionId, assessmentMode: session.assessmentMode,
    stateTeaser: teaser.teaserHook,
    resultGate: { portraitPlaceholder: "abstract-locked-silhouette", identityLocked: true },
    unlockOffers: [UNLOCK_OFFERS["personality-reveal"]]
      .map(({ id, amountFen }) => ({ id, amountFen, currency: "CNY" as const })),
  };
}

export async function createResultSession(
  rawInput: unknown, ownerBindingHash: string, repository: ResultSessionRepository,
  now = new Date(),
): Promise<ResultSessionCreationResponse> {
  let input: ResultSessionCreationInput;
  try { input = validateInput(rawInput); } catch { throw new InvalidAssessmentEvidenceError(); }
  const bank = QUICK_V2_ASSESSMENT.personalityQuestionBank;
  const answers = canonicalAnswers(input, bank);
  const score = scoreAssessment(bank, { mode: "quick", answers });
  const assessmentEvidenceDigest = canonicalEvidenceDigest(input, answers, bank.version);
  const stateTags = [
    input.studyAbroadState.stage,
    input.studyAbroadState.primaryFocus,
    ...(input.studyAbroadState.secondaryFocus
      ? [input.studyAbroadState.secondaryFocus]
      : []),
    input.studyAbroadState.activityPhase,
  ];
  const favoriteEightProfile = withoutFavoriteEightDebugReasons(
    generateFavoriteEightProfile({
      mode: input.assessmentMode,
      typeCode: score.typeCode,
      stableSeed: assessmentEvidenceDigest,
      signalObservations: buildFavoriteEightSignalObservations(bank, answers),
      stateTags,
    }),
  );
  const stored = await repository.create({
    expiresAt: new Date(now.getTime() + RESULT_SESSION_TTL_MS), ownerBindingHash,
    assessmentMode: input.assessmentMode, questionBankVersion: bank.version,
    scoringVersion: SCORING_RULES_VERSION, typeSystemVersion: TYPE_SYSTEM_VERSION,
    assessmentEvidenceDigest, typeCode: score.typeCode,
    studyAbroadState: input.studyAbroadState,
    stateTaxonomyVersion: input.studyAbroadState.stateTaxonomyVersion,
    avatarPresentation: input.avatarPresentation,
    favoriteEightProfile,
  });
  const publicResult = publicResultFor(stored);
  return { resultSessionId: publicResult.resultSessionId, publicResult };
}

export async function findOwnedResultSession(
  id: string, ownerBindingHash: string, repository: ResultSessionRepository, now = new Date(),
): Promise<StoredResultSession | null> {
  if (!RESULT_SESSION_ID_PATTERN.test(id)) return null;
  return repository.findOwnedActive(id, ownerBindingHash, now);
}
