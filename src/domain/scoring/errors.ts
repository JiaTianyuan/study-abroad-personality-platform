import type { QuestionBankValidationIssue } from "./types";

export type ScoringErrorCode =
  | "invalid-question-bank"
  | "missing-answer"
  | "unknown-question"
  | "invalid-option"
  | "mode-mismatch"
  | "duplicate-answer";

export class ScoringError extends Error {
  readonly code: ScoringErrorCode;
  readonly questionId?: string;
  readonly optionId?: string;
  readonly validationIssues?: readonly QuestionBankValidationIssue[];

  constructor(
    code: ScoringErrorCode,
    message: string,
    details: Readonly<{
      questionId?: string;
      optionId?: string;
      validationIssues?: readonly QuestionBankValidationIssue[];
    }> = {},
  ) {
    super(message);
    this.name = "ScoringError";
    this.code = code;
    this.questionId = details.questionId;
    this.optionId = details.optionId;
    this.validationIssues = details.validationIssues;
  }
}
