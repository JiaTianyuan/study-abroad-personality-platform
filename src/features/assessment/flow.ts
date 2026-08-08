import {
  binaryValueForBehavioralChoice,
  QUICK_V2_ASSESSMENT,
  type BehavioralChoice,
  type BilingualBehavioralQuickQuestion,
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

export type AssessmentLocale = "en" | "zhCN";
export type ImplementedAssessmentMode = "quick";
export type AssessmentStep =
  | Readonly<{ kind: "question"; sequence: number }>
  | Readonly<{ kind: "state-transition" }>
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
  step: AssessmentStep;
  personalityAnswers: Readonly<Partial<Record<QuestionId, BinaryAnswerValue>>>;
  stateAnswers: StateAnswerDraft;
  completion?: AssessmentCompletion;
}>;

export function localeFromParam(value: string | undefined): AssessmentLocale {
  return value === "en" ? "en" : "zhCN";
}

export function assessmentHref(
  locale: AssessmentLocale,
  mode: ImplementedAssessmentMode = "quick",
): string {
  return `/assessment?mode=${mode}&lang=${locale === "en" ? "en" : "zh-CN"}`;
}

export function createAssessmentSession(
  locale: AssessmentLocale = "zhCN",
): AssessmentSession {
  return {
    locale,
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
  if (sequence < 1 || sequence > 24) return session;

  return {
    ...session,
    completion: undefined,
    personalityAnswers: { ...session.personalityAnswers, [questionId]: value },
    step:
      sequence === 24
        ? { kind: "state-transition" }
        : { kind: "question", sequence: sequence + 1 },
  };
}

export function answerBehavioralQuestion(
  session: AssessmentSession,
  question: BilingualBehavioralQuickQuestion,
  choice: BehavioralChoice,
): AssessmentSession {
  return answerPersonalityQuestion(
    session,
    question.id,
    binaryValueForBehavioralChoice(question, choice),
    question.sequence,
  );
}

export function continueToStateQuestions(
  session: AssessmentSession,
): AssessmentSession {
  return { ...session, step: { kind: "question", sequence: 25 } };
}

export function answerStateQuestion(
  session: AssessmentSession,
  sequence: 25 | 26 | 27 | 28,
  value: string | null,
): AssessmentSession {
  let stateAnswers: StateAnswerDraft = session.stateAnswers;

  if (sequence === 25 && isStudyAbroadStage(value)) {
    stateAnswers = { ...stateAnswers, stage: value };
  } else if (sequence === 26 && isStudyAbroadFocus(value)) {
    stateAnswers = {
      ...stateAnswers,
      primaryFocus: value,
      secondaryFocus:
        stateAnswers.secondaryFocus === value
          ? undefined
          : stateAnswers.secondaryFocus,
    };
  } else if (
    sequence === 27 &&
    (value === null ||
      (isStudyAbroadFocus(value) && value !== stateAnswers.primaryFocus))
  ) {
    stateAnswers = { ...stateAnswers, secondaryFocus: value };
  } else if (sequence === 28 && isStudyAbroadActivityPhase(value)) {
    stateAnswers = { ...stateAnswers, activityPhase: value };
  } else {
    return session;
  }

  const updated = { ...session, completion: undefined, stateAnswers };
  if (sequence < 28) {
    return { ...updated, step: { kind: "question", sequence: sequence + 1 } };
  }

  const completion = completeAssessment(updated);
  return completion
    ? { ...updated, completion, step: { kind: "complete" } }
    : updated;
}

export function goBack(session: AssessmentSession): AssessmentSession {
  if (session.step.kind === "complete") {
    return { ...session, step: { kind: "question", sequence: 28 } };
  }
  if (session.step.kind === "state-transition") {
    return { ...session, step: { kind: "question", sequence: 24 } };
  }
  if (session.step.sequence === 25) {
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
  return QUICK_V2_ASSESSMENT.personalityQuestionBank.questions.flatMap(
    (question) => {
      const value = session.personalityAnswers[question.id];
      return value ? [{ questionId: question.id, value }] : [];
    },
  );
}

export function canCompleteAssessment(session: AssessmentSession): boolean {
  return (
    personalityAnswerList(session).length === 24 &&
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
    QUICK_V2_ASSESSMENT.personalityQuestionBank,
    { mode: "quick", answers: personalityAnswerList(session) },
  );
  const studyAbroadState = createStudyAbroadStateSnapshot({
    stage: session.stateAnswers.stage!,
    primaryFocus: session.stateAnswers.primaryFocus!,
    secondaryFocus: session.stateAnswers.secondaryFocus ?? null,
    activityPhase: session.stateAnswers.activityPhase!,
  });

  return { personality, studyAbroadState };
}
