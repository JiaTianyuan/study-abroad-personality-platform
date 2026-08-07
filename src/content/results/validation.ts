import {
  generateAllPersonalityTypeCodes,
  isPersonalityTypeCode,
  TYPE_SYSTEM_VERSION,
} from "../../domain/type-system";
import type { LocalizedText } from "../../domain/type-system";
import type { ResultContentLibrary } from "./types";
import { RESULT_CONTENT_CONTRACT_VERSION } from "./versions";

export const RESULT_CONTENT_LIMITS = Object.freeze({
  englishTitleCharacters: 34,
  chineseTitleHanCharacters: 9,
  englishTaglineWords: 20,
  chineseTaglineHanCharacters: 32,
  // A short result block should fit roughly two or three mobile sentences.
  englishShortSummaryWords: 45,
  chineseShortSummaryHanCharacters: 80,
} as const);

export const RESULT_CONTENT_LIBRARY_SIZE = 81 as const;

export type ResultContentValidationIssueCode =
  | "invalid-library"
  | "invalid-contract-version"
  | "invalid-content-version"
  | "invalid-type-system-version"
  | "invalid-result-count"
  | "invalid-result"
  | "invalid-code"
  | "duplicate-code"
  | "missing-code"
  | "missing-localized-text"
  | "text-limit-exceeded"
  | "invalid-avatar-asset-reference"
  | "invalid-disclaimer-content-key";

export type ResultContentValidationIssue = Readonly<{
  code: ResultContentValidationIssueCode;
  message: string;
  resultCode?: string;
  field?: string;
}>;

export type ResultContentValidationResult =
  | Readonly<{ valid: true; issues: readonly [] }>
  | Readonly<{
      valid: false;
      issues: readonly ResultContentValidationIssue[];
    }>;

type UnknownRecord = Readonly<Record<string, unknown>>;

const AVATAR_ASSET_REFERENCE_PATTERN =
  /^result-avatars\/[A-Za-z0-9][A-Za-z0-9_-]*(?:\/[A-Za-z0-9][A-Za-z0-9_-]*)*\.(?:png|webp)$/;
const DISCLAIMER_CONTENT_KEY_PATTERN =
  /^results\.disclaimer\.[a-z0-9]+(?:[.-][a-z0-9]+)*$/;
const HAN_CHARACTER_PATTERN = /\p{Script=Han}/gu;

function isObject(value: unknown): value is UnknownRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function countCharacters(value: string): number {
  return Array.from(value.trim()).length;
}

function countWords(value: string): number {
  const normalized = value.trim();
  return normalized.length === 0 ? 0 : normalized.split(/\s+/u).length;
}

function countHanCharacters(value: string): number {
  return value.match(HAN_CHARACTER_PATTERN)?.length ?? 0;
}

function readLocalizedText(value: unknown): LocalizedText | null {
  if (!isObject(value) || typeof value.en !== "string" || typeof value.zhCN !== "string") {
    return null;
  }

  return { en: value.en, zhCN: value.zhCN };
}

function validateLocalizedText(
  value: unknown,
  field: "title" | "tagline" | "shortSummary",
  resultCode: string,
  issues: ResultContentValidationIssue[],
): void {
  const localized = readLocalizedText(value);

  if (
    localized === null ||
    localized.en.trim().length === 0 ||
    localized.zhCN.trim().length === 0 ||
    countHanCharacters(localized?.zhCN ?? "") === 0
  ) {
    issues.push({
      code: "missing-localized-text",
      message: `${field} must contain non-empty English and Simplified Chinese text.`,
      resultCode,
      field,
    });
    return;
  }

  const englishCount =
    field === "title"
      ? countCharacters(localized.en)
      : countWords(localized.en);
  const chineseCount = countHanCharacters(localized.zhCN);
  const englishLimit =
    field === "title"
      ? RESULT_CONTENT_LIMITS.englishTitleCharacters
      : field === "tagline"
        ? RESULT_CONTENT_LIMITS.englishTaglineWords
        : RESULT_CONTENT_LIMITS.englishShortSummaryWords;
  const chineseLimit =
    field === "title"
      ? RESULT_CONTENT_LIMITS.chineseTitleHanCharacters
      : field === "tagline"
        ? RESULT_CONTENT_LIMITS.chineseTaglineHanCharacters
        : RESULT_CONTENT_LIMITS.chineseShortSummaryHanCharacters;

  if (englishCount > englishLimit) {
    issues.push({
      code: "text-limit-exceeded",
      message: `${field}.en exceeds its limit of ${englishLimit} ${field === "title" ? "characters" : "words"}.`,
      resultCode,
      field: `${field}.en`,
    });
  }

  if (chineseCount > chineseLimit) {
    issues.push({
      code: "text-limit-exceeded",
      message: `${field}.zhCN exceeds its limit of ${chineseLimit} Han characters.`,
      resultCode,
      field: `${field}.zhCN`,
    });
  }
}

