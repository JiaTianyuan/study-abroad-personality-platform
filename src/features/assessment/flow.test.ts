import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

import { QUICK_V2_ASSESSMENT } from "../../content/assessment";
import {
  answerBehavioralQuestion,
  answerStateQuestion,
  assessmentHref,
  canCompleteAssessment,
  completeAssessment,
  continueToResultGate,
  continueToStateQuestions,
  createAssessmentSession,
  goBack,
  localeFromParam,
  modeFromParam,
  setAssessmentLocale,
  selectAvatarPresentation,
  type AssessmentSession,
} from "./flow";

function answerAllPersonality(
  initial = createAssessmentSession(),
  choice: "a" | "b" = "a",
): AssessmentSession {
  return QUICK_V2_ASSESSMENT.personalityQuestionBank.questions.reduce(
    (session, question) =>
      answerBehavioralQuestion(session, question, choice),
    initial,
  );
}

function addRequiredState(initial: AssessmentSession): AssessmentSession {
  let session = continueToStateQuestions(initial);
  session = answerStateQuestion(session, 25, "in-abroad");
  session = answerStateQuestion(session, 26, "academics-coursework");
  session = answerStateQuestion(session, 27, null);
  session = answerStateQuestion(session, 28, "active");
  session = selectAvatarPresentation(session, "masculine");
  return continueToResultGate(session);
}

