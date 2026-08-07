import { describe, expect, expectTypeOf, it } from "vitest";
import {
  generateAllPersonalityTypeCodes,
  TYPE_SYSTEM_VERSION,
  type PersonalityTypeCode,
} from "../../domain/type-system";
import {
  INITIAL_CROSS_PLATFORM_VERSION_REGISTRY,
  type IsoUtcTimestamp,
} from "../../domain/platform-contracts";
import {
  APPROVED_RESULT_CONTENT_VERSION,
  assertValidResultContentLibrary,
  ENTERTAINMENT_DISCLAIMER_CONTENT_KEY,
  getResultByCode,
  RESULT_CONTENT_CONTRACT_VERSION,
  ResultContentLookupError,
  type ResultContentLibrary,
  type ResultIdentity,
  validateResultContentLibrary,
} from "./index";

const TEST_ONLY_CONTENT_VERSION = "test-only-result-content-fixture-v1";

function createTestOnlyResult(code: PersonalityTypeCode): ResultIdentity {
  return {
    code,
    title: { en: `Type ${code}`, zhCN: "测试类型" },
    tagline: { en: "A test-only identity line", zhCN: "仅供自动测试使用" },
    shortSummary: {
      en: "This generated fixture verifies the result content contract without defining a production identity.",
      zhCN: "这条自动生成的测试内容只验证结果契约，不代表正式结果身份。",
    },
    publicAvatarAssetReference: `result-avatars/${code}.png`,
    entertainmentDisclaimerContentKey: ENTERTAINMENT_DISCLAIMER_CONTENT_KEY,
  };
}

function createTestOnlyCompleteLibrary(): ResultContentLibrary {
  return {
    contractVersion: RESULT_CONTENT_CONTRACT_VERSION,
    contentVersion: TEST_ONLY_CONTENT_VERSION,
    typeSystemVersion: TYPE_SYSTEM_VERSION,
    results: generateAllPersonalityTypeCodes().map(createTestOnlyResult),
  };
}

function replaceResult(
  library: ResultContentLibrary,
  index: number,
  replacement: Readonly<Record<string, unknown>>,
): unknown {
  return {
    ...library,
    results: library.results.map((result, resultIndex) =>
      resultIndex === index ? { ...result, ...replacement } : result,
    ),
  };
}

