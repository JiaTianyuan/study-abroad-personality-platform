import type { LocalizedText, PersonalityTypeCode } from "../../../domain/type-system";

export const GOLD_RESULT_REQUIRED_SECTION_KEYS = [
  "inRealLife",
  "superpowerWithFinePrint",
  "dayInTheLife",
] as const;

export const CALIBRATION_RESULT_REQUIRED_SECTION_KEYS =
  GOLD_RESULT_REQUIRED_SECTION_KEYS;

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
  inRealLife: Readonly<{
    heading: LocalizedText;
    scenes: readonly GoldResultTitledCopy[];
  }>;
  superpowerWithFinePrint: Readonly<{
    heading: LocalizedText;
    intro: LocalizedText;
    tensions: readonly GoldResultFinePrintTension[];
  }>;
  dayInTheLife: Readonly<{
    heading: LocalizedText;
    moments: readonly GoldResultDayMoment[];
  }>;
}>;

export type CalibrationResultFullContent = GoldResultFullContent;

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
export type GoldPersonalityResultCandidate<
  TFull extends GoldResultFullContent | CalibrationResultFullContent = GoldResultFullContent,
> = Readonly<{
  code: PersonalityTypeCode;
  version: string;
  identityStatus: GoldResultEditorialStatus;
  fullContentStatus: GoldResultEditorialStatus;
  identity: GoldResultIdentityContent;
  full: TFull;
  stateExtension: GoldResultStateExtension;
  visualBrief: GoldResultVisualBrief;
  perlerBrief: GoldResultPerlerBrief;
}>;

export type CalibrationPersonalityResultCandidate =
  GoldPersonalityResultCandidate<CalibrationResultFullContent>;
