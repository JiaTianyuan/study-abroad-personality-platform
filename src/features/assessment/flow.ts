import {
  ADVANCED_36_QUESTION_BANK,
  QUICK_V2_ASSESSMENT,
  STUDY_ABROAD_STATE_QUESTIONS,
  type BehavioralChoice,
  type BilingualBehavioralAdvancedQuestion,
  type BilingualBehavioralQuickQuestion,
  type BilingualStateQuestion,
} from "../../content/assessment";
import {
  scoreAssessment,
  type AssessmentAnswer,
  type AssessmentScoreResult,
  type BinaryAnswerValue,
  type QuestionId,
} from "../../domain/scoring";
import {
  createStudyAbroadStateSnapshot,
  isStudyAbroadActivityPhase,
  isStudyAbroadFocus,
  isStudyAbroadStage,
  type StudyAbroadActivityPhase,
  type StudyAbroadFocus,
  type StudyAbroadStage,
  type StudyAbroadStateSnapshot,
} from "../../domain/study-abroad-state";
import type { AvatarPresentation } from "../../domain/avatar-presentation";

export type AssessmentLocale = "en" | "zhCN";
export type AssessmentMode = "quick" | "advanced";
export type ImplementedAssessmentMode = AssessmentMode;
export type BehavioralAssessmentQuestion =
  | BilingualBehavioralQuickQuestion
  | BilingualBehavioralAdvancedQuestion;
export type AssessmentStep =
  | Readonly<{ kind: "question"; sequence: number }>
  | Readonly<{ kind: "state-transition" }>
  | Readonly<{ kind: "avatar-presentation" }>
  | Readonly<{ kind: "complete" }>;

export type StateAnswerDraft = Readonly<{
  stage?: StudyAbroadStage;
  primaryFocus?: StudyAbroadFocus;
  secondaryFocus?: StudyAbroadFocus | null;
  activityPhase?: StudyAbroadActivityPhase;
}>;

export type AssessmentCompletion = Readonly<{
  personality: AssessmentScoreResult;
  studyAbroadState: StudyAbroadStateSnapshot;
}>;

export type AssessmentSession = Readonly<{
  locale: AssessmentLocale;
  mode: AssessmentMode;
  step: AssessmentStep;
  personalityAnswers: Readonly<Partial<Record<QuestionId, BinaryAnswerValue>>>;
  stateAnswers: StateAnswerDraft;
  avatarPresentation?: AvatarPresentation;
  completion?: AssessmentCompletion;
}>;

export function localeFromParam(value: string | undefined): AssessmentLocale {
  return value === "en" ? "en" : "zhCN";
}

export function modeFromParam(value: string | undefined): AssessmentMode {
  return value === "advanced" ? "advanced" : "quick";
}

export function assessmentDefinition(mode: AssessmentMode) {
  const personalityQuestionBank =
    mode === "advanced"
      ? ADVANCED_36_QUESTION_BANK
      : QUICK_V2_ASSESSMENT.personalityQuestionBank;
  const personalityQuestionCount = personalityQuestionBank.questions.length;
  return {
    personalityQuestionBank,
    personalityQuestionCount,
    stateStartSequence: personalityQuestionCount + 1,
    totalScreenCount: personalityQuestionCount + STUDY_ABROAD_STATE_QUESTIONS.length,
  } as const;
}

export function assessmentHref(
  locale: AssessmentLocale,
  mode: ImplementedAssessmentMode = "quick",
): string {
  return `/assessment?mode=${mode}&lang=${locale === "en" ? "en" : "zh-CN"}`;
}

export function createAssessmentSession(
  locale: AssessmentLocale = "zhCN",
  mode: AssessmentMode = "quick",
): AssessmentSession {
  return {
    locale,
    mode,
    step: { kind: "question", sequence: 1 },
    personalityAnswers: {},
    stateAnswers: {},
  };
}

export function setAssessmentLocale(
  session: AssessmentSession,
  locale: AssessmentLocale,
): AssessmentSession {
  return { ...session, locale };
}

export function answerPersonalityQuestion(
  session: AssessmentSession,
  questionId: QuestionId,
  value: BinaryAnswerValue,
  sequence: number,
): AssessmentSession {
  const { personalityQuestionCount } = assessmentDefinition(session.mode);
  if (sequence < 1 || sequence > personalityQuestionCount) return session;

  return {
    ...session,
    completion: undefined,
    personalityAnswers: { ...session.personalityAnswers, [questionId]: value },
    step:
      sequence === personalityQuestionCount
        ? { kind: "state-transition" }
        : { kind: "question", sequence: sequence + 1 },
  };
}

export function answerBehavioralQuestion(
  session: AssessmentSession,
  question: BehavioralAssessmentQuestion,
  choice: BehavioralChoice,
): AssessmentSession {
  const option = question.options.find((candidate) => candidate.choice === choice);
  if (!option) return session;
  return answerPersonalityQuestion(
    session,
    question.id,
    option.scoreAs,
    question.sequence,
  );
}

export function continueToStateQuestions(
  session: AssessmentSession,
): AssessmentSession {
  return {
    ...session,
    step: {
      kind: "question",
      sequence: assessmentDefinition(session.mode).stateStartSequence,
    },
  };
}