describe("Assessment Flow V1", () => {
  it("builds the landing route with the selected language", () => {
    expect(assessmentHref("zhCN", "quick")).toBe(
      "/assessment?mode=quick&lang=zh-CN",
    );
    expect(assessmentHref("en", "quick")).toBe(
      "/assessment?mode=quick&lang=en",
    );
    expect(localeFromParam("en")).toBe("en");
    expect(localeFromParam(undefined)).toBe("zhCN");
    expect(modeFromParam("advanced")).toBe("advanced");
    expect(modeFromParam("quick")).toBe("quick");
    expect(modeFromParam("unknown")).toBe("quick");
    expect(assessmentHref("zhCN", "advanced")).toBe(
      "/assessment?mode=advanced&lang=zh-CN",
    );
  });

  it("starts at Q1, records one binary answer per question, and progresses", () => {
    const initial = createAssessmentSession();
    const first = QUICK_V2_ASSESSMENT.personalityQuestionBank.questions[0];
    const next = answerBehavioralQuestion(initial, first, "a");

    expect(initial.step).toEqual({ kind: "question", sequence: 1 });
    expect(next.personalityAnswers).toEqual({ [first.id]: "yes" });
    expect(next.step).toEqual({ kind: "question", sequence: 2 });
  });

  it("preserves a previous answer and replaces it without duplicate evidence", () => {
    const first = QUICK_V2_ASSESSMENT.personalityQuestionBank.questions[0];
    let session = answerBehavioralQuestion(createAssessmentSession(), first, "a");
    session = goBack(session);
    expect(session.personalityAnswers[first.id]).toBe("yes");

    session = answerBehavioralQuestion(session, first, "b");
    expect(session.personalityAnswers[first.id]).toBe("no");
    expect(Object.keys(session.personalityAnswers)).toHaveLength(1);
  });

  it("shows the State transition only after Q24", () => {
    const through23 = QUICK_V2_ASSESSMENT.personalityQuestionBank.questions
      .slice(0, 23)
      .reduce(
        (session, question) =>
          answerBehavioralQuestion(session, question, "a"),
        createAssessmentSession(),
      );
    expect(through23.step).toEqual({ kind: "question", sequence: 24 });

    const through24 = answerAllPersonality();
    expect(through24.step).toEqual({ kind: "state-transition" });
    expect(continueToStateQuestions(through24).step).toEqual({
      kind: "question",
      sequence: 25,
    });
  });

  it("keeps State changes outside the personality result", () => {
    const personalityOnly = answerAllPersonality();
    const firstCompletion = addRequiredState(personalityOnly).completion!;

    let alternative = continueToStateQuestions(personalityOnly);
    alternative = answerStateQuestion(alternative, 25, "post-abroad");
    alternative = answerStateQuestion(alternative, 26, "career-next-chapter");
    alternative = answerStateQuestion(
      alternative,
      27,
      "language-communication",
    );
    alternative = answerStateQuestion(alternative, 28, "transitioning");
    alternative = selectAvatarPresentation(alternative, "feminine");
    alternative = continueToResultGate(alternative);

    expect(alternative.completion?.personality).toEqual(firstCompletion.personality);
    expect(alternative.completion?.studyAbroadState).not.toEqual(
      firstCompletion.studyAbroadState,
    );
  });

  it("supports no secondary focus and rejects a duplicate of primary focus", () => {
    const personalityOnly = answerAllPersonality();
    let session = continueToStateQuestions(personalityOnly);
    session = answerStateQuestion(session, 25, "in-abroad");
    session = answerStateQuestion(session, 26, "social-belonging");
    expect(session.step).toEqual({ kind: "question", sequence: 27 });

    const duplicate = answerStateQuestion(session, 27, "social-belonging");
    expect(duplicate).toBe(session);

    const none = answerStateQuestion(session, 27, null);
    expect(none.stateAnswers.secondaryFocus).toBeNull();
    expect(none.step).toEqual({ kind: "question", sequence: 28 });
  });

  it("guards completion until all personality and required State data exist", () => {
    const incomplete = createAssessmentSession();
    expect(canCompleteAssessment(incomplete)).toBe(false);
    expect(completeAssessment(incomplete)).toBeUndefined();

    const personalityOnly = answerAllPersonality();
    expect(canCompleteAssessment(personalityOnly)).toBe(false);

    const complete = addRequiredState(personalityOnly);
    expect(complete.step).toEqual({ kind: "complete" });
    expect(complete.completion?.personality.scoredQuestionCount).toBe(24);
    expect(complete.completion?.studyAbroadState.stateTaxonomyVersion).toBe(
      "study-abroad-state-v1",
    );
  });

  it("requires an uncounted volatile portrait choice before Result Gate", () => {
    let session = continueToStateQuestions(answerAllPersonality());
    session = answerStateQuestion(session, 25, "in-abroad");
    session = answerStateQuestion(session, 26, "academics-coursework");
    session = answerStateQuestion(session, 27, null);
    session = answerStateQuestion(session, 28, "active");

    expect(session.step).toEqual({ kind: "avatar-presentation" });
    expect(session.avatarPresentation).toBeUndefined();
    expect(session.completion).toBeUndefined();
    expect(continueToResultGate(session)).toBe(session);

    const selected = selectAvatarPresentation(session, "feminine");
    const completed = continueToResultGate(selected);
    expect(selected.avatarPresentation).toBe("feminine");
    expect(completed.step).toEqual({ kind: "complete" });
    expect(completed.completion?.personality).toEqual(completeAssessment(selected)?.personality);
  });

  it("keeps protected identity and premium modules out of the completion UI", () => {
    const directory = dirname(fileURLToPath(import.meta.url));
    const source = readFileSync(
      join(directory, "../../app/assessment/assessment-experience.tsx"),
      "utf8",
    );

    expect(source).not.toMatch(/restricted|premium|result-content/);
    expect(source).not.toMatch(/completion[.]personality|typeCode|personality name/i);
    expect(source).not.toContain("<Image");
  });

  it("defaults to Chinese and switches locale without erasing progress", () => {
    const first = QUICK_V2_ASSESSMENT.personalityQuestionBank.questions[0];
    let session = createAssessmentSession();
    session = answerBehavioralQuestion(session, first, "a");
    const english = setAssessmentLocale(session, "en");

    expect(session.locale).toBe("zhCN");
    expect(english.locale).toBe("en");
    expect(english.step).toEqual(session.step);
    expect(english.personalityAnswers).toEqual(session.personalityAnswers);
    expect(english.stateAnswers).toEqual(session.stateAnswers);
  });

  it("switches result-gate language without changing either completed result", () => {
    const completed = addRequiredState(answerAllPersonality());
    const english = setAssessmentLocale(completed, "en");

    expect(completed.step).toEqual({ kind: "complete" });
    expect(english.step).toEqual(completed.step);
    expect(english.completion?.personality).toEqual(
      completed.completion?.personality,
    );
    expect(english.completion?.studyAbroadState).toEqual(
      completed.completion?.studyAbroadState,
    );
  });
});
