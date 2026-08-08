import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import {
  AssessmentExperience,
  focusAssessmentStep,
} from "../../app/assessment/assessment-experience";
import {
  ADVANCED_36_QUESTION_BANK,
  QUICK_V2_ASSESSMENT,
} from "../../content/assessment";
import { scoreAssessment } from "../../domain/scoring";
import { isPersonalityTypeCode } from "../../domain/type-system";
import {
  answerBehavioralQuestion,
  answerStateQuestion,
  assessmentDefinition,
  continueToStateQuestions,
  continueToResultGate,
  createAssessmentSession,
  goBack,
  personalityAnswerList,
  setAssessmentLocale,
  selectAvatarPresentation,
  showsAdvancedMidpoint,
  stateQuestionForSequence,
  type AssessmentSession,
} from "./flow";

function answerAdvancedPersonality(
  initial = createAssessmentSession("zhCN", "advanced"),
): AssessmentSession {
  return ADVANCED_36_QUESTION_BANK.questions.reduce(
    (session, question, index) =>
      answerBehavioralQuestion(session, question, index % 2 === 0 ? "a" : "b"),
    initial,
  );
}

function completeAdvanced(initial: AssessmentSession): AssessmentSession {
  let session = continueToStateQuestions(initial);
  session = answerStateQuestion(session, 37, "in-abroad");
  session = answerStateQuestion(session, 38, "academics-coursework");
  session = answerStateQuestion(session, 39, null);
  session = answerStateQuestion(session, 40, "active");
  session = selectAvatarPresentation(session, "feminine");
  return continueToResultGate(session);
}

