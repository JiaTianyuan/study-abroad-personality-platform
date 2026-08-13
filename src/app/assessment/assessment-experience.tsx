"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { BrandMark } from "../../components/brand-mark";
import {
  type BehavioralChoice,
  type BilingualStateQuestion,
} from "../../content/assessment";
import type { StudyAbroadFocus } from "../../domain/study-abroad-state";
import type { AvatarPresentation } from "../../domain/avatar-presentation";
import {
  answerBehavioralQuestion,
  answerStateQuestion,
  assessmentDefinition,
  continueToStateQuestions,
  createResultSessionInput,
  createAssessmentSession,
  goBack,
  selectAvatarPresentation,
  showsMidpoint,
  stateQuestionForSequence,
  setAssessmentLocale,
  type AssessmentLocale,
  type AssessmentMode,
  type AssessmentSession,
} from "../../features/assessment/flow";
import type { ResultSessionCreationResponse } from "../../domain/result-delivery/contract";

const interfaceCopy = {
  en: {
    homeLabel: "ROAMTYPE home",
    exit: "Exit",
    progressLabel: "Assessment progress",
    personalitySection: "Personality questions",
    stateSection: "Your life right now",
    back: "Back",
    transitionTitle: "Personality part complete.",
    transitionBody:
      "The last 4 questions only tell us what your study-abroad life looks like right now.",
    continue: "Continue to the last 4 questions",
    selected: "Selected",
    primaryChoice: "Your primary focus",
    midpoint: "You're past the halfway point.",
    avatarPrompt: "How would you like your personality portrait to be presented?",
    avatarMasculine: "Masculine portrait",
    avatarFeminine: "Feminine portrait",
    avatarSupport: "This only changes your portrait presentation. It does not affect your personality result.",
    avatarContinue: "Continue to your result",
    submitting: "Creating your result…",
    submitError: "We couldn't create your result. Please try again.",
  },
  zhCN: {
    homeLabel: "ROAMTYPE 首页",
    exit: "退出",
    progressLabel: "测试进度",
    personalitySection: "人格问题",
    stateSection: "你此刻的留学生活",
    back: "返回上一题",
    transitionTitle: "人格部分完成了。",
    transitionBody: "最后 4 题，只是告诉我们你现在正处在哪一段留学生活里。",
    continue: "继续最后 4 题",
    selected: "已选择",
    primaryChoice: "你的主要关注点",
    midpoint: "已经过半了。",
    avatarPrompt: "你希望你的人格画像怎么呈现？",
    avatarMasculine: "男性形象",
    avatarFeminine: "女性形象",
    avatarSupport: "只影响画像呈现，不影响人格结果。",
    avatarContinue: "继续查看结果",
    submitting: "正在生成结果…",
    submitError: "结果暂时无法生成，请重试。",
  },
} as const;

type AssessmentFocusTarget = Pick<HTMLHeadingElement, "focus">;
type AssessmentScrollTarget = Pick<HTMLElement, "scrollIntoView">;
type AssessmentFrameScheduler = (callback: () => void) => number;
type AssessmentFrameCanceller = (frameId: number) => void;
type AssessmentDelayScheduler = (callback: () => void, delay: number) => number;

export function focusAssessmentStep(
  heading: AssessmentFocusTarget | null,
  scrollTarget: AssessmentScrollTarget | null,
  isResultEntry: boolean,
  scheduleFrame: AssessmentFrameScheduler,
  cancelFrame: AssessmentFrameCanceller,
  scheduleDelay: AssessmentDelayScheduler,
  cancelDelay: AssessmentFrameCanceller,
): (() => void) | undefined {
  if (!heading || !scrollTarget) return;
  if (isResultEntry) {
    heading.focus({ preventScroll: true });
    const scrollToTop = () =>
      scrollTarget.scrollIntoView({
        behavior: "auto",
        block: "start",
        inline: "nearest",
    });
    scrollToTop();
    const firstFrameId = scheduleFrame(() => {
      scrollToTop();
    });
    const delayId = scheduleDelay(scrollToTop, 100);
    return () => {
      cancelFrame(firstFrameId);
      cancelDelay(delayId);
    };
  }
  heading.focus();
}

