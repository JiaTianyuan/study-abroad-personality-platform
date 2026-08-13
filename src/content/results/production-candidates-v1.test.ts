import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, describe, expect, it, vi } from "vitest";

import {
  generateAllPersonalityTypeCodes,
  isPersonalityTypeCode,
} from "../../domain/type-system";
import { isDevResultPreviewEnabled } from "../../server/dev-result-preview";
import {
  NWGC_GOLD_RESULT,
  PERSONALITY_IDENTITY_CANDIDATES,
  PRODUCTION_CANDIDATE_BY_CODE,
  PRODUCTION_CANDIDATE_CONTENT_VERSION,
  PRODUCTION_CANDIDATE_EDITORIAL_STATUS,
  ROAMTYPE_PRODUCTION_CANDIDATES,
  ROAMTYPE_PRODUCTION_CONTENT_PACKS,
} from "./catalog-index";

const directory = dirname(fileURLToPath(import.meta.url));
const legacyModules = [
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

function expectComplete(...values: string[]): void {
  for (const value of values) expect(value.trim()).not.toBe("");
}

afterEach(() => vi.unstubAllEnvs());

describe("ROAMTYPE 80-record production-candidate import", () => {
  it("imports four intact 20-record packs and exactly 80 new records", () => {
    expect(ROAMTYPE_PRODUCTION_CONTENT_PACKS.map(({ pack }) => pack)).toEqual([
      "A",
      "B",
      "C",
      "D",
    ]);
    for (const pack of ROAMTYPE_PRODUCTION_CONTENT_PACKS) {
      expect(pack).toMatchObject({
        version: PRODUCTION_CANDIDATE_CONTENT_VERSION,
        record_count: 20,
        status: PRODUCTION_CANDIDATE_EDITORIAL_STATUS,
      });
      expect(pack.records).toHaveLength(20);
    }
    expect(ROAMTYPE_PRODUCTION_CANDIDATES).toHaveLength(80);
  });

  it("contains exactly 80 unique canonical non-NWGC codes", () => {
    const codes = ROAMTYPE_PRODUCTION_CANDIDATES.map(({ code }) => code);
    expect(new Set(codes)).toHaveLength(80);
    expect(codes.every(isPersonalityTypeCode)).toBe(true);
    expect(codes).not.toContain("NWGC");
    expect(Object.keys(PRODUCTION_CANDIDATE_BY_CODE)).toHaveLength(80);
  });

  it("keeps all 81 identity summaries concise, unique, and free of old boilerplate", () => {
    const summaries = [
      NWGC_GOLD_RESULT.identity.shortSummary.zhCN,
      ...ROAMTYPE_PRODUCTION_CANDIDATES.map(
        ({ identity }) => identity.description_zh,
      ),
    ];
    expect(summaries).toHaveLength(81);
    expect(new Set(summaries)).toHaveLength(81);
    for (const summary of summaries) {
      expect(summary.length).toBeGreaterThanOrEqual(70);
      expect(summary.length).toBeLessThanOrEqual(180);
      expect(summary).not.toMatch(
        /你的留学人格不是靠一句|它更像一套|默认设置|真正好笑的地方|你只是顺手/,
      );
      expect((summary.match(/[。！？]/g) ?? []).length).toBeLessThanOrEqual(3);
    }
  });

  it("represents all canonical 81 codes when combined with existing NWGC", () => {
    expect([
      NWGC_GOLD_RESULT.code,
      ...ROAMTYPE_PRODUCTION_CANDIDATES.map(({ code }) => code),
    ]).toEqual(generateAllPersonalityTypeCodes());
  });

  it("matches every canonical frozen Chinese name exactly", () => {
    const identities = Object.fromEntries(
      PERSONALITY_IDENTITY_CANDIDATES.map((identity) => [
        identity.code,
        identity,
      ]),
    );
    for (const record of ROAMTYPE_PRODUCTION_CANDIDATES) {
      expect(record.name_zh).toBe(identities[record.code].name.zhCN);
    }
  });

  it("matches every canonical frozen English name exactly", () => {
    const identities = Object.fromEntries(
      PERSONALITY_IDENTITY_CANDIDATES.map((identity) => [
        identity.code,
        identity,
      ]),
    );
    for (const record of ROAMTYPE_PRODUCTION_CANDIDATES) {
      expect(record.name_en).toBe(identities[record.code].name.en);
    }
  });

  it("contains complete bilingual copy for every visible authored section", () => {
    for (const record of ROAMTYPE_PRODUCTION_CANDIDATES) {
      expectComplete(
        record.name_zh,
        record.name_en,
        record.identity.tagline_zh,
        record.identity.tagline_en,
        record.identity.description_zh,
        record.identity.description_en,
        record.superpower_intro.zh,
        record.superpower_intro.en,
        record.day_in_life.title_zh,
        record.day_in_life.title_en,
      );
      for (const item of [
        ...record.four_style_interaction,
        ...record.four_familiar_scenes,
      ]) {
        expectComplete(
          item.title_zh,
          item.title_en,
          item.body_zh,
          item.body_en,
        );
      }
      for (const item of record.superpowers) {
        expectComplete(
          item.title_zh,
          item.title_en,
          item.body_zh,
          item.body_en,
          item.fine_print_zh,
          item.fine_print_en,
        );
      }
      for (const item of [
        record.day_in_life.morning,
        record.day_in_life.daytime,
        record.day_in_life.evening,
      ]) {
        expectComplete(
          item.title_zh,
          item.title_en,
          item.body_zh,
          item.body_en,
        );
      }
    }
  });

  it("contains exactly four code-aligned style interactions per record", () => {
    for (const record of ROAMTYPE_PRODUCTION_CANDIDATES) {
      expect(record.four_style_interaction).toHaveLength(4);
      expect(
        record.four_style_interaction.map(({ letter }) => letter).join(""),
      ).toBe(record.code);
    }
  });

  it("contains exactly four indexed Familiar Scenes per record", () => {
    for (const record of ROAMTYPE_PRODUCTION_CANDIDATES) {
      expect(record.four_familiar_scenes).toHaveLength(4);
      expect(record.four_familiar_scenes.map(({ index }) => index)).toEqual([
        1, 2, 3, 4,
      ]);
    }
  });

  it("contains exactly four Superpower/Fine Print entries per record", () => {
    for (const record of ROAMTYPE_PRODUCTION_CANDIDATES) {
      expect(record.superpowers).toHaveLength(4);
      expect(
        record.superpowers.map(({ dimension }) => dimension).join(""),
      ).toBe(record.code);
      for (const item of record.superpowers) {
        expectComplete(item.fine_print_zh, item.fine_print_en);
      }
    }
  });

  it("contains exactly morning, daytime, and evening Day-in-Life entries", () => {
    for (const record of ROAMTYPE_PRODUCTION_CANDIDATES) {
      expect(Object.keys(record.day_in_life)).toEqual([
        "title_zh",
        "title_en",
        "morning",
        "daytime",
        "evening",
      ]);
    }
  });

  it("maps each portrait to the existing Visual DNA record with the exact code", () => {
    for (const record of ROAMTYPE_PRODUCTION_CANDIDATES) {
      expect(record.portrait).toMatchObject({
        visual_dna_ref: record.code,
        asset_status: "not-generated",
      });
    }
  });

  it("contains no fabricated portrait or delivery asset path", () => {
    const portraits = JSON.stringify(
      ROAMTYPE_PRODUCTION_CANDIDATES.map(({ portrait }) => portrait),
    );
    expect(portraits).not.toMatch(
      /\.png|\.webp|\.jpe?g|\/public\/|asset[_A-Z]?url|asset[_A-Z]?path|delivery[_A-Z]?url/i,
    );
  });

  it("keeps every Perler mapping derivation-only and code-aligned", () => {
    for (const record of ROAMTYPE_PRODUCTION_CANDIDATES) {
      expect(record.perler).toMatchObject({
        status: "derive-from-approved-portrait",
        visual_dna_ref: record.code,
      });
    }
  });

  it("keeps all deleted legacy modules explicitly absent", () => {
    for (const record of ROAMTYPE_PRODUCTION_CANDIDATES) {
      expect(record.legacy_modules_absent).toEqual(legacyModules);
      for (const moduleName of legacyModules)
        expect(record).not.toHaveProperty(moduleName);
    }
  });

  it("keeps the polished NWGC source byte-for-byte stable", () => {
    const source = readFileSync(join(directory, "nwgc-gold-result.ts"));
    expect(createHash("sha256").update(source).digest("hex")).toBe(
      "576fcf54e45c31a464a579cd77dc47dc64d733e1d78a35f44db32479d5389b98",
    );
  });

  it("keeps imported content outside the public/client result boundary", () => {
    const sources = [
      readFileSync(join(directory, "index.ts"), "utf8"),
      readFileSync(
        join(directory, "../../app/result/[resultSessionId]/persistent-result-experience.tsx"),
        "utf8",
      ),
      readFileSync(
        join(directory, "../../server/result-sessions/service.ts"),
        "utf8",
      ),
    ];
    for (const source of sources) {
      expect(source).not.toMatch(
        /production-candidates-v1|ROAMTYPE_PRODUCTION_CANDIDATES|PRODUCTION_CANDIDATE_BY_CODE|content-pack-[a-d]-20-types/,
      );
    }
  });

  it("keeps all real-type development-preview content behind the server-only payload builder", () => {
    const routeSource = readFileSync(
      join(directory, "../../app/api/dev/result-preview/route.ts"),
      "utf8",
    );
    const payloadSource = readFileSync(
      join(directory, "../../server/dev-result-preview-payload.ts"),
      "utf8",
    );
    expect(routeSource).toContain(
      "developmentPreviewPayloadForSession(session)",
    );
    expect(payloadSource).toContain("code: session.typeCode");
    expect(payloadSource).toContain(
      "developmentPreviewResultFor(session.typeCode)",
    );
    expect(`${routeSource}\n${payloadSource}`).not.toMatch(
      /code:\s*[\"']NWGC[\"']/,
    );
  });

  it("keeps the development preview impossible to enable in production", () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("ROAMTYPE_DEV_RESULT_PREVIEW", "1");
    expect(isDevResultPreviewEnabled()).toBe(false);
  });
});
