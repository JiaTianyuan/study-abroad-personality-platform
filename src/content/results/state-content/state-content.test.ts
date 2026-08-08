import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { scoreAssessment, type AssessmentResponse } from "../../../domain/scoring";
import {
  STUDY_ABROAD_ACTIVITY_PHASES,
  STUDY_ABROAD_FOCUSES,
  STUDY_ABROAD_STAGES,
} from "../../../domain/study-abroad-state";
import { STYLE_IDS_BY_DIMENSION } from "../../../domain/type-system";
import { QUICK_24_QUESTION_BANK } from "../../assessment/quick-24";
import { QUICK_24_AB_QUESTION_BANK } from "../../assessment/quick-24-ab";
import { QUICK_V2_ASSESSMENT } from "../../assessment/quick-v2";
import {
  getPublicStateTeaser,
  PUBLIC_STATE_CONTENT_HEADER,
  PUBLIC_STATE_TEASERS,
  STATE_CONTENT_CONTRACT_VERSION,
  STATE_CONTENT_VERSION,
} from ".";
import {
  getLockedStateReveal,
  getStatePhaseTitle,
  LOCKED_STATE_REVEALS,
  STATE_FOCUS_IDENTITIES,
  STATE_FOCUS_PERSONALITY_MAPPINGS,
  STATE_PHASE_TITLES,
  validateStateContent,
} from "./restricted-index";

