import type { PersonalityTypeCode } from "../../../domain/type-system";
import { isPersonalityTypeCode } from "../../../domain/type-system";

import packASource from "./content-pack-a-20-types.json";
import packBSource from "./content-pack-b-20-types.json";
import packCSource from "./content-pack-c-20-types.json";
import packDSource from "./content-pack-d-20-types.json";

export const PRODUCTION_CANDIDATE_CONTENT_VERSION =
  "roamtype-full-result-batch-v1" as const;
export const PRODUCTION_CANDIDATE_EDITORIAL_STATUS =
  "human-authored-production-candidate-v1" as const;

export type ProductionCandidateStyleInteraction = Readonly<{
  letter: string;
  title_zh: string;
  title_en: string;
  body_zh: string;
  body_en: string;
}>;

export type ProductionCandidateFamiliarScene = Readonly<{
  index: number;
  title_zh: string;
  title_en: string;
  body_zh: string;
  body_en: string;
}>;

export type ProductionCandidateSuperpower = Readonly<{
  dimension: string;
  title_zh: string;
  title_en: string;
  body_zh: string;
  body_en: string;
  fine_print_zh: string;
  fine_print_en: string;
}>;

export type ProductionCandidateDaypart = Readonly<{
  title_zh: string;
  title_en: string;
  body_zh: string;
  body_en: string;
}>;

export type ProductionCandidateResult = Readonly<{
  code: PersonalityTypeCode;
  name_zh: string;
  name_en: string;
  content_version: typeof PRODUCTION_CANDIDATE_CONTENT_VERSION;
  editorial_status: typeof PRODUCTION_CANDIDATE_EDITORIAL_STATUS;
  identity: Readonly<{
    tagline_zh: string;
    tagline_en: string;
    description_zh: string;
    description_en: string;
  }>;
  four_style_interaction: readonly ProductionCandidateStyleInteraction[];
  four_familiar_scenes: readonly ProductionCandidateFamiliarScene[];
  superpower_intro: Readonly<{ zh: string; en: string }>;
  superpowers: readonly ProductionCandidateSuperpower[];
  day_in_life: Readonly<{
    title_zh: string;
    title_en: string;
    morning: ProductionCandidateDaypart;
    daytime: ProductionCandidateDaypart;
    evening: ProductionCandidateDaypart;
  }>;
  portrait: Readonly<{
    visual_dna_ref: PersonalityTypeCode;
    asset_status: "not-generated";
    rule: string;
  }>;
  perler: Readonly<{
    status: "derive-from-approved-portrait";
    visual_dna_ref: PersonalityTypeCode;
    rule: string;
  }>;
  legacy_modules_absent: readonly string[];
}>;

export type ProductionCandidateContentPack = Readonly<{
  pack: "A" | "B" | "C" | "D";
  version: typeof PRODUCTION_CANDIDATE_CONTENT_VERSION;
  record_count: 20;
  status: typeof PRODUCTION_CANDIDATE_EDITORIAL_STATUS;
  records: readonly ProductionCandidateResult[];
}>;

const RECORD_KEYS = [
  "code",
  "name_zh",
  "name_en",
  "content_version",
  "editorial_status",
  "identity",
  "four_style_interaction",
  "four_familiar_scenes",
  "superpower_intro",
  "superpowers",
  "day_in_life",
  "portrait",
  "perler",
  "legacy_modules_absent",
] as const;

const LEGACY_MODULES = [
  "share_quote",
  "cold_open",
  "inner_os",
  "things_that_drain_you",
  "groupchat_mode",
  "plan_breaks",
  "others_notice",
  "plot_twist",
  "closing",
  "paid_state_placeholder",
] as const;

function assertRecord(value: unknown, label: string): asserts value is Record<string, unknown> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    throw new Error(`${label} must be an object.`);
  }
}

function assertExactKeys(
  value: Record<string, unknown>,
  keys: readonly string[],
  label: string,
): void {
  const actual = Object.keys(value).sort();
  const expected = [...keys].sort();
  if (actual.length !== expected.length || actual.some((key, index) => key !== expected[index])) {
    throw new Error(`${label} has an unexpected schema.`);
  }
}

function assertNonEmptyString(value: unknown, label: string): asserts value is string {
  if (typeof value !== "string" || value.trim() === "") {
    throw new Error(`${label} must be a non-empty string.`);
  }
}

function assertLocalizedFields(
  value: unknown,
  keys: readonly string[],
  label: string,
): asserts value is Record<string, string> {
  assertRecord(value, label);
  assertExactKeys(value, keys, label);
  for (const key of keys) assertNonEmptyString(value[key], `${label}.${key}`);
}