describe("result content foundation", () => {
  it("accepts a complete test-only library generated from all 81 canonical codes", () => {
    const library = createTestOnlyCompleteLibrary();
    const canonicalCodes = generateAllPersonalityTypeCodes();

    expect(library.results).toHaveLength(81);
    expect(library.results.map(({ code }) => code)).toEqual(canonicalCodes);
    expect(validateResultContentLibrary(library)).toEqual({
      valid: true,
      issues: [],
    });
    expect(() => assertValidResultContentLibrary(library)).not.toThrow();
  });

  it("rejects incomplete libraries and reports the missing canonical code", () => {
    const library = createTestOnlyCompleteLibrary();
    const missingCode = library.results.at(-1)?.code;
    const incomplete = { ...library, results: library.results.slice(0, -1) };
    const validation = validateResultContentLibrary(incomplete);

    expect(validation.valid).toBe(false);
    expect(validation.issues).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ code: "invalid-result-count" }),
        expect.objectContaining({ code: "missing-code", resultCode: missingCode }),
      ]),
    );
  });

  it("rejects duplicate codes and identifies the displaced canonical code", () => {
    const library = createTestOnlyCompleteLibrary();
    const duplicateCode = library.results[0].code;
    const missingCode = library.results[1].code;
    const duplicate = replaceResult(library, 1, { code: duplicateCode });
    const validation = validateResultContentLibrary(duplicate);

    expect(validation.valid).toBe(false);
    expect(validation.issues).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ code: "duplicate-code", resultCode: duplicateCode }),
        expect.objectContaining({ code: "missing-code", resultCode: missingCode }),
      ]),
    );
  });

  it.each(["AWGM", "BZLV"])(
    "rejects superseded 256-type code %s",
    (legacyCode) => {
      const library = createTestOnlyCompleteLibrary();
      const invalid = replaceResult(library, 0, { code: legacyCode });
      const validation = validateResultContentLibrary(invalid);

      expect(validation.valid).toBe(false);
      expect(validation.issues).toEqual(
        expect.arrayContaining([
          expect.objectContaining({ code: "invalid-code", resultCode: legacyCode }),
          expect.objectContaining({ code: "missing-code", resultCode: "NWGC" }),
        ]),
      );
    },
  );

  it("treats a code string shared with the old system only as its current v3 identity", () => {
    const library = createTestOnlyCompleteLibrary();

    // DXKR happens to fit both alphabets. Compatibility is established by the
    // library's v3 type-system version; no legacy result conversion is implied.
    expect(getResultByCode(library, "DXKR").code).toBe("DXKR");
    expect(library.typeSystemVersion).toBe(TYPE_SYSTEM_VERSION);
  });

  it("requires complete bilingual public copy", () => {
    const library = createTestOnlyCompleteLibrary();
    const missingEnglish = replaceResult(library, 0, {
      tagline: { en: "", zhCN: "中文标语" },
    });
    const missingChinese = replaceResult(library, 1, {
      shortSummary: { en: "English summary", zhCN: "" },
    });

    expect(validateResultContentLibrary(missingEnglish).issues).toContainEqual(
      expect.objectContaining({
        code: "missing-localized-text",
        field: "tagline",
      }),
    );
    expect(validateResultContentLibrary(missingChinese).issues).toContainEqual(
      expect.objectContaining({
        code: "missing-localized-text",
        field: "shortSummary",
      }),
    );
  });

  it("rejects unsafe or platform-specific avatar references", () => {
    const library = createTestOnlyCompleteLibrary();

    for (const reference of [
      "",
      "/result-avatars/NWGC.png",
      "https://cdn.example.com/NWGC.png",
      "result-avatars/../private/NWGC.png",
      "result-avatars/NWGC.svg",
    ]) {
      const invalid = replaceResult(library, 0, {
        publicAvatarAssetReference: reference,
      });
      expect(validateResultContentLibrary(invalid).issues).toContainEqual(
        expect.objectContaining({ code: "invalid-avatar-asset-reference" }),
      );
    }
  });

  it("looks up canonical result records deterministically", () => {
    const library = createTestOnlyCompleteLibrary();

    expect(getResultByCode(library, "NWGC")).toBe(library.results[0]);
    expect(getResultByCode(library, "DZLU")).toBe(library.results.at(-1));
    expect(getResultByCode(library, "NWGC")).toBe(
      getResultByCode(library, "NWGC"),
    );
  });

  it("fails explicitly for invalid and missing result codes without a fallback", () => {
    const complete = createTestOnlyCompleteLibrary();
    const incomplete = {
      ...complete,
      results: complete.results.filter(({ code }) => code !== "NWGC"),
    };

    expect(() => getResultByCode(complete, "AWGM")).toThrowError(
      expect.objectContaining({ reason: "invalid-code", input: "AWGM" }),
    );
    expect(() => getResultByCode(incomplete, "NWGC")).toThrowError(
      expect.objectContaining({ reason: "missing-result", input: "NWGC" }),
    );
    expect(() => getResultByCode(complete, "")).toThrow(
      ResultContentLookupError,
    );
  });

  it("fails explicitly when lookup receives an ambiguous duplicate", () => {
    const complete = createTestOnlyCompleteLibrary();
    const duplicate = {
      ...complete,
      results: [...complete.results, complete.results[0]],
    };

    expect(() => getResultByCode(duplicate, "NWGC")).toThrowError(
      expect.objectContaining({ reason: "duplicate-result" }),
    );
  });

  it("binds libraries to type-system v3 while leaving production versions unresolved", () => {
    const library = createTestOnlyCompleteLibrary();
    const incompatible = { ...library, typeSystemVersion: "v2.0.0" };

    expect(library.typeSystemVersion).toBe(TYPE_SYSTEM_VERSION);
    expect(validateResultContentLibrary(incompatible).issues).toContainEqual(
      expect.objectContaining({ code: "invalid-type-system-version" }),
    );
    expect(APPROVED_RESULT_CONTENT_VERSION).toBeNull();
    expect(
      INITIAL_CROSS_PLATFORM_VERSION_REGISTRY.resultContentVersion,
    ).toBeNull();
  });

  it("keeps private assessment and session fields out of result identities", () => {
    type ForbiddenResultIdentityKey = Extract<
      keyof ResultIdentity,
      | "sessionId"
      | "userId"
      | "rawAnswers"
      | "scoringTrace"
      | "qualityFlags"
      | "consentState"
      | "analyticsState"
      | "referralAttribution"
      | "referralCode"
      | "installationId"
      | "internalDatabaseId"
      | "createdAt"
      | "completedAt"
      | "updatedAt"
    >;

    expectTypeOf<ForbiddenResultIdentityKey>().toEqualTypeOf<never>();
    expectTypeOf<ResultIdentity>().not.toHaveProperty("styles");
    expectTypeOf<IsoUtcTimestamp>().toEqualTypeOf<string>();
  });
});
