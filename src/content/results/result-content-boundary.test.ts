import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  generateAllPersonalityTypeCodes,
  TYPE_SYSTEM_VERSION,
  type PersonalityTypeCode,
} from "../../domain/type-system";
import {
  ENTERTAINMENT_DISCLAIMER_CONTENT_KEY,
  RESULT_CONTENT_CONTRACT_VERSION,
  RESULT_CONTENT_LIMITS,
  type ResultContentLibrary,
  type ResultIdentity,
  validateResultContentLibrary,
} from "./index";

const MODULE_FILES = [
  "types.ts",
  "disclaimer.ts",
  "versions.ts",
  "validation.ts",
  "lookup.ts",
  "premium.ts",
  "index.ts",
] as const;

const FORBIDDEN_IMPORT =
  /from\s+["'](?:react|react-dom|next(?:\/[^"']*)?|@?weixin|wx-server-sdk|@supabase\/[^"']*|@prisma\/[^"']*)["']/;
const FORBIDDEN_PLATFORM_API =
  /\b(?:window|document|localStorage|sessionStorage|indexedDB|wx)\s*[.[]/;

function repeatWord(count: number): string {
  return Array.from({ length: count }, () => "word").join(" ");
}

function repeatHan(count: number): string {
  return "测".repeat(count);
}

function createBoundaryResult(code: PersonalityTypeCode): ResultIdentity {
  return {
    code,
    title: {
      en: "T".repeat(RESULT_CONTENT_LIMITS.englishTitleCharacters),
      zhCN: repeatHan(RESULT_CONTENT_LIMITS.chineseTitleHanCharacters),
    },
    tagline: {
      en: repeatWord(RESULT_CONTENT_LIMITS.englishTaglineWords),
      zhCN: repeatHan(RESULT_CONTENT_LIMITS.chineseTaglineHanCharacters),
    },
    shortSummary: {
      en: repeatWord(RESULT_CONTENT_LIMITS.englishShortSummaryWords),
      zhCN: repeatHan(
        RESULT_CONTENT_LIMITS.chineseShortSummaryHanCharacters,
      ),
    },
    publicAvatarAssetReference: `result-avatars/${code}.webp`,
    entertainmentDisclaimerContentKey: ENTERTAINMENT_DISCLAIMER_CONTENT_KEY,
  };
}

function createBoundaryLibrary(): ResultContentLibrary {
  return {
    contractVersion: RESULT_CONTENT_CONTRACT_VERSION,
    contentVersion: "test-only-boundary-fixture-v1",
    typeSystemVersion: TYPE_SYSTEM_VERSION,
    results: generateAllPersonalityTypeCodes().map(createBoundaryResult),
  };
}

describe("result content objective boundaries", () => {
  it("accepts text exactly at every documented hard limit", () => {
    expect(validateResultContentLibrary(createBoundaryLibrary())).toEqual({
      valid: true,
      issues: [],
    });
  });

  it.each([
    ["title", "en", "T".repeat(RESULT_CONTENT_LIMITS.englishTitleCharacters + 1)],
    ["title", "zhCN", repeatHan(RESULT_CONTENT_LIMITS.chineseTitleHanCharacters + 1)],
    ["tagline", "en", repeatWord(RESULT_CONTENT_LIMITS.englishTaglineWords + 1)],
    ["tagline", "zhCN", repeatHan(RESULT_CONTENT_LIMITS.chineseTaglineHanCharacters + 1)],
    [
      "shortSummary",
      "en",
      repeatWord(RESULT_CONTENT_LIMITS.englishShortSummaryWords + 1),
    ],
    [
      "shortSummary",
      "zhCN",
      repeatHan(RESULT_CONTENT_LIMITS.chineseShortSummaryHanCharacters + 1),
    ],
  ] as const)("rejects %s.%s above its hard limit", (field, locale, copy) => {
    const library = createBoundaryLibrary();
    const first = library.results[0];
    const invalid = {
      ...library,
      results: [
        {
          ...first,
          [field]: { ...first[field], [locale]: copy },
        },
        ...library.results.slice(1),
      ],
    };
    const validation = validateResultContentLibrary(invalid);

    expect(validation.valid).toBe(false);
    expect(validation.issues).toContainEqual(
      expect.objectContaining({
        code: "text-limit-exceeded",
        field: `${field}.${locale}`,
      }),
    );
  });

  it("has no framework, browser, WeChat, or database dependency", () => {
    const directory = dirname(fileURLToPath(import.meta.url));

    for (const file of MODULE_FILES) {
      const source = readFileSync(join(directory, file), "utf8");
      expect(source, `${file} has a forbidden import`).not.toMatch(
        FORBIDDEN_IMPORT,
      );
      expect(source, `${file} uses a platform-specific API`).not.toMatch(
        FORBIDDEN_PLATFORM_API,
      );
    }
  });
});
