import { describe, expect, expectTypeOf, it } from "vitest";
import {
  createStudyAbroadStateSnapshot,
  STUDY_ABROAD_ACTIVITY_PHASES,
  STUDY_ABROAD_FOCUSES,
  STUDY_ABROAD_STAGES,
  STUDY_ABROAD_STATE_TAXONOMY_VERSION,
  validateStudyAbroadState,
  type StudyAbroadStateSnapshot,
} from ".";

const validState: StudyAbroadStateSnapshot = {
  stateTaxonomyVersion: STUDY_ABROAD_STATE_TAXONOMY_VERSION,
  stage: "pre-abroad",
  primaryFocus: "applications-decisions",
  secondaryFocus: null,
  activityPhase: "preparing",
};

describe("Study Abroad State contract", () => {
  it("uses the fixed version and exact approved taxonomies", () => {
    expect(STUDY_ABROAD_STATE_TAXONOMY_VERSION).toBe("study-abroad-state-v1");
    expect(STUDY_ABROAD_STAGES).toEqual(["pre-abroad", "in-abroad", "post-abroad"]);
    expect(STUDY_ABROAD_FOCUSES).toEqual([
      "language-communication",
      "applications-decisions",
      "moving-logistics",
      "academics-coursework",
      "social-belonging",
      "career-next-chapter",
    ]);
    expect(STUDY_ABROAD_ACTIVITY_PHASES).toEqual([
      "preparing",
      "active",
      "waiting",
      "transitioning",
    ]);
  });

  it("accepts a valid snapshot and nullable secondary focus", () => {
    expect(validateStudyAbroadState(validState)).toEqual({ valid: true, issues: [] });
    expect(createStudyAbroadStateSnapshot({
      stage: "post-abroad",
      primaryFocus: "career-next-chapter",
      secondaryFocus: null,
      activityPhase: "transitioning",
    })).toEqual({
      stateTaxonomyVersion: "study-abroad-state-v1",
      stage: "post-abroad",
      primaryFocus: "career-next-chapter",
      secondaryFocus: null,
      activityPhase: "transitioning",
    });
  });

  it("explicitly rejects invalid values, versions, and duplicate focuses", () => {
    const result = validateStudyAbroadState({
      ...validState,
      stateTaxonomyVersion: "wrong",
      stage: "during",
      primaryFocus: "social-belonging",
      secondaryFocus: "social-belonging",
      activityPhase: "done",
    });
    expect(result.valid).toBe(false);
    if (!result.valid) {
      expect(result.issues.map(({ code }) => code)).toEqual([
        "invalid-taxonomy-version",
        "invalid-stage",
        "duplicate-focus",
        "invalid-activity-phase",
      ]);
    }
  });

  it("contains only coarse state fields and no personality or identity data", () => {
    expect(Object.keys(validState).sort()).toEqual([
      "activityPhase",
      "primaryFocus",
      "secondaryFocus",
      "stage",
      "stateTaxonomyVersion",
    ]);
    expectTypeOf<StudyAbroadStateSnapshot>().not.toHaveProperty("personalityCode");
    expectTypeOf<StudyAbroadStateSnapshot>().not.toHaveProperty("school");
    expectTypeOf<StudyAbroadStateSnapshot>().not.toHaveProperty("country");
    expectTypeOf<StudyAbroadStateSnapshot>().not.toHaveProperty("exactLocation");
    expectTypeOf<StudyAbroadStateSnapshot>().not.toHaveProperty("identity");
  });

  it("rejects forbidden private or personality fields at runtime", () => {
    for (const field of ["personalityCode", "school", "country", "exactLocation", "identity"]) {
      const result = validateStudyAbroadState({ ...validState, [field]: "private" });
      expect(result.valid).toBe(false);
    }
  });
});