export function stateQuestionForSequence(
  session: AssessmentSession,
  sequence: number,
): BilingualStateQuestion | undefined {
  const stateIndex =
    sequence - assessmentDefinition(session.mode).stateStartSequence;
  return STUDY_ABROAD_STATE_QUESTIONS[stateIndex];
}

export function showsAdvancedMidpoint(session: AssessmentSession): boolean {
  return (
    session.mode === "advanced" &&
    session.step.kind === "question" &&
    session.step.sequence === 19
  );
}

export function answerStateQuestion(
  session: AssessmentSession,
  sequence: number,
  value: string | null,
): AssessmentSession {
  const definition = assessmentDefinition(session.mode);
  const stateIndex = sequence - definition.stateStartSequence;
  let stateAnswers: StateAnswerDraft = session.stateAnswers;

  if (stateIndex === 0 && isStudyAbroadStage(value)) {
    stateAnswers = { ...stateAnswers, stage: value };
  } else if (stateIndex === 1 && isStudyAbroadFocus(value)) {
    stateAnswers = {
      ...stateAnswers,
      primaryFocus: value,
      secondaryFocus:
        stateAnswers.secondaryFocus === value
          ? undefined
          : stateAnswers.secondaryFocus,
    };
  } else if (
    stateIndex === 2 &&
    (value === null ||
      (isStudyAbroadFocus(value) && value !== stateAnswers.primaryFocus))
  ) {
    stateAnswers = { ...stateAnswers, secondaryFocus: value };
  } else if (stateIndex === 3 && isStudyAbroadActivityPhase(value)) {
    stateAnswers = { ...stateAnswers, activityPhase: value };
  } else {
    return session;
  }

  const updated = { ...session, completion: undefined, stateAnswers };
  if (sequence < definition.totalScreenCount) {
    return { ...updated, step: { kind: "question", sequence: sequence + 1 } };
  }

  return canCompleteAssessment(updated)
    ? { ...updated, step: { kind: "avatar-presentation" } }
    : updated;
}

export function selectAvatarPresentation(
  session: AssessmentSession,
  avatarPresentation: AvatarPresentation,
): AssessmentSession {
  if (session.step.kind !== "avatar-presentation") return session;
  return { ...session, avatarPresentation, completion: undefined };
}

export function continueToResultGate(
  session: AssessmentSession,
): AssessmentSession {
  if (session.step.kind !== "avatar-presentation" || !session.avatarPresentation) {
    return session;
  }
  const completion = completeAssessment(session);
  return completion
    ? { ...session, completion, step: { kind: "complete" } }
    : session;
}

export function goBack(session: AssessmentSession): AssessmentSession {
  const definition = assessmentDefinition(session.mode);
  if (session.step.kind === "complete") {
    return {
      ...session,
      completion: undefined,
      step: { kind: "avatar-presentation" },
    };
  }
  if (session.step.kind === "avatar-presentation") {
    return {
      ...session,
      avatarPresentation: undefined,
      completion: undefined,
      step: { kind: "question", sequence: definition.totalScreenCount },
    };
  }
  if (session.step.kind === "state-transition") {
    return {
      ...session,
      step: { kind: "question", sequence: definition.personalityQuestionCount },
    };
  }
  if (session.step.sequence === definition.stateStartSequence) {
    return { ...session, step: { kind: "state-transition" } };
  }
  if (session.step.sequence > 1) {
    return {
      ...session,
      step: { kind: "question", sequence: session.step.sequence - 1 },
    };
  }
  return session;
}

export function personalityAnswerList(
  session: AssessmentSession,
): readonly AssessmentAnswer[] {
  return assessmentDefinition(session.mode).personalityQuestionBank.questions.flatMap(
    (question) => {
      const value = session.personalityAnswers[question.id];
      return value ? [{ questionId: question.id, value }] : [];
    },
  );
}

export function canCompleteAssessment(session: AssessmentSession): boolean {
  const { personalityQuestionCount } = assessmentDefinition(session.mode);
  return (
    personalityAnswerList(session).length === personalityQuestionCount &&
    session.stateAnswers.stage !== undefined &&
    session.stateAnswers.primaryFocus !== undefined &&
    session.stateAnswers.activityPhase !== undefined &&
    session.stateAnswers.secondaryFocus !== session.stateAnswers.primaryFocus
  );
}

export function completeAssessment(
  session: AssessmentSession,
): AssessmentCompletion | undefined {
  if (!canCompleteAssessment(session)) return undefined;

  const personality = scoreAssessment(
    assessmentDefinition(session.mode).personalityQuestionBank,
    {
      mode: session.mode === "advanced" ? "deep" : "quick",
      answers: personalityAnswerList(session),
    },
  );
  const studyAbroadState = createStudyAbroadStateSnapshot({
    stage: session.stateAnswers.stage!,
    primaryFocus: session.stateAnswers.primaryFocus!,
    secondaryFocus: session.stateAnswers.secondaryFocus ?? null,
    activityPhase: session.stateAnswers.activityPhase!,
  });

  return { personality, studyAbroadState };
}