describe("Advanced Assessment Flow V1", () => {
  it("resets to the top and focuses the heading specifically on Result Gate entry", () => {
    const focusCalls: Array<FocusOptions | undefined> = [];
    const scrollCalls: ScrollIntoViewOptions[] = [];
    const heading = {
      focus: (options?: FocusOptions) => focusCalls.push(options),
    };
    const scrollTarget = {
      scrollIntoView: (options?: boolean | ScrollIntoViewOptions) => {
        if (typeof options === "object") {
          scrollCalls.push(options);
        }
      },
    };
    const scheduledResets: Array<() => void> = [];
    const delayedResets: Array<() => void> = [];

    focusAssessmentStep(heading, scrollTarget, true, (callback) => {
      scheduledResets.push(callback);
      return scheduledResets.length;
    }, () => undefined, (callback) => {
      delayedResets.push(callback);
      return delayedResets.length;
    }, () => undefined);
    scheduledResets.shift()?.();
    delayedResets.shift()?.();

    expect(scrollCalls).toEqual([
      { behavior: "auto", block: "start", inline: "nearest" },
      { behavior: "auto", block: "start", inline: "nearest" },
      { behavior: "auto", block: "start", inline: "nearest" },
    ]);
    expect(focusCalls).toEqual([{ preventScroll: true }]);
  });

  it("keeps ordinary question focus without resetting scroll", () => {
    const focusCalls: Array<FocusOptions | undefined> = [];
    const scrollCalls: ScrollIntoViewOptions[] = [];

    focusAssessmentStep(
      { focus: (options?: FocusOptions) => focusCalls.push(options) },
      {
        scrollIntoView: (options?: boolean | ScrollIntoViewOptions) => {
          if (typeof options === "object") {
            scrollCalls.push(options);
          }
        },
      },
      false,
      () => 1,
      () => undefined,
      () => 1,
      () => undefined,
    );

    expect(scrollCalls).toEqual([]);
    expect(focusCalls).toEqual([undefined]);
  });

  it("resolves Quick and Advanced through one mode-aware contract", () => {
    const quick = assessmentDefinition("quick");
    const advanced = assessmentDefinition("advanced");

    expect(quick.personalityQuestionBank).toBe(
      QUICK_V2_ASSESSMENT.personalityQuestionBank,
    );
    expect(quick.personalityQuestionCount).toBe(24);
    expect(quick.totalScreenCount).toBe(28);
    expect(advanced.personalityQuestionBank).toBe(ADVANCED_36_QUESTION_BANK);
    expect(advanced.personalityQuestionCount).toBe(36);
    expect(advanced.totalScreenCount).toBe(40);
  });

  it("renders Advanced Q1 bilingual A/B copy with 1 / 40 progress", () => {
    const chinese = renderToStaticMarkup(
      <AssessmentExperience initialLocale="zhCN" initialMode="advanced" />,
    );
    const english = renderToStaticMarkup(
      <AssessmentExperience initialLocale="en" initialMode="advanced" />,
    );
    const first = ADVANCED_36_QUESTION_BANK.questions[0];

    expect(chinese).toContain(first.prompt.zhCN);
    expect(chinese).toContain(first.options[0].text.zhCN);
    expect(chinese).toContain(first.options[1].text.zhCN);
    expect(chinese).toContain("1 / 40");
    expect(english).toContain(first.prompt.en);
    expect(english).toContain(first.options[0].text.en);
    expect(english).toContain(first.options[1].text.en);
    expect(english).toContain("1 / 40");
    expect(chinese).not.toMatch(/是<|否</);
    expect(english).not.toMatch(/Yes<|No</);
  });

  it("advances, restores the prior answer, and replaces it without duplication", () => {
    const first = ADVANCED_36_QUESTION_BANK.questions[0];
    let session = answerBehavioralQuestion(
      createAssessmentSession("zhCN", "advanced"),
      first,
      "a",
    );
    expect(session.step).toEqual({ kind: "question", sequence: 2 });
    session = goBack(session);
    expect(session.step).toEqual({ kind: "question", sequence: 1 });
    expect(session.personalityAnswers[first.id]).toBe("yes");
    session = answerBehavioralQuestion(session, first, "b");
    expect(session.personalityAnswers[first.id]).toBe("no");
    expect(Object.keys(session.personalityAnswers)).toHaveLength(1);
  });

  it("shows one Advanced-only midpoint line on Q19 without adding a screen", () => {
    const through18 = ADVANCED_36_QUESTION_BANK.questions
      .slice(0, 18)
      .reduce(
        (session, question) => answerBehavioralQuestion(session, question, "a"),
        createAssessmentSession("zhCN", "advanced"),
      );
    expect(through18.step).toEqual({ kind: "question", sequence: 19 });
    expect(showsAdvancedMidpoint(through18)).toBe(true);
    expect(
      showsAdvancedMidpoint(createAssessmentSession("zhCN", "quick")),
    ).toBe(false);
    const through19 = answerBehavioralQuestion(
      through18,
      ADVANCED_36_QUESTION_BANK.questions[18],
      "a",
    );
    expect(through19.step).toEqual({ kind: "question", sequence: 20 });
    expect(showsAdvancedMidpoint(through19)).toBe(false);
  });

  it("moves from Q36 through the uncounted transition to canonical State Q37", () => {
    const personalityComplete = answerAdvancedPersonality();
    expect(personalityComplete.step).toEqual({ kind: "state-transition" });
    const stateStart = continueToStateQuestions(personalityComplete);
    expect(stateStart.step).toEqual({ kind: "question", sequence: 37 });
    expect(stateQuestionForSequence(stateStart, 37)?.kind).toBe("stage");
    expect(stateQuestionForSequence(stateStart, 37)).toBe(
      stateQuestionForSequence(createAssessmentSession(), 25),
    );
  });

  it("keeps primary and secondary State focus on Q38/Q39 and supports null", () => {
    let session = continueToStateQuestions(answerAdvancedPersonality());
    session = answerStateQuestion(session, 37, "in-abroad");
    session = answerStateQuestion(session, 38, "social-belonging");
    expect(session.step).toEqual({ kind: "question", sequence: 39 });
    expect(
      answerStateQuestion(session, 39, "social-belonging"),
    ).toBe(session);
    session = answerStateQuestion(session, 39, null);
    expect(session.stateAnswers.secondaryFocus).toBeNull();
    expect(session.step).toEqual({ kind: "question", sequence: 40 });
  });

  it("serializes exactly the same 36 answers as the direct domain scorer", () => {
    const personalityComplete = answerAdvancedPersonality();
    const answers = personalityAnswerList(personalityComplete);
    const direct = scoreAssessment(ADVANCED_36_QUESTION_BANK, {
      mode: "deep",
      answers,
    });
    const completed = completeAdvanced(personalityComplete);

    expect(answers).toHaveLength(36);
    expect(completed.step).toEqual({ kind: "complete" });
    expect(completed.completion?.personality).toEqual(direct);
    expect(isPersonalityTypeCode(direct.typeCode)).toBe(true);
    expect(direct.scoredQuestionCount).toBe(36);
    expect(completed.completion?.studyAbroadState.secondaryFocus).toBeNull();
  });

  it("places the uncounted portrait presentation after Advanced Q40", () => {
    let session = continueToStateQuestions(answerAdvancedPersonality());
    session = answerStateQuestion(session, 37, "in-abroad");
    session = answerStateQuestion(session, 38, "academics-coursework");
    session = answerStateQuestion(session, 39, null);
    session = answerStateQuestion(session, 40, "active");
    expect(session.step).toEqual({ kind: "avatar-presentation" });
    expect(session.completion).toBeUndefined();
    expect(session.avatarPresentation).toBeUndefined();
  });

  it("preserves language and completed evidence through the shared Result Gate", () => {
    const complete = completeAdvanced(answerAdvancedPersonality());
    const english = setAssessmentLocale(complete, "en");
    expect(english.locale).toBe("en");
    expect(english.step).toEqual({ kind: "complete" });
    expect(english.completion).toEqual(complete.completion);
  });
});
