import { describe, expect, it } from "vitest";

import { ADVANCED_36_QUESTION_BANK, QUICK_V2_ASSESSMENT } from "../assessment";
import { deriveFavoriteEightSignals } from "./favorite-eight-signals";
import {
  buildFavoriteEightSignalObservations,
  REVIEWED_ADVANCED_QUESTION_STYLE_OUTCOMES,
  REVIEWED_QUICK_QUESTION_STYLE_OUTCOMES,
} from "./question-signal-adapter";

describe("canonical Favorite Eight question evidence adapter", () => {
  it.each([
    ["Quick", QUICK_V2_ASSESSMENT.personalityQuestionBank, REVIEWED_QUICK_QUESTION_STYLE_OUTCOMES],
    ["Advanced", ADVANCED_36_QUESTION_BANK, REVIEWED_ADVANCED_QUESTION_STYLE_OUTCOMES],
  ] as const)("locks every canonical %s question id and Yes/No style outcome", (_label, bank, reviewed) => {
    expect(reviewed).toHaveLength(bank.questions.length);
    expect(reviewed).toEqual(
      bank.questions.map(({ id: questionId, yesStyleId, noStyleId }) => ({
        questionId,
        yesStyleId,
        noStyleId,
      })),
    );
  });

  it.each([
    ["Quick", QUICK_V2_ASSESSMENT.personalityQuestionBank],
    ["Advanced", ADVANCED_36_QUESTION_BANK],
  ] as const)("builds transient bounded observations from canonical %s metadata", (_label, bank) => {
    const answers = bank.questions.map(({ id }, index) => ({
      questionId: id,
      value: index % 2 === 0 ? "yes" as const : "no" as const,
    }));
    const observations = buildFavoriteEightSignalObservations(bank, answers);
    expect(observations.length).toBeGreaterThan(bank.questions.length);
    expect(observations.every(({ delta }) => delta >= -1 && delta <= 1)).toBe(true);
    expect(new Set(observations.map(({ sourceId }) => sourceId))).toEqual(
      new Set(bank.questions.map(({ id }) => id)),
    );
  });

  it("lets different canonical answers change derived signals", () => {
    const bank = QUICK_V2_ASSESSMENT.personalityQuestionBank;
    const answer = (value: "yes" | "no") =>
      bank.questions.map(({ id }) => ({ questionId: id, value }));
    const yes = deriveFavoriteEightSignals(buildFavoriteEightSignalObservations(bank, answer("yes")));
    const no = deriveFavoriteEightSignals(buildFavoriteEightSignalObservations(bank, answer("no")));
    expect(yes).not.toEqual(no);
  });
});
