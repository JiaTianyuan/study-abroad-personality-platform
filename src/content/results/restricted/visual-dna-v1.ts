import type { PersonalityTypeCode } from "../../../domain/type-system";

import source from "./visual-dna-v1.json";

export const VISUAL_DNA_VERSION = "visual-dna-v1" as const;

export type VisualDnaStatus =
  | "frozen-gold"
  | "visual-production-candidate-v1";

export type VisualDnaRecord = Readonly<{
  code: PersonalityTypeCode;
  name: Readonly<{ zhCN: string; en: string }>;
  status: VisualDnaStatus;
  visualHook: Readonly<{ zhCN: string; en: string }>;
  silhouette: string;
  pose: string;
  primaryProp: string;
  secondaryProp: string;
  outfitDna: string;
  paletteDna: string;
  variants: Readonly<{ masculine: string; feminine: string }>;
  microBehavior: string;
  perler: Readonly<{
    grid: string;
    colors: string;
    preserve: string;
    avoid: string;
  }>;
}>;

export type VisualDnaRegistry = Readonly<{
  globalRules: Readonly<Record<string, string>> &
    Readonly<{ project: "ROAMTYPE"; version: typeof VISUAL_DNA_VERSION }>;
  records: readonly VisualDnaRecord[];
}>;

/** Restricted production specification. Never export from the public result barrel. */
export const ROAMTYPE_VISUAL_DNA = Object.freeze(
  source as VisualDnaRegistry,
);

export const VISUAL_DNA_BY_CODE = Object.freeze(
  Object.fromEntries(
    ROAMTYPE_VISUAL_DNA.records.map((record) => [record.code, record]),
  ) as Readonly<Record<PersonalityTypeCode, VisualDnaRecord>>,
);
