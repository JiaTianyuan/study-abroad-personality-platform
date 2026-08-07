import type { LocalizedText } from "../../domain/type-system";
import type { EntertainmentDisclaimerContentKey } from "./types";
import { ENTERTAINMENT_DISCLAIMER_CONTRACT_VERSION } from "./versions";

export type EntertainmentDisclaimer = Readonly<{
  contractVersion: typeof ENTERTAINMENT_DISCLAIMER_CONTRACT_VERSION;
  contentKey: EntertainmentDisclaimerContentKey;
  reviewStatus: "candidate-copy";
  copy: LocalizedText;
}>;

export const ENTERTAINMENT_DISCLAIMER_CONTENT_KEY =
  "results.disclaimer.entertainment-v1" as const;

/** Candidate product copy; final launch wording remains subject to legal review. */
export const ENTERTAINMENT_DISCLAIMER_CANDIDATE = Object.freeze({
  contractVersion: ENTERTAINMENT_DISCLAIMER_CONTRACT_VERSION,
  contentKey: ENTERTAINMENT_DISCLAIMER_CONTENT_KEY,
  reviewStatus: "candidate-copy",
  copy: {
    en: "For entertainment and light self-reflection only. This is not a psychological or clinical assessment, professional advice—including academic, admissions, immigration, career, financial, medical, or life advice—or a prediction of future success or outcomes.",
    zhCN:
      "本内容仅供娱乐和轻度自我观察，不是心理或临床评估，也不构成学业、升学、移民、职业、财务、医疗或人生建议，亦不预测未来成就或结果。",
  },
}) satisfies EntertainmentDisclaimer;

export function isCompleteEntertainmentDisclaimer(
  value: unknown,
): value is EntertainmentDisclaimer {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return false;
  }

  const candidate = value as Readonly<Record<string, unknown>>;
  const copy = candidate.copy;

  return (
    candidate.contractVersion === ENTERTAINMENT_DISCLAIMER_CONTRACT_VERSION &&
    typeof candidate.contentKey === "string" &&
    candidate.contentKey.startsWith("results.disclaimer.") &&
    candidate.reviewStatus === "candidate-copy" &&
    typeof copy === "object" &&
    copy !== null &&
    !Array.isArray(copy) &&
    typeof (copy as Readonly<Record<string, unknown>>).en === "string" &&
    ((copy as Readonly<Record<string, unknown>>).en as string).trim().length > 0 &&
    typeof (copy as Readonly<Record<string, unknown>>).zhCN === "string" &&
    ((copy as Readonly<Record<string, unknown>>).zhCN as string).trim().length > 0
  );
}
