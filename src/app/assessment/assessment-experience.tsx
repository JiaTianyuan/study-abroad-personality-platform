"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { BrandMark } from "../../components/brand-mark";
import {
  QUICK_V2_ASSESSMENT,
  type BehavioralChoice,
  type BilingualStateQuestion,
} from "../../content/assessment";
import type { StudyAbroadFocus } from "../../domain/study-abroad-state";
import {
  answerBehavioralQuestion,
  answerStateQuestion,
  continueToStateQuestions,
  createAssessmentSession,
  goBack,
  setAssessmentLocale,
  type AssessmentLocale,
  type AssessmentSession,
} from "../../features/assessment/flow";

const interfaceCopy = {
  en: {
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
    completeTitle: "You're done. Your result is ready.",
    completeBody:
      "Your personality result and current study-abroad state have been calculated. The reveal comes next.",
    locked: "Result reveal locked for the next milestone",
    returnHome: "Return home",
  },
  zhCN: {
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
    completeTitle: "测完了。你的结果已经准备好了。",
    completeBody: "你的人格结果和当前留学生活状态已经计算完成。揭晓会在下一步到来。",
    locked: "结果揭晓将在下一里程碑开放",
    returnHome: "返回首页",
  },
} as const;

function Progress({ session }: Readonly<{ session: AssessmentSession }>) {
  const content = interfaceCopy[session.locale];
  const sequence =
    session.step.kind === "question"
      ? session.step.sequence
      : session.step.kind === "complete"
        ? 28
        : 24;
  const section = sequence <= 24 ? content.personalitySection : content.stateSection;

  return (
    <div className="assessment-progress">
      <div className="assessment-progress__meta">
        <span>{section}</span>
        <strong>{sequence} / 28</strong>
      </div>
      <div
        className="assessment-progress__track"
        role="progressbar"
        aria-label={content.progressLabel}
        aria-valuemin={1}
        aria-valuemax={28}
        aria-valuenow={sequence}
      >
        <span style={{ width: `${(sequence / 28) * 100}%` }} />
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

export function AssessmentExperience({
  initialLocale,
}: Readonly<{ initialLocale: AssessmentLocale }>) {
  const [session, setSession] = useState(() => createAssessmentSession(initialLocale));
  const headingRef = useRef<HTMLHeadingElement>(null);
  const content = interfaceCopy[session.locale];

  const stepKey =
    session.step.kind === "question" ? `question-${session.step.sequence}` : session.step.kind;

  useEffect(() => {
    headingRef.current?.focus();
  }, [stepKey]);

  function selectLocale(locale: AssessmentLocale) {
    setSession((current) => setAssessmentLocale(current, locale));
    document.documentElement.lang = locale === "en" ? "en" : "zh-CN";
  }

  const currentScreen =
    session.step.kind === "question"
      ? QUICK_V2_ASSESSMENT.screens[session.step.sequence - 1]
      : undefined;

  return (
    <main className="assessment-shell" lang={session.locale === "en" ? "en" : "zh-CN"}>
      <header className="assessment-header">
        <Link className="brand" href="/" aria-label="ROAMTYPE home">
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

      <div className="assessment-workspace">
        <Progress session={session} />

        {session.step.kind === "state-transition" ? (
          <section className="assessment-card assessment-transition" aria-labelledby="assessment-heading">
            <span className="assessment-transition__mark" aria-hidden="true">24</span>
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

        {session.step.kind === "question" && currentScreen?.kind === "personality" ? (
          <section className="assessment-card" aria-labelledby="assessment-heading">
            <h1 id="assessment-heading" ref={headingRef} tabIndex={-1}>
              {currentScreen.question.prompt[session.locale]}
            </h1>
            <div className="binary-answers" role="group" aria-label={currentScreen.question.prompt[session.locale]}>
              {currentScreen.question.options.map((option) => (
                <button
                  type="button"
                  key={option.choice}
                  aria-pressed={
                    session.personalityAnswers[currentScreen.question.id] ===
                    option.scoreAs
                  }
                  onClick={() =>
                    setSession((current) =>
                      answerBehavioralQuestion(
                        current,
                        currentScreen.question,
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
            {currentScreen.sequence > 1 ? (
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

        {session.step.kind === "question" && currentScreen?.kind === "state" ? (
          <section className="assessment-card assessment-card--state" aria-labelledby="assessment-heading">
            <h1 id="assessment-heading" ref={headingRef} tabIndex={-1}>
              {currentScreen.question.prompt[session.locale]}
            </h1>
            <StateQuestion
              question={currentScreen.question}
              session={session}
              onAnswer={(value) =>
                setSession((current) =>
                  answerStateQuestion(current, currentScreen.sequence, value),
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

        {session.step.kind === "complete" ? (
          <section className="assessment-card assessment-complete" aria-labelledby="assessment-heading">
            <div className="assessment-complete__lock" aria-hidden="true">
              <span />
            </div>
            <h1 id="assessment-heading" ref={headingRef} tabIndex={-1}>
              {content.completeTitle}
            </h1>
            <p>{content.completeBody}</p>
            <div className="assessment-complete__notice">
              <span aria-hidden="true">■</span>
              {content.locked}
            </div>
            <Link className="assessment-home-link" href="/">{content.returnHome}</Link>
            <button
              className="assessment-back"
              type="button"
              onClick={() => setSession((current) => goBack(current))}
            >
              <span aria-hidden="true">←</span> {content.back}
            </button>
          </section>
        ) : null}
      </div>
    </main>
  );
}