export function validateResultContentLibrary(
  input: unknown,
): ResultContentValidationResult {
  const issues: ResultContentValidationIssue[] = [];

  if (!isObject(input)) {
    return {
      valid: false,
      issues: [{ code: "invalid-library", message: "Result content library must be an object." }],
    };
  }

  if (input.contractVersion !== RESULT_CONTENT_CONTRACT_VERSION) {
    issues.push({
      code: "invalid-contract-version",
      message: `contractVersion must be ${RESULT_CONTENT_CONTRACT_VERSION}.`,
    });
  }

  if (!isNonEmptyString(input.contentVersion)) {
    issues.push({
      code: "invalid-content-version",
      message: "contentVersion must be a non-empty version identifier.",
    });
  }

  if (input.typeSystemVersion !== TYPE_SYSTEM_VERSION) {
    issues.push({
      code: "invalid-type-system-version",
      message: `typeSystemVersion must be ${TYPE_SYSTEM_VERSION}.`,
    });
  }

  if (!Array.isArray(input.results)) {
    issues.push({
      code: "invalid-library",
      message: "results must be an array.",
    });
    return { valid: false, issues };
  }

  if (input.results.length !== RESULT_CONTENT_LIBRARY_SIZE) {
    issues.push({
      code: "invalid-result-count",
      message: `A complete result library must contain exactly ${RESULT_CONTENT_LIBRARY_SIZE} records.`,
    });
  }

  const seenCodes = new Map<string, number>();

  input.results.forEach((rawResult, index) => {
    if (!isObject(rawResult)) {
      issues.push({
        code: "invalid-result",
        message: `Result at index ${index} must be an object.`,
      });
      return;
    }

    const resultCode =
      typeof rawResult.code === "string" ? rawResult.code : `<index:${index}>`;

    if (typeof rawResult.code !== "string" || !isPersonalityTypeCode(rawResult.code)) {
      issues.push({
        code: "invalid-code",
        message: `Result at index ${index} has an invalid or legacy type code.`,
        resultCode,
        field: "code",
      });
    } else {
      seenCodes.set(rawResult.code, (seenCodes.get(rawResult.code) ?? 0) + 1);
    }

    validateLocalizedText(rawResult.title, "title", resultCode, issues);
    validateLocalizedText(rawResult.tagline, "tagline", resultCode, issues);
    validateLocalizedText(
      rawResult.shortSummary,
      "shortSummary",
      resultCode,
      issues,
    );

    if (
      !isNonEmptyString(rawResult.publicAvatarAssetReference) ||
      !AVATAR_ASSET_REFERENCE_PATTERN.test(rawResult.publicAvatarAssetReference) ||
      rawResult.publicAvatarAssetReference.includes("..")
    ) {
      issues.push({
        code: "invalid-avatar-asset-reference",
        message:
          "publicAvatarAssetReference must be a safe, relative PNG or WebP key below result-avatars/.",
        resultCode,
        field: "publicAvatarAssetReference",
      });
    }

    if (
      !isNonEmptyString(rawResult.entertainmentDisclaimerContentKey) ||
      !DISCLAIMER_CONTENT_KEY_PATTERN.test(
        rawResult.entertainmentDisclaimerContentKey,
      )
    ) {
      issues.push({
        code: "invalid-disclaimer-content-key",
        message:
          "entertainmentDisclaimerContentKey must use the results.disclaimer namespace.",
        resultCode,
        field: "entertainmentDisclaimerContentKey",
      });
    }
  });

  for (const [code, occurrences] of seenCodes) {
    if (occurrences > 1) {
      issues.push({
        code: "duplicate-code",
        message: `Result code ${code} occurs ${occurrences} times.`,
        resultCode: code,
        field: "code",
      });
    }
  }

  for (const canonicalCode of generateAllPersonalityTypeCodes()) {
    if (!seenCodes.has(canonicalCode)) {
      issues.push({
        code: "missing-code",
        message: `Canonical result code ${canonicalCode} is missing.`,
        resultCode: canonicalCode,
        field: "code",
      });
    }
  }

  return issues.length === 0
    ? { valid: true, issues: [] }
    : { valid: false, issues };
}

/** Compile-time convenience after data has passed the runtime validator. */
export function assertValidResultContentLibrary(
  input: unknown,
): asserts input is ResultContentLibrary {
  const validation = validateResultContentLibrary(input);

  if (!validation.valid) {
    throw new ResultContentValidationError(validation.issues);
  }
}

export class ResultContentValidationError extends Error {
  readonly issues: readonly ResultContentValidationIssue[];

  constructor(issues: readonly ResultContentValidationIssue[]) {
    super(`Result content library failed validation with ${issues.length} issue(s).`);
    this.name = "ResultContentValidationError";
    this.issues = issues;
  }
}
