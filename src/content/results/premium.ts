import {
  isPersonalityTypeCode,
  type LocalizedText,
  type PersonalityTypeCode,
} from "../../domain/type-system";
import { PREMIUM_ENTERTAINMENT_CONTENT_CONTRACT_VERSION } from "./versions";

export type PremiumEntertainmentTimelineMoment = Readonly<{
  sequence: number;
  daypartLabel: LocalizedText;
  scene: LocalizedText;
  innerOsLine?: LocalizedText;
}>;

/**
 * Fixed entertainment copy for one result code, separate from the free public
 * identity. Copy should be observational, affectionate, lightly teasing, and
 * understandable before, during, or after studying abroad. It must not provide
 * advice, plans, rankings, predictions, or deterministic identity claims.
 */
export type PremiumEntertainmentResultContent = Readonly<{
  contractVersion: typeof PREMIUM_ENTERTAINMENT_CONTENT_CONTRACT_VERSION;
  code: PersonalityTypeCode;
  stateReveal: LocalizedText;
  dayInLifeTimeline: readonly PremiumEntertainmentTimelineMoment[];
  innerOsLines: readonly LocalizedText[];
  relatableMoments: readonly LocalizedText[];
  closingLine: LocalizedText;
}>;

export type PremiumEntertainmentValidationIssue = Readonly<{
  field: string;
  message: string;
}>;

export type PremiumEntertainmentValidationResult =
  | Readonly<{ valid: true; issues: readonly [] }>
  | Readonly<{
      valid: false;
      issues: readonly PremiumEntertainmentValidationIssue[];
    }>;

type UnknownRecord = Readonly<Record<string, unknown>>;

const FORBIDDEN_PRIVATE_FIELDS = [
  "userId",
  "sessionId",
  "rawAnswers",
  "scoringTrace",
  "consentState",
  "analyticsId",
  "referralAttribution",
  "installationId",
  "internalDatabaseId",
  "paymentStatus",
  "entitlementStatus",
] as const;

function isObject(value: unknown): value is UnknownRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function hasCompleteLocalizedText(value: unknown): value is LocalizedText {
  return (
    isObject(value) &&
    typeof value.en === "string" &&
    value.en.trim().length > 0 &&
    typeof value.zhCN === "string" &&
    value.zhCN.trim().length > 0
  );
}

function requireLocalizedText(
  value: unknown,
  field: string,
  issues: PremiumEntertainmentValidationIssue[],
): void {
  if (!hasCompleteLocalizedText(value)) {
    issues.push({
      field,
      message: `${field} must contain non-empty English and Simplified Chinese text.`,
    });
  }
}

function validateLocalizedList(
  value: unknown,
  field: string,
  issues: PremiumEntertainmentValidationIssue[],
): void {
  if (!Array.isArray(value) || value.length === 0) {
    issues.push({ field, message: `${field} must contain at least one item.` });
    return;
  }

  value.forEach((item, index) =>
    requireLocalizedText(item, `${field}[${index}]`, issues),
  );
}

export function validatePremiumEntertainmentResultContent(
  input: unknown,
): PremiumEntertainmentValidationResult {
  if (!isObject(input)) {
    return {
      valid: false,
      issues: [{ field: "content", message: "Premium content must be an object." }],
    };
  }

  const issues: PremiumEntertainmentValidationIssue[] = [];

  if (
    input.contractVersion !== PREMIUM_ENTERTAINMENT_CONTENT_CONTRACT_VERSION
  ) {
    issues.push({
      field: "contractVersion",
      message: `contractVersion must be ${PREMIUM_ENTERTAINMENT_CONTENT_CONTRACT_VERSION}.`,
    });
  }

  if (typeof input.code !== "string" || !isPersonalityTypeCode(input.code)) {
    issues.push({
      field: "code",
      message: "code must be a canonical current personality type code.",
    });
  }

  requireLocalizedText(input.stateReveal, "stateReveal", issues);
  requireLocalizedText(input.closingLine, "closingLine", issues);
  validateLocalizedList(input.innerOsLines, "innerOsLines", issues);
  validateLocalizedList(input.relatableMoments, "relatableMoments", issues);

  if (!Array.isArray(input.dayInLifeTimeline) || input.dayInLifeTimeline.length === 0) {
    issues.push({
      field: "dayInLifeTimeline",
      message: "dayInLifeTimeline must contain at least one ordered moment.",
    });
  } else {
    input.dayInLifeTimeline.forEach((moment, index) => {
      const field = `dayInLifeTimeline[${index}]`;

      if (!isObject(moment)) {
        issues.push({ field, message: `${field} must be an object.` });
        return;
      }

      if (moment.sequence !== index + 1) {
        issues.push({
          field: `${field}.sequence`,
          message: "Timeline sequences must be contiguous and start at 1.",
        });
      }

      requireLocalizedText(moment.daypartLabel, `${field}.daypartLabel`, issues);
      requireLocalizedText(moment.scene, `${field}.scene`, issues);

      if (moment.innerOsLine !== undefined) {
        requireLocalizedText(moment.innerOsLine, `${field}.innerOsLine`, issues);
      }
    });
  }

  for (const privateField of FORBIDDEN_PRIVATE_FIELDS) {
    if (privateField in input) {
      issues.push({
        field: privateField,
        message: `${privateField} must not be stored in personality content.`,
      });
    }
  }

  return issues.length === 0
    ? { valid: true, issues: [] }
    : { valid: false, issues };
}
