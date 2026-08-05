import type { QuestionBankValidationIssue } from "./types";

export type ScoringErrorCode =
  | "invalid-question-bank"
  | "missing-answer"
  | "unknown-question"
  | "invalid-answer-value"
  | "mode-mismatch"
  | "duplicate-answer";

export class ScoringError extends Error {
  readonly code: ScoringErrorCode;
  readonly questionId?: string;
  readonly answerValue?: string;
  readonly validationIssues?: readonly QuestionBankValidationIssue[];

  constructor(
    code: ScoringErrorCode,
    message: string,
    details: Readonly<{
      questionId?: string;
      answerValue?: string;
      validationIssues?: readonly QuestionBankValidationIssue[];
    }> = {},
  ) {
    super(message);
    this.name = "ScoringError";
    this.code = code;
    this.questionId = details.questionId;
    this.answerValue = details.answerValue;
    this.validationIssues = details.validationIssues;
  }
}
