import { describe, expect, it } from "vitest";
import type { BinaryQuestionBank } from "./types";
import {
  cloneFixture,
  createDeepQuestionBankFixture,
  createQuickQuestionBankFixture,
} from "./test-fixtures";
import { validateQuestionBank } from "./validate";

function invalidBank(value: unknown): BinaryQuestionBank {
  return value as BinaryQuestionBank;
}

function issueCodes(questionBank: BinaryQuestionBank): string[] {
  return validateQuestionBank(questionBank).issues.map((issue) => issue.code);
}

describe("validateQuestionBank", () => {
  it("accepts a valid binary Quick fixture", () => {
    expect(validateQuestionBank(createQuickQuestionBankFixture())).toEqual({
      valid: true,
      issues: [],
    });
  });

  it("accepts a valid binary Deep fixture", () => {
    expect(validateQuestionBank(createDeepQuestionBankFixture())).toEqual({
      valid: true,
      issues: [],
    });
  });

  it("rejects an empty question-bank version", () => {
    const bank = cloneFixture(createQuickQuestionBankFixture());
    bank.version = "";
    expect(issueCodes(invalidBank(bank))).toContain("invalid-bank-version");
  });

  it.each([
    ["quick", createQuickQuestionBankFixture],
    ["deep", createDeepQuestionBankFixture],
  ] as const)("rejects an incorrect %s total question count", (_, createBank) => {
    const bank = cloneFixture(createBank());
    bank.questions.pop();
    expect(issueCodes(invalidBank(bank))).toContain("invalid-question-count");
  });

  it("rejects incorrect per-dimension counts", () => {
    const bank = cloneFixture(createQuickQuestionBankFixture());
    bank.questions[0].dimensionId = "taskPlanning";
    expect(issueCodes(invalidBank(bank))).toContain("invalid-dimension-count");
  });

  it("rejects an invalid dimension", () => {
    const bank = cloneFixture(createQuickQuestionBankFixture());
    Object.assign(bank.questions[0], { dimensionId: "unknown" });
    expect(issueCodes(invalidBank(bank))).toContain("invalid-dimension");
  });

  it("rejects a question whose mode differs from its bank", () => {
    const bank = cloneFixture(createQuickQuestionBankFixture());
    Object.assign(bank.questions[0], { mode: "deep" });
    expect(issueCodes(invalidBank(bank))).toContain("mode-mismatch");
  });

  it("rejects duplicate question IDs", () => {
    const bank = cloneFixture(createQuickQuestionBankFixture());
    bank.questions[1].id = bank.questions[0].id;
    expect(issueCodes(invalidBank(bank))).toContain("duplicate-question-id");
  });

  it("rejects a pair that maps Yes and No to the same style", () => {
    const bank = cloneFixture(createQuickQuestionBankFixture());
    bank.questions[0].noStyleId = bank.questions[0].yesStyleId;
    expect(issueCodes(invalidBank(bank))).toContain("same-style-pair");
  });

  it("rejects an unknown style", () => {
    const bank = cloneFixture(createQuickQuestionBankFixture());
    Object.assign(bank.questions[0], { yesStyleId: "Q" });
    expect(issueCodes(invalidBank(bank))).toContain("invalid-style");
  });

  it("rejects cross-dimension Yes or No mappings", () => {
    const bank = cloneFixture(createQuickQuestionBankFixture());
    bank.questions[0].yesStyleId = "W";
    expect(issueCodes(invalidBank(bank))).toContain("cross-dimension-style");
  });

  it("rejects a non-canonical pair tuple", () => {
    const bank = cloneFixture(createQuickQuestionBankFixture());
    bank.questions[0].pair.reverse();
    expect(issueCodes(invalidBank(bank))).toContain("invalid-pair");
  });

  it("rejects a pair key that disagrees with its styles", () => {
    const bank = cloneFixture(createQuickQuestionBankFixture());
    bank.questions[0].pairKey = bank.questions[1].pairKey;
    expect(issueCodes(invalidBank(bank))).toContain("invalid-pair-key");
  });

  it("rejects a pair order that disagrees with approved pair order", () => {
    const bank = cloneFixture(createQuickQuestionBankFixture());
    bank.questions[0].pairOrder = 2;
    expect(issueCodes(invalidBank(bank))).toContain("invalid-pair-order");
  });

  it.each([
    ["quick", createQuickQuestionBankFixture],
    ["deep", createDeepQuestionBankFixture],
  ] as const)("rejects incorrect %s pair occurrence counts", (_, createBank) => {
    const bank = cloneFixture(createBank());
    bank.questions[0].pairKey = bank.questions.at(-1)!.pairKey;
    expect(issueCodes(invalidBank(bank))).toContain("invalid-pair-count");
  });

  it("rejects incorrect per-style exposure", () => {
    const bank = cloneFixture(createQuickQuestionBankFixture());
    bank.questions[0].yesStyleId = "A";
    bank.questions[0].noStyleId = "C";
    expect(issueCodes(invalidBank(bank))).toContain("invalid-style-exposure");
  });

  it("rejects unbalanced Quick Yes/No direction", () => {
    const bank = cloneFixture(createQuickQuestionBankFixture());
    const question = bank.questions.find(
      ({ dimensionId, yesStyleId }) =>
        dimensionId === "exploration" && yesStyleId === "B",
    )!;
    [question.yesStyleId, question.noStyleId] = [
      question.noStyleId,
      question.yesStyleId,
    ];
    expect(issueCodes(invalidBank(bank))).toContain("invalid-direction-balance");
  });

  it("rejects systematic Quick extra-Yes direction across dimensions", () => {
    const bank = cloneFixture(createQuickQuestionBankFixture());
    const exploration = bank.questions.filter(
      ({ dimensionId }) => dimensionId === "exploration",
    );
    const uncertainty = bank.questions.filter(
      ({ dimensionId }) => dimensionId === "uncertaintyResponse",
    );
    for (const question of uncertainty) {
      const source = exploration.find(
        ({ pairOrder }) => pairOrder === question.pairOrder,
      )!;
      const sourceYesIndex = source.pair.indexOf(source.yesStyleId);
      question.yesStyleId = question.pair[sourceYesIndex];
      question.noStyleId = question.pair[sourceYesIndex === 0 ? 1 : 0];
    }
    expect(issueCodes(invalidBank(bank))).toContain("invalid-direction-balance");
  });

  it("rejects an incorrect high-discrimination question count", () => {
    const bank = cloneFixture(createQuickQuestionBankFixture());
    const question = bank.questions.find(
      ({ dimensionId, isHighDiscrimination }) =>
        dimensionId === "exploration" && isHighDiscrimination,
    )!;
    question.isHighDiscrimination = false;
    expect(issueCodes(invalidBank(bank))).toContain(
      "invalid-high-discrimination-count",
    );
  });

  it("rejects unbalanced high-discrimination style exposure", () => {
    const bank = cloneFixture(createQuickQuestionBankFixture());
    const exploration = bank.questions.filter(
      ({ dimensionId }) => dimensionId === "exploration",
    );
    exploration[0].isHighDiscrimination = false;
    exploration[1].isHighDiscrimination = true;
    expect(issueCodes(invalidBank(bank))).toContain(
      "invalid-high-discrimination-exposure",
    );
  });

  it.each([
    ["quick", createQuickQuestionBankFixture],
    ["deep", createDeepQuestionBankFixture],
  ] as const)("requires one designated tie-break question per %s pair", (_, createBank) => {
    const bank = cloneFixture(createBank());
    const designated = bank.questions.find(
      ({ isDesignatedPairTieBreak }) => isDesignatedPairTieBreak,
    )!;
    designated.isDesignatedPairTieBreak = false;
    expect(issueCodes(invalidBank(bank))).toContain(
      "invalid-designated-pair-tie-break-count",
    );
  });

  it("requires two different Deep scenarios per pair", () => {
    const bank = cloneFixture(createDeepQuestionBankFixture());
    bank.questions[1].scenarioKey = bank.questions[0].scenarioKey;
    expect(issueCodes(invalidBank(bank))).toContain("duplicate-pair-scenario");
  });

  it("requires reversed Deep Yes/No direction within each pair", () => {
    const bank = cloneFixture(createDeepQuestionBankFixture());
    bank.questions[1].yesStyleId = bank.questions[0].yesStyleId;
    bank.questions[1].noStyleId = bank.questions[0].noStyleId;
    expect(issueCodes(invalidBank(bank))).toContain(
      "invalid-deep-direction-reversal",
    );
  });

  it("requires exactly one high-discrimination Deep question per pair", () => {
    const bank = cloneFixture(createDeepQuestionBankFixture());
    bank.questions[1].isHighDiscrimination = true;
    expect(issueCodes(invalidBank(bank))).toContain(
      "invalid-high-discrimination-count",
    );
  });

  it("returns all issues without mutating its input", () => {
    const bank = cloneFixture(createQuickQuestionBankFixture());
    bank.version = "";
    bank.questions.pop();
    bank.questions[0].yesStyleId = "W";
    const before = JSON.stringify(bank);
    const result = validateQuestionBank(invalidBank(bank));
    expect(result.valid).toBe(false);
    expect(result.issues.length).toBeGreaterThanOrEqual(3);
    expect(JSON.stringify(bank)).toBe(before);
  });
});