function validateCandidate(value: unknown, label: string): asserts value is ProductionCandidateResult {
  assertRecord(value, label);
  assertExactKeys(value, RECORD_KEYS, label);
  assertNonEmptyString(value.code, `${label}.code`);
  if (!isPersonalityTypeCode(value.code) || value.code === "NWGC") {
    throw new Error(`${label}.code must be a canonical non-NWGC code.`);
  }
  const code = value.code;
  assertNonEmptyString(value.name_zh, `${label}.name_zh`);
  assertNonEmptyString(value.name_en, `${label}.name_en`);
  if (value.content_version !== PRODUCTION_CANDIDATE_CONTENT_VERSION) {
    throw new Error(`${label}.content_version is invalid.`);
  }
  if (value.editorial_status !== PRODUCTION_CANDIDATE_EDITORIAL_STATUS) {
    throw new Error(`${label}.editorial_status is invalid.`);
  }

  assertLocalizedFields(
    value.identity,
    ["tagline_zh", "tagline_en", "description_zh", "description_en"],
    `${label}.identity`,
  );

  if (!Array.isArray(value.four_style_interaction) || value.four_style_interaction.length !== 4) {
    throw new Error(`${label}.four_style_interaction must contain four entries.`);
  }
  value.four_style_interaction.forEach((entry, index) => {
    assertLocalizedFields(
      entry,
      ["letter", "title_zh", "title_en", "body_zh", "body_en"],
      `${label}.four_style_interaction[${index}]`,
    );
    if (entry.letter !== code[index]) {
      throw new Error(`${label}.four_style_interaction[${index}] has the wrong letter.`);
    }
  });

  if (!Array.isArray(value.four_familiar_scenes) || value.four_familiar_scenes.length !== 4) {
    throw new Error(`${label}.four_familiar_scenes must contain four entries.`);
  }
  value.four_familiar_scenes.forEach((entry, index) => {
    assertRecord(entry, `${label}.four_familiar_scenes[${index}]`);
    assertExactKeys(
      entry,
      ["index", "title_zh", "title_en", "body_zh", "body_en"],
      `${label}.four_familiar_scenes[${index}]`,
    );
    if (entry.index !== index + 1) throw new Error(`${label} has an invalid scene index.`);
    for (const key of ["title_zh", "title_en", "body_zh", "body_en"] as const) {
      assertNonEmptyString(entry[key], `${label}.four_familiar_scenes[${index}].${key}`);
    }
  });

  assertLocalizedFields(value.superpower_intro, ["zh", "en"], `${label}.superpower_intro`);
  if (!Array.isArray(value.superpowers) || value.superpowers.length !== 4) {
    throw new Error(`${label}.superpowers must contain four entries.`);
  }
  value.superpowers.forEach((entry, index) => {
    assertLocalizedFields(
      entry,
      [
        "dimension",
        "title_zh",
        "title_en",
        "body_zh",
        "body_en",
        "fine_print_zh",
        "fine_print_en",
      ],
      `${label}.superpowers[${index}]`,
    );
    if (entry.dimension !== code[index]) {
      throw new Error(`${label}.superpowers[${index}] has the wrong dimension.`);
    }
  });

  assertRecord(value.day_in_life, `${label}.day_in_life`);
  assertExactKeys(
    value.day_in_life,
    ["title_zh", "title_en", "morning", "daytime", "evening"],
    `${label}.day_in_life`,
  );
  assertNonEmptyString(value.day_in_life.title_zh, `${label}.day_in_life.title_zh`);
  assertNonEmptyString(value.day_in_life.title_en, `${label}.day_in_life.title_en`);
  for (const daypart of ["morning", "daytime", "evening"] as const) {
    assertLocalizedFields(
      value.day_in_life[daypart],
      ["title_zh", "title_en", "body_zh", "body_en"],
      `${label}.day_in_life.${daypart}`,
    );
  }

  assertRecord(value.portrait, `${label}.portrait`);
  assertExactKeys(value.portrait, ["visual_dna_ref", "asset_status", "rule"], `${label}.portrait`);
  if (value.portrait.visual_dna_ref !== code || value.portrait.asset_status !== "not-generated") {
    throw new Error(`${label}.portrait must reference its own ungenerated Visual DNA.`);
  }
  assertNonEmptyString(value.portrait.rule, `${label}.portrait.rule`);

  assertRecord(value.perler, `${label}.perler`);
  assertExactKeys(value.perler, ["status", "visual_dna_ref", "rule"], `${label}.perler`);
  if (
    value.perler.visual_dna_ref !== code ||
    value.perler.status !== "derive-from-approved-portrait"
  ) {
    throw new Error(`${label}.perler must remain derivation-only.`);
  }
  assertNonEmptyString(value.perler.rule, `${label}.perler.rule`);

  if (!Array.isArray(value.legacy_modules_absent)) {
    throw new Error(`${label}.legacy_modules_absent must be an array.`);
  }
  if (JSON.stringify(value.legacy_modules_absent) !== JSON.stringify(LEGACY_MODULES)) {
    throw new Error(`${label}.legacy_modules_absent is invalid.`);
  }
}

function loadContentPack(source: unknown, expectedPack: ProductionCandidateContentPack["pack"]): ProductionCandidateContentPack {
  assertRecord(source, `Pack ${expectedPack}`);
  assertExactKeys(source, ["pack", "version", "record_count", "status", "records"], `Pack ${expectedPack}`);
  if (
    source.pack !== expectedPack ||
    source.version !== PRODUCTION_CANDIDATE_CONTENT_VERSION ||
    source.record_count !== 20 ||
    source.status !== PRODUCTION_CANDIDATE_EDITORIAL_STATUS ||
    !Array.isArray(source.records) ||
    source.records.length !== 20
  ) {
    throw new Error(`Pack ${expectedPack} metadata is invalid.`);
  }
  source.records.forEach((record, index) => validateCandidate(record, `Pack ${expectedPack} record ${index + 1}`));
  return source as ProductionCandidateContentPack;
}

/** Restricted authored result content. Never export from the public result barrel. */
export const ROAMTYPE_PRODUCTION_CONTENT_PACKS = Object.freeze([
  loadContentPack(packASource, "A"),
  loadContentPack(packBSource, "B"),
  loadContentPack(packCSource, "C"),
  loadContentPack(packDSource, "D"),
]);

export const ROAMTYPE_PRODUCTION_CANDIDATES = Object.freeze(
  ROAMTYPE_PRODUCTION_CONTENT_PACKS.flatMap(({ records }) => records),
);

export const PRODUCTION_CANDIDATE_BY_CODE = Object.freeze(
  Object.fromEntries(
    ROAMTYPE_PRODUCTION_CANDIDATES.map((record) => [record.code, record]),
  ) as Readonly<Partial<Record<PersonalityTypeCode, ProductionCandidateResult>>>,
);