describe("Study Abroad State result content", () => {
  it("uses separate taxonomy, contract, and candidate content versions", () => {
    expect(STATE_CONTENT_CONTRACT_VERSION).toBe("study-abroad-state-content-contract-v1");
    expect(STATE_CONTENT_VERSION).toBe("state-content-v1-candidate.1");
    expect(PUBLIC_STATE_CONTENT_HEADER).toEqual({
      contractVersion: STATE_CONTENT_CONTRACT_VERSION,
      contentVersion: STATE_CONTENT_VERSION,
      stateTaxonomyVersion: "study-abroad-state-v1",
    });
  });

  it("contains one bilingual teaser and reveal for all 18 Stage × Focus pairs", () => {
    expect(STUDY_ABROAD_STAGES).toHaveLength(3);
    expect(STUDY_ABROAD_FOCUSES).toHaveLength(6);
    expect(PUBLIC_STATE_TEASERS).toHaveLength(18);
    expect(LOCKED_STATE_REVEALS).toHaveLength(18);
    for (const stage of STUDY_ABROAD_STAGES) {
      for (const focus of STUDY_ABROAD_FOCUSES) {
        const teaser = getPublicStateTeaser(stage, focus);
        const reveal = getLockedStateReveal(stage, focus);
        expect(teaser.teaserHook.en.length).toBeGreaterThan(0);
        expect(teaser.teaserHook.zhCN.length).toBeGreaterThan(0);
        expect(reveal.lockedReveal.en.length).toBeGreaterThan(0);
        expect(reveal.lockedReveal.zhCN.length).toBeGreaterThan(0);
      }
    }
  });

  it("contains one bilingual title for all 72 Stage × Focus × Phase combinations", () => {
    expect(STUDY_ABROAD_ACTIVITY_PHASES).toHaveLength(4);
    expect(STATE_PHASE_TITLES).toHaveLength(72);
    for (const stage of STUDY_ABROAD_STAGES) {
      for (const focus of STUDY_ABROAD_FOCUSES) {
        for (const activityPhase of STUDY_ABROAD_ACTIVITY_PHASES) {
          const record = getStatePhaseTitle(stage, focus, activityPhase);
          expect(record.title.en.length).toBeGreaterThan(0);
          expect(record.title.zhCN.length).toBeGreaterThan(0);
        }
      }
    }
  });

  it("validates complete matrices with no duplicates or omissions", () => {
    expect(validateStateContent()).toEqual({ valid: true, issues: [] });
  });

  it("fails invalid lookup keys explicitly without fallback", () => {
    expect(() => getPublicStateTeaser("during", "language-communication")).toThrow();
    expect(() => getLockedStateReveal("pre-abroad", "visa")).toThrow();
    expect(() => getStatePhaseTitle("in-abroad", "social-belonging", "done")).toThrow();
  });

  it("defines six restricted focus identities and valid personality mappings", () => {
    expect(STATE_FOCUS_IDENTITIES).toHaveLength(6);
    expect(STATE_FOCUS_PERSONALITY_MAPPINGS).toHaveLength(6);
    expect(STATE_FOCUS_IDENTITIES.map(({ focus }) => focus)).toEqual(STUDY_ABROAD_FOCUSES);
    expect(STATE_FOCUS_PERSONALITY_MAPPINGS.map(({ focus }) => focus)).toEqual(
      STUDY_ABROAD_FOCUSES,
    );
    for (const mapping of STATE_FOCUS_PERSONALITY_MAPPINGS) {
      expect(mapping.styleIds).toEqual(STYLE_IDS_BY_DIMENSION[mapping.dimensionId]);
    }
  });

  it("keeps the public data and barrels free of restricted copy", () => {
    expect(JSON.stringify(PUBLIC_STATE_TEASERS)).not.toContain("lockedReveal");
    expect(JSON.stringify(PUBLIC_STATE_TEASERS)).not.toContain("activityPhase");
    const directory = dirname(fileURLToPath(import.meta.url));
    for (const path of [join(directory, "index.ts"), join(directory, "../index.ts")]) {
      const source = readFileSync(path, "utf8");
      expect(source).not.toContain("restricted-index");
      expect(source).not.toContain("LOCKED_STATE_REVEALS");
      expect(source).not.toContain("STATE_PHASE_TITLES");
    }
  });

  it("contains no private, assessment, payment, or advice fields", () => {
    const content = JSON.stringify([
      PUBLIC_STATE_TEASERS,
      LOCKED_STATE_REVEALS,
      STATE_PHASE_TITLES,
      STATE_FOCUS_IDENTITIES,
      STATE_FOCUS_PERSONALITY_MAPPINGS,
    ]);
    for (const field of [
      "userId", "sessionId", "email", "school", "employer", "destination",
      "location", "visa", "graduationDate", "paymentStatus", "entitlementStatus",
      "rawAnswers", "analyticsId", "recommendation", "advice", "prediction",
      "score", "confidence", "compatibility", "successProbability",
    ]) {
      expect(content).not.toContain(`\"${field}\"`);
    }
  });

  it("does not affect scoring or change Quick V2 composition", () => {
    const response: AssessmentResponse = {
      mode: "quick",
      answers: QUICK_24_QUESTION_BANK.questions.map(({ id }, index) => ({
        questionId: id,
        value: index % 2 === 0 ? "yes" : "no",
      })),
    };
    const before = scoreAssessment(QUICK_24_QUESTION_BANK, response);
    getPublicStateTeaser("pre-abroad", "career-next-chapter");
    getLockedStateReveal("post-abroad", "language-communication");
    getStatePhaseTitle("in-abroad", "academics-coursework", "active");
    expect(scoreAssessment(QUICK_24_QUESTION_BANK, response)).toEqual(before);
    expect(QUICK_V2_ASSESSMENT.version).toBe("quick-81-v2-candidate.2");
    expect(QUICK_V2_ASSESSMENT.screens).toHaveLength(28);
    expect(QUICK_V2_ASSESSMENT.personalityQuestionBank).toBe(QUICK_24_AB_QUESTION_BANK);
  });

  it("does not introduce a type-system dependency on State content", () => {
    const directory = dirname(fileURLToPath(import.meta.url));
    const typeSystemDirectory = join(directory, "../../../domain/type-system");
    for (const file of ["types.ts", "definitions.ts", "code.ts", "index.ts"]) {
      expect(readFileSync(join(typeSystemDirectory, file), "utf8")).not.toContain(
        "state-content",
      );
    }
  });
});