function Progress({ session }: Readonly<{ session: AssessmentSession }>) {
  const content = interfaceCopy[session.locale];
  const definition = assessmentDefinition(session.mode);
  const sequence =
    session.step.kind === "question"
      ? session.step.sequence
      : definition.personalityQuestionCount;
  const section =
    sequence <= definition.personalityQuestionCount
      ? content.personalitySection
      : content.stateSection;

  return (
    <div className="assessment-progress">
      <div className="assessment-progress__meta">
        <span>{section}</span>
        <strong>{sequence} / {definition.totalScreenCount}</strong>
      </div>
      <div
        className="assessment-progress__track"
        role="progressbar"
        aria-label={content.progressLabel}
        aria-valuemin={1}
        aria-valuemax={definition.totalScreenCount}
        aria-valuenow={sequence}
      >
        <span style={{ width: `${(sequence / definition.totalScreenCount) * 100}%` }} />
      </div>
    </div>
  );
}

function StateQuestion({
  question,
  session,
  onAnswer,
}: Readonly<{
  question: BilingualStateQuestion;
  session: AssessmentSession;
  onAnswer: (value: string | null) => void;
}>) {
  const locale = session.locale;
  const content = interfaceCopy[locale];
  const selected =
    question.kind === "stage"
      ? session.stateAnswers.stage
      : question.kind === "primary-focus"
        ? session.stateAnswers.primaryFocus
        : question.kind === "secondary-focus"
          ? session.stateAnswers.secondaryFocus
          : session.stateAnswers.activityPhase;

  return (
    <div className="state-options" role="group" aria-label={question.prompt[locale]}>
      {question.options.map((option) => {
        const isPrimaryDuplicate =
          question.kind === "secondary-focus" &&
          option.value !== null &&
          option.value === session.stateAnswers.primaryFocus;
        const isSelected = selected === option.value;
        return (
          <button
            className="state-option"
            type="button"
            key={option.value ?? "none"}
            aria-pressed={isSelected}
            disabled={isPrimaryDuplicate}
            onClick={() => onAnswer(option.value as StudyAbroadFocus | string | null)}
          >
            <span className="state-option__marker" aria-hidden="true" />
            <span className="state-option__copy">
              <strong>{option.label[locale]}</strong>
              {option.description ? <span>{option.description[locale]}</span> : null}
              {isPrimaryDuplicate ? <small>{content.primaryChoice}</small> : null}
            </span>
            {isSelected ? <span className="state-option__selected">{content.selected}</span> : null}
          </button>
        );
      })}
    </div>
  );
}

function AvatarPresentationStep({
  session,
  headingRef,
  onSelect,
  onContinue,
  onBack,
  submitting,
  submitError,
}: Readonly<{
  session: AssessmentSession;
  headingRef: React.RefObject<HTMLHeadingElement | null>;
  onSelect: (value: AvatarPresentation) => void;
  onContinue: () => void;
  onBack: () => void;
  submitting: boolean;
  submitError: string | null;
}>) {
  const content = interfaceCopy[session.locale];
  const options: ReadonlyArray<Readonly<{ value: AvatarPresentation; label: string }>> = [
    { value: "masculine", label: content.avatarMasculine },
    { value: "feminine", label: content.avatarFeminine },
  ];

  return (
    <section className="assessment-card avatar-presentation" aria-labelledby="assessment-heading">
      <h1 id="assessment-heading" ref={headingRef} tabIndex={-1}>
        {content.avatarPrompt}
      </h1>
      <p id="avatar-presentation-support">{content.avatarSupport}</p>
      <fieldset className="avatar-presentation__options" aria-describedby="avatar-presentation-support">
        <legend className="sr-only">{content.avatarPrompt}</legend>
        {options.map((option) => (
          <label key={option.value}>
            <input
              type="radio"
              name="avatar-presentation"
              value={option.value}
              checked={session.avatarPresentation === option.value}
              onChange={() => onSelect(option.value)}
            />
            <span>{option.label}</span>
          </label>
        ))}
      </fieldset>
      <button
        className="assessment-primary-action"
        type="button"
        disabled={!session.avatarPresentation || submitting}
        onClick={onContinue}
      >
        {submitting ? content.submitting : content.avatarContinue}<span aria-hidden="true">→</span>
      </button>
      <p className="assessment-submit-status" role="status" aria-live="polite">{submitError ?? ""}</p>
      <button className="assessment-back" type="button" onClick={onBack}>
        <span aria-hidden="true">←</span> {content.back}
      </button>
    </section>
  );
}

