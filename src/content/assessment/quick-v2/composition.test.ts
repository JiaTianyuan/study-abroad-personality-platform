import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, expectTypeOf, it } from "vitest";
import { scoreAssessment, type AssessmentResponse } from "../../../domain/scoring";
import {
  createStudyAbroadStateSnapshot,
  STUDY_ABROAD_ACTIVITY_PHASES,
  STUDY_ABROAD_FOCUSES,
  STUDY_ABROAD_STAGES,
} from "../../../domain/study-abroad-state";
import type { PersonalityTypeCode } from "../../../domain/type-system";
import type { AssessmentResultCompositionInput } from "../../results";
import { QUICK_24_QUESTION_BANK } from "../quick-24";
import { STUDY_ABROAD_STATE_QUESTIONS } from "../study-abroad-state";
import { QUICK_V2_ASSESSMENT, QUICK_V2_ASSESSMENT_VERSION } from ".";

function personalityResponse(pattern: (index: number) => "yes" | "no"): AssessmentResponse {
  return {
    mode: "quick",
    answers: QUICK_24_QUESTION_BANK.questions.map(({ id }, index) => ({
      questionId: id,
      value: pattern(index),
    })),
  };
}

describe("Quick V2 assessment composition", () => {
  it("wraps the frozen Quick RC bank and four ordered non-scoring state questions", () => {
    expect(QUICK_V2_ASSESSMENT_VERSION).toBe("quick-81-v2-candidate.1");
    expect(QUICK_V2_ASSESSMENT.personalityQuestionBank).toBe(QUICK_24_QUESTION_BANK);
    expect(QUICK_V2_ASSESSMENT.screens).toHaveLength(28);
    expect(QUICK_V2_ASSESSMENT.screens.map(({ sequence }) => sequence)).toEqual(
      Array.from({ length: 28 }, (_, index) => index + 1),
    );

    const personalityScreens = QUICK_V2_ASSESSMENT.screens.slice(0, 24);
    const stateScreens = QUICK_V2_ASSESSMENT.screens.slice(24);
    personalityScreens.forEach((screen, index) => {
      expect(screen.kind).toBe("personality");
      if (screen.kind === "personality") {
        expect(screen.question).toBe(QUICK_24_QUESTION_BANK.questions[index]);
      }
    });
    expect(stateScreens.map(({ kind }) => kind)).toEqual(Array(4).fill("state"));
    expect(stateScreens.map(({ sequence }) => sequence)).toEqual([25, 26, 27, 28]);
  });

  it("defines exactly four bilingual, fixed single-select state questions", () => {
    expect(STUDY_ABROAD_STATE_QUESTIONS).toHaveLength(4);
    for (const question of STUDY_ABROAD_STATE_QUESTIONS) {
      expect(question.prompt.en.length).toBeGreaterThan(0);
      expect(question.prompt.zhCN.length).toBeGreaterThan(0);
      expect(question.selection).toBe("single");
      expect(question.scoring).toBe("none");
      for (const option of question.options) {
        expect(option.label.en.length).toBeGreaterThan(0);
        expect(option.label.zhCN.length).toBeGreaterThan(0);
      }
    }
    expect(STUDY_ABROAD_STATE_QUESTIONS.map(({ kind, required }) => [kind, required])).toEqual([
      ["stage", true],
      ["primary-focus", true],
      ["secondary-focus", false],
      ["activity-phase", true],
    ]);
    expect(STUDY_ABROAD_STATE_QUESTIONS[0].options.map(({ value }) => value)).toEqual(
      STUDY_ABROAD_STAGES,
    );
    expect(STUDY_ABROAD_STATE_QUESTIONS[1].options.map(({ value }) => value)).toEqual(
      STUDY_ABROAD_FOCUSES,
    );
    expect(STUDY_ABROAD_STATE_QUESTIONS[2].options.map(({ value }) => value)).toEqual([
      ...STUDY_ABROAD_FOCUSES,
      null,
    ]);
    expect(STUDY_ABROAD_STATE_QUESTIONS[3].options.map(({ value }) => value)).toEqual(
      STUDY_ABROAD_ACTIVITY_PHASES,
    );
  });

  it("keeps all state variation outside deterministic personality scoring", () => {
    const patterns = [
      () => "yes" as const,
      () => "no" as const,
      (index: number) => (index % 2 === 0 ? "yes" as const : "no" as const),
      (index: number) => (index % 3 === 0 ? "no" as const : "yes" as const),
    ];
    const states = [
      createStudyAbroadStateSnapshot({
        stage: "pre-abroad",
        primaryFocus: "applications-decisions",
        secondaryFocus: null,
        activityPhase: "preparing",
      }),
      createStudyAbroadStateSnapshot({
        stage: "in-abroad",
        primaryFocus: "academics-coursework",
        secondaryFocus: "social-belonging",
        activityPhase: "active",
      }),
      createStudyAbroadStateSnapshot({
        stage: "post-abroad",
        primaryFocus: "career-next-chapter",
        secondaryFocus: "language-communication",
        activityPhase: "transitioning",
      }),
    ];

    for (const pattern of patterns) {
      const personalityResult = scoreAssessment(
        QUICK_V2_ASSESSMENT.personalityQuestionBank,
        personalityResponse(pattern),
      );
      const composed = states.map((studyAbroadState) => ({
        personalityResult,
        studyAbroadState,
      }) satisfies AssessmentResultCompositionInput);
      expect(composed.map(({ personalityResult: result }) => result)).toEqual(
        Array(states.length).fill(personalityResult),
      );
      expect(composed.map(({ personalityResult: result }) => result.typeCode)).toEqual(
        Array(states.length).fill(personalityResult.typeCode),
      );
      expect(composed.map(({ personalityResult: result }) => result.dimensions)).toEqual(
        Array(states.length).fill(personalityResult.dimensions),
      );
    }
  });

  it("keeps state out of PersonalityTypeCode and platform-specific dependencies", () => {
    expectTypeOf<PersonalityTypeCode>().toEqualTypeOf<
      `${"N" | "B" | "D"}${"W" | "X" | "Z"}${"G" | "K" | "L"}${"C" | "R" | "U"}`
    >();
    const directory = dirname(fileURLToPath(import.meta.url));
    const sourceFiles = [
      join(directory, "composition.ts"),
      join(directory, "../study-abroad-state/questions.ts"),
      join(directory, "../../../domain/study-abroad-state/types.ts"),
      join(directory, "../../../domain/study-abroad-state/validation.ts"),
    ];
    for (const file of sourceFiles) {
      const source = readFileSync(file, "utf8");
      expect(source).not.toMatch(/from ["'](?:react|next|wx-server-sdk|@?prisma|firebase)/);
      expect(source).not.toMatch(/\b(?:window|document|localStorage|wx\.)\b/);
    }
  });

  it("preserves the frozen Quick RC public prompt SHA-256 baseline", () => {
    const payload = QUICK_V2_ASSESSMENT.screens.slice(0, 24).map((screen) => {
      if (screen.kind !== "personality") throw new Error("Expected personality screen.");
      return [
        screen.question.id,
        screen.question.sequence,
        screen.question.prompt.en.normalize("NFC"),
        screen.question.prompt.zhCN.normalize("NFC"),
      ];
    });
    expect(createHash("sha256").update(JSON.stringify(payload)).digest("hex")).toBe(
      "53fdb79b1df1cbe1ee5b9a32d4781f7e0a7a45b3e8753219255269619fb9af57",
    );
  });
});
