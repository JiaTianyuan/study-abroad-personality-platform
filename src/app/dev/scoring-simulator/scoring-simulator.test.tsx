import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it, vi } from "vitest";

import { QUICK_V2_ASSESSMENT, STUDY_ABROAD_STATE_QUESTIONS } from "../../../content/assessment";
import { scoreAssessment } from "../../../domain/scoring";
import { isScoringSimulatorEnabled } from "./availability";

vi.mock("server-only", () => ({}));

describe("development-only Quick scoring simulator", () => {
  it("is hard-disabled outside development", () => {
    expect(isScoringSimulatorEnabled({ NODE_ENV: "development" })).toBe(true);
    expect(isScoringSimulatorEnabled({ NODE_ENV: "production" })).toBe(false);
    expect(isScoringSimulatorEnabled({ NODE_ENV: "test" })).toBe(false);
  });

  it("uses exactly the 24 canonical Quick personality questions, separate from State", () => {
    const questionBank = QUICK_V2_ASSESSMENT.personalityQuestionBank;
    expect(questionBank.questions).toHaveLength(24);
    expect(STUDY_ABROAD_STATE_QUESTIONS).toHaveLength(4);
    expect(questionBank.version).toBe("quick-81-v1-rc.3");
    expect(questionBank.questions.every(({ id }) => id.startsWith("question:quick-81-v1:"))).toBe(true);
  });

  it("delegates completed answers to the canonical production scorer", () => {
    const questionBank = QUICK_V2_ASSESSMENT.personalityQuestionBank;
    const result = scoreAssessment(questionBank, {
      mode: "quick",
      answers: questionBank.questions.map(({ id }) => ({ questionId: id, value: "yes" })),
    });
    expect(result.scoredQuestionCount).toBe(24);
    expect(result.scoringRulesVersion).toBe(questionBank.scoringRulesVersion);

    const directory = dirname(fileURLToPath(import.meta.url));
    const client = readFileSync(join(directory, "scoring-simulator.tsx"), "utf8");
    expect(client).toContain("scoreAssessment(questionBank");
    expect(client).toContain("buildFavoriteEightSignalObservations");
    expect(client).toContain("generateFavoriteEightProfile");
    expect(client).not.toMatch(/function score|yesStyleId|noStyleId/);
  });

  it("guards before loading restricted simulator data", () => {
    const directory = dirname(fileURLToPath(import.meta.url));
    const page = readFileSync(join(directory, "page.tsx"), "utf8");
    expect(page).toContain("notFound()");
    expect(page.indexOf("isScoringSimulatorEnabled()")).toBeLessThan(page.indexOf('import("./simulator-data")'));
  });
});