export function AssessmentExperience({
  initialLocale,
  initialMode = "quick",
}: Readonly<{
  initialLocale: AssessmentLocale;
  initialMode?: AssessmentMode;
}>) {
  const router = useRouter();
  const [session, setSession] = useState(() =>
    createAssessmentSession(initialLocale, initialMode),
  );
  const shellRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const content = interfaceCopy[session.locale];

  const stepKey =
    session.step.kind === "question" ? `question-${session.step.sequence}` : session.step.kind;

  useEffect(() => {
    return focusAssessmentStep(
      headingRef.current,
      shellRef.current,
      false,
      (callback) => window.requestAnimationFrame(callback),
      (frameId) => window.cancelAnimationFrame(frameId),
      (callback, delay) => window.setTimeout(callback, delay),
      (delayId) => window.clearTimeout(delayId),
    );
  }, [stepKey, session.step.kind]);

  function selectLocale(locale: AssessmentLocale) {
    setSession((current) => setAssessmentLocale(current, locale));
    document.documentElement.lang = locale === "en" ? "en" : "zh-CN";
  }

  async function submitResultSession() {
    const input = createResultSessionInput(session);
    if (!input || submitting) return;
    setSubmitting(true);
    setSubmitError(null);
    try {
      const response = await fetch("/api/result-sessions", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(input),
      });
      if (!response.ok) throw new Error("Result session creation failed.");
      const payload = await response.json() as ResultSessionCreationResponse;
      if (!payload.resultSessionId) throw new Error("Missing result session id.");
      router.push(`/result/${payload.resultSessionId}?lang=${session.locale === "en" ? "en" : "zh-CN"}`);
    } catch {
      setSubmitting(false);
      setSubmitError(interfaceCopy[session.locale].submitError);
    }
  }

  const definition = assessmentDefinition(session.mode);
  const currentPersonalityQuestion =
    session.step.kind === "question" &&
    session.step.sequence <= definition.personalityQuestionCount
      ? definition.personalityQuestionBank.questions[session.step.sequence - 1]
      : undefined;
  const currentStateQuestion =
    session.step.kind === "question"
      ? stateQuestionForSequence(session, session.step.sequence)
      : undefined;

  return (
    <main
      className="assessment-shell"
      lang={session.locale === "en" ? "en" : "zh-CN"}
      ref={shellRef}
    >
      <header className="assessment-header">
        <Link className="brand" href="/" aria-label={content.homeLabel}>
          <BrandMark />
          <span>ROAMTYPE</span>
        </Link>
        <div className="assessment-header__tools">
          <div className="locale-switch" aria-label="Language / 语言">
            <button
              type="button"
              aria-pressed={session.locale === "zhCN"}
              onClick={() => selectLocale("zhCN")}
            >
              中文
            </button>
            <span aria-hidden="true">/</span>
            <button
              type="button"
              aria-pressed={session.locale === "en"}
              onClick={() => selectLocale("en")}
            >
              EN
            </button>
          </div>
          <Link className="assessment-exit" href="/">{content.exit}</Link>
        </div>
      </header>

      <div
        className="assessment-workspace"
      >
        {session.step.kind === "question" || session.step.kind === "state-transition" ? (
          <Progress session={session} />
        ) : null}

        {session.step.kind === "state-transition" ? (
          <section className="assessment-card assessment-transition" aria-labelledby="assessment-heading">
            <span className="assessment-transition__mark" aria-hidden="true">
              {definition.personalityQuestionCount}
            </span>
            <h1 id="assessment-heading" ref={headingRef} tabIndex={-1}>
              {content.transitionTitle}
            </h1>
            <p>{content.transitionBody}</p>
            <button
              className="assessment-primary-action"
              type="button"
              onClick={() => setSession((current) => continueToStateQuestions(current))}
            >
              {content.continue}
              <span aria-hidden="true">→</span>
            </button>
            <button
              className="assessment-back"
              type="button"
              onClick={() => setSession((current) => goBack(current))}
            >
              <span aria-hidden="true">←</span> {content.back}
            </button>
          </section>
        ) : null}

        {session.step.kind === "question" && currentPersonalityQuestion ? (
          <section className="assessment-card" aria-labelledby="assessment-heading">
            <h1 id="assessment-heading" ref={headingRef} tabIndex={-1}>
              {currentPersonalityQuestion.prompt[session.locale]}
            </h1>
            {showsMidpoint(session) ? (
              <p className="assessment-midpoint" role="status">
                {content.midpoint}
              </p>
            ) : null}
            <div className="binary-answers" role="group" aria-label={currentPersonalityQuestion.prompt[session.locale]}>
              {currentPersonalityQuestion.options.map((option) => (
                <button
                  type="button"
                  key={option.choice}
                  aria-pressed={
                    session.personalityAnswers[currentPersonalityQuestion.id] ===
                    option.scoreAs
                  }
                  onClick={() =>
                    setSession((current) =>
                      answerBehavioralQuestion(
                        current,
                        currentPersonalityQuestion,
                        option.choice as BehavioralChoice,
                      ),
                    )
                  }
                >
                  <span className="binary-answers__key" aria-hidden="true">
                    {option.choice.toUpperCase()}
                  </span>
                  <strong>{option.text[session.locale]}</strong>
                </button>
              ))}
            </div>
            {session.step.sequence > 1 ? (
              <button
                className="assessment-back"
                type="button"
                onClick={() => setSession((current) => goBack(current))}
              >
                <span aria-hidden="true">←</span> {content.back}
              </button>
            ) : null}
          </section>
        ) : null}

        {session.step.kind === "question" && currentStateQuestion ? (
          <section className="assessment-card assessment-card--state" aria-labelledby="assessment-heading">
            <h1 id="assessment-heading" ref={headingRef} tabIndex={-1}>
              {currentStateQuestion.prompt[session.locale]}
            </h1>
            <StateQuestion
              question={currentStateQuestion}
              session={session}
              onAnswer={(value) =>
                setSession((current) =>
                  answerStateQuestion(current, current.step.kind === "question" ? current.step.sequence : -1, value),
                )
              }
            />
            <button
              className="assessment-back"
              type="button"
              onClick={() => setSession((current) => goBack(current))}
            >
              <span aria-hidden="true">←</span> {content.back}
            </button>
          </section>
        ) : null}

        {session.step.kind === "avatar-presentation" ? (
          <AvatarPresentationStep
            session={session}
            headingRef={headingRef}
            onSelect={(value) => setSession((current) => selectAvatarPresentation(current, value))}
            onContinue={submitResultSession}
            onBack={() => setSession((current) => goBack(current))}
            submitting={submitting}
            submitError={submitError}
          />
        ) : null}
      </div>
    </main>
  );
}
