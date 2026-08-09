import type { LocalizedText, PersonalityTypeCode } from "../../../domain/type-system";

export const GOLD_RESULT_REQUIRED_SECTION_KEYS = [
  "coldOpen",
  "innerOs",
  "inRealLife",
  "superpowerWithFinePrint",
  "secretDrains",
  "dayInTheLife",
  "groupchatMode",
  "whenThePlanBreaks",
  "whatOthersNotice",
  "plotTwist",
  "closing",
] as const;

export type GoldResultSectionKey =
  (typeof GOLD_RESULT_REQUIRED_SECTION_KEYS)[number];

export type GoldResultEditorialStatus = "editorial-candidate";

export type GoldResultLetterInterpretation = Readonly<{
  letter: string;
  style: LocalizedText;
  contribution: LocalizedText;
}>;

export type GoldResultIdentityContent = Readonly<{
  name: LocalizedText;
  viralTagline: LocalizedText;
  shortSummary: LocalizedText;
  letterInterpretation: readonly GoldResultLetterInterpretation[];
  shareableQuote: LocalizedText;
}>;

export type GoldResultTitledCopy = Readonly<{
  heading: LocalizedText;
  body: LocalizedText;
}>;

export type GoldResultFinePrintTension = Readonly<{
  heading: LocalizedText;
  gift: LocalizedText;
  cost: LocalizedText;
}>;

export type GoldResultDayMoment = Readonly<{
  daypart: "morning" | "daytime" | "evening";
  heading: LocalizedText;
  body: LocalizedText;
}>;

export type GoldResultFullContent = Readonly<{
  coldOpen: GoldResultTitledCopy;
  innerOs: GoldResultTitledCopy;
  inRealLife: Readonly<{
    heading: LocalizedText;
    scenes: readonly GoldResultTitledCopy[];
  }>;
  superpowerWithFinePrint: Readonly<{
    heading: LocalizedText;
    intro: LocalizedText;
    tensions: readonly GoldResultFinePrintTension[];
  }>;
  secretDrains: Readonly<{
    heading: LocalizedText;
    intro: LocalizedText;
    items: readonly LocalizedText[];
  }>;
  dayInTheLife: Readonly<{
    heading: LocalizedText;
    moments: readonly GoldResultDayMoment[];
  }>;
  groupchatMode: Readonly<{
    heading: LocalizedText;
    body: LocalizedText;
    sampleMessages: readonly LocalizedText[];
  }>;
  whenThePlanBreaks: GoldResultTitledCopy;
  whatOthersNotice: GoldResultTitledCopy;
  plotTwist: GoldResultTitledCopy;
  closing: GoldResultTitledCopy;
}>;

export type GoldResultStateExtension = Readonly<{
  status: "not-authored";
  attachmentPoint: "after-base-personality-result";
  note: string;
}>;

export type GoldResultVisualBrief = Readonly<{
  status: "brief-only";
  silhouette: string;
  posture: string;
  outfit: string;
  props: readonly string[];
  paletteMood: string;
  exclusions: readonly string[];
}>;

export type GoldResultPerlerBrief = Readonly<{
  status: "brief-only";
  requirement: string;
  exclusions: readonly string[];
}>;

/**
 * Restricted editorial candidate for one fixed personality result. Access and
 * payment state intentionally live outside this content record.
 */
export type GoldPersonalityResultCandidate = Readonly<{
  code: PersonalityTypeCode;
  version: string;
  identityStatus: GoldResultEditorialStatus;
  fullContentStatus: GoldResultEditorialStatus;
  identity: GoldResultIdentityContent;
  full: GoldResultFullContent;
  stateExtension: GoldResultStateExtension;
  visualBrief: GoldResultVisualBrief;
  perlerBrief: GoldResultPerlerBrief;
}>;
