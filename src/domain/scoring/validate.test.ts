import { describe, expect, it } from "vitest";
import type { QuestionBank } from "./types";
import {
  cloneFixture,
  createDeepQuestionBankFixture,
  createQuickQuestionBankFixture,
} from "./test-fixtures";
import { validateQuestionBank } from "./validate";

function invalidBank(value: unknown): QuestionBank {
  return value as QuestionBank;
}

function issueCodes(questionBank: QuestionBank): string[] {
  return validateQuestionBank(questionBank).issues.map((issue) => issue.code);
}

describe("validateQuestionBank", () => {
  it("accepts a valid Quick fixture", () => {
    expect(validateQuestionBank(createQuickQuestionBankFixture())).toEqual({
      valid: true,
      issues: [],
    });
  });

  it("accepts a valid Deep fixture", () => {
    expect(validateQuestionBank(createDeepQuestionBankFixture())).toEqual({
      valid: true,
      issues: [],
    });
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

  it("rejects duplicate option IDs within one question", () => {
    const bank = cloneFixture(createQuickQuestionBankFixture());
    bank.questions[0].options[1].id = bank.questions[0].options[0].id;
    expect(issueCodes(invalidBank(bank))).toContain("duplicate-option-id");
  });

  it.each([3, 5])("rejects a question with %s options", (optionCount) => {
    const bank = cloneFixture(createQuickQuestionBankFixture());
    const options = bank.questions[0].options;
    bank.questions[0].options =
      optionCount === 3
        ? options.slice(0, 3)
        : [...options, { ...options[0], id: "option:fixture:extra" }];
    expect(issueCodes(invalidBank(bank))).toContain("invalid-option-count");
  });

  it("rejects cross-dimension primary scoring", () => {
    const bank = cloneFixture(createQuickQuestionBankFixture());
    bank.questions[0].options[0].primaryStyleId = "W";
    expect(issueCodes(invalidBank(bank))).toContain("cross-dimension-style");
  });

  it("rejects an unknown Style ID", () => {
    const bank = cloneFixture(createQuickQuestionBankFixture());
    Object.assign(bank.questions[0].options[0], { primaryStyleId: "Q" });
    expect(issueCodes(invalidBank(bank))).toContain("invalid-style");
  });

  it("rejects a secondary style on a Quick option", () => {
    const bank = cloneFixture(createQuickQuestionBankFixture());
    Object.assign(bank.questions[0].options[0], { secondaryStyleId: "B" });
    expect(issueCodes(invalidBank(bank))).toContain("quick-secondary-style");
  });

  it("rejects matching Deep primary and secondary styles", () => {
    const bank = cloneFixture(createDeepQuestionBankFixture());
    bank.questions[0].options[0].secondaryStyleId =
      bank.questions[0].options[0].primaryStyleId;
    expect(issueCodes(invalidBank(bank))).toContain(
      "same-primary-secondary-style",
    );
  });

  it("rejects a cross-dimension Deep secondary style", () => {
    const bank = cloneFixture(createDeepQuestionBankFixture());
    bank.questions[0].options[0].secondaryStyleId = "W";
    expect(issueCodes(invalidBank(bank))).toContain("cross-dimension-style");
  });

  it("rejects insufficient high-discrimination questions", () => {
    const bank = cloneFixture(createDeepQuestionBankFixture());
    for (const question of bank.questions) {
      if (question.dimensionId === "exploration") {
        question.isHighDiscrimination = false;
      }
    }
    expect(issueCodes(invalidBank(bank))).toContain(
      "insufficient-high-discrimination",
    );
  });

  it("rejects duplicate tie-break order within a dimension", () => {
    const bank = cloneFixture(createQuickQuestionBankFixture());
    bank.questions[1].tieBreakOrder = bank.questions[0].tieBreakOrder;
    expect(issueCodes(invalidBank(bank))).toContain(
      "duplicate-tie-break-order",
    );
  });

  it("rejects tie-break order on a non-tie-break question", () => {
    const bank = cloneFixture(createQuickQuestionBankFixture());
    bank.questions[2].tieBreakOrder = 3;
    expect(issueCodes(invalidBank(bank))).toContain(
      "unexpected-tie-break-order",
    );
  });

  it("rejects non-positive and non-integer tie-break order", () => {
    const bank = cloneFixture(createQuickQuestionBankFixture());
    bank.questions[0].tieBreakOrder = 0;
    bank.questions[1].tieBreakOrder = 1.5;
    expect(
      issueCodes(invalidBank(bank)).filter(
        (code) => code === "invalid-tie-break-order",
      ),
    ).toHaveLength(2);
  });

  it("returns all discovered validation issues without mutating input", () => {
    const bank = cloneFixture(createQuickQuestionBankFixture());
    bank.questions.pop();
    bank.questions[0].options.pop();
    bank.questions[0].options[0].primaryStyleId = "W";
    const before = JSON.stringify(bank);
    const result = validateQuestionBank(invalidBank(bank));

    expect(result.valid).toBe(false);
    expect(result.issues.length).toBeGreaterThanOrEqual(3);
    expect(JSON.stringify(bank)).toBe(before);
  });
});
