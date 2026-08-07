import { isPersonalityTypeCode } from "../../domain/type-system";
import type { PersonalityTypeCode } from "../../domain/type-system";
import type { ResultContentLibrary, ResultIdentity } from "./types";

export type ResultContentLookupErrorReason =
  | "invalid-code"
  | "missing-result"
  | "duplicate-result";

export class ResultContentLookupError extends Error {
  readonly reason: ResultContentLookupErrorReason;
  readonly input: string;

  constructor(input: string, reason: ResultContentLookupErrorReason) {
    const message =
      reason === "invalid-code"
        ? `Result code is not valid for the current type system: "${input}".`
        : reason === "missing-result"
          ? `No fixed result content exists for code "${input}".`
          : `More than one fixed result record exists for code "${input}".`;

    super(message);
    this.name = "ResultContentLookupError";
    this.reason = reason;
    this.input = input;
  }
}

export function getResultByCode(
  library: ResultContentLibrary,
  code: string,
): ResultIdentity {
  if (!isPersonalityTypeCode(code)) {
    throw new ResultContentLookupError(code, "invalid-code");
  }

  const matches = library.results.filter(
    (result) => result.code === (code as PersonalityTypeCode),
  );

  if (matches.length === 0) {
    throw new ResultContentLookupError(code, "missing-result");
  }

  if (matches.length > 1) {
    throw new ResultContentLookupError(code, "duplicate-result");
  }

  return matches[0];
}
