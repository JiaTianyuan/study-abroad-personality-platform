import "server-only";

import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

import { AVATAR_PRESENTATIONS } from "../../../domain/avatar-presentation";
import {
  generateAllPersonalityTypeCodes,
  type PersonalityTypeCode,
} from "../../../domain/type-system";
import {
  ASSET_PRODUCTION_V3_ENTRIES,
  CALIBRATION_BATCH_1_RESULTS,
  NWGC_GOLD_RESULT,
  PRODUCTION_CANDIDATE_BY_CODE,
  type GoldPersonalityResultCandidate,
  type ProductionCandidateResult,
} from "../../../content/results/restricted/restricted-index";

import type {
  ReviewAsset,
  ReviewLocalizedText,
  ReviewPersonality,
  ReviewPresentationAssets,
} from "./types";

const localized = (zhCN: string, en: string): ReviewLocalizedText => ({ zhCN, en });

function reviewAssetPath(
  code: PersonalityTypeCode,
  presentation: (typeof AVATAR_PRESENTATIONS)[number],
  kind: "portrait" | "perler-preview" | "perler-pattern",
): string {
  return `/api/dev/content-review/assets/${kind}/${code}/${presentation}`;
}

function favoriteEightPortraitPath(
  code: PersonalityTypeCode,
  presentation: (typeof AVATAR_PRESENTATIONS)[number],
): string {
  return `/api/dev/content-review/favorite-eight-portrait/${code}/${presentation}`;
}

function asset(repositoryPath: string, status: string, src = ""): ReviewAsset {
  return {
    src,
    repositoryPath,
    status,
    exists: existsSync(
      resolve(/* turbopackIgnore: true */ process.cwd(), repositoryPath),
    ),
  };
}

function assetsFor(code: PersonalityTypeCode): readonly ReviewPresentationAssets[] {
  return AVATAR_PRESENTATIONS.map((presentation) => {
    const entry = ASSET_PRODUCTION_V3_ENTRIES.find(
      (candidate) => candidate.code === code && candidate.presentation === presentation,
    );
    if (!entry) {
      const missing = asset(`missing:${code}:${presentation}`, "missing-mapping");
      return {
        presentation,
        portrait: missing,
        perlerPng: missing,
        perlerPrintablePng: missing,
        perlerJson: {
          ...missing,
          grid: "missing",
          totalBeads: 0,
          backgroundBeadCount: 0,
          nonBackgroundBeadCount: 0,
          legend: [],
        },
      };
    }
    const perlerMetadata = JSON.parse(
      readFileSync(
        resolve(
          /* turbopackIgnore: true */ process.cwd(),
          entry.perler.json_repo_path,
        ),
        "utf8",
      ),
    ) as {
      totalBeads: number;
      backgroundBeadCount: number;
      nonBackgroundBeadCount: number;
      legend: Array<{ mardCode: string; hex: string; beadCount: number }>;
    };
    return {
      presentation,
      portrait: asset(
        entry.portrait.repo_path,
        entry.portrait.status,
        favoriteEightPortraitPath(code, presentation),
      ),
      perlerPng: asset(
        entry.perler.clean_png_repo_path,
        entry.perler.status,
        reviewAssetPath(code, presentation, "perler-preview"),
      ),
      perlerPrintablePng: asset(
        entry.perler.printable_png_repo_path,
        entry.perler.status,
        reviewAssetPath(code, presentation, "perler-pattern"),
      ),
      perlerJson: {
        ...asset(entry.perler.json_repo_path, entry.perler.status),
        grid: entry.perler.grid,
        ...perlerMetadata,
      },
    };
  });
}

function assetIssues(assets: readonly ReviewPresentationAssets[]): string[] {
  const issues: string[] = [];
  for (const set of assets) {
    if (!set.portrait.exists) issues.push(`${set.presentation} portrait missing`);
    if (!set.perlerPng.exists) issues.push(`${set.presentation} Perler PNG missing`);
    if (!set.perlerPrintablePng.exists) issues.push(`${set.presentation} printable Perler PNG missing`);
    if (!set.perlerJson.exists) issues.push(`${set.presentation} Perler JSON missing`);
  }
  return issues;
}

function fromGold(
  result: GoldPersonalityResultCandidate,
  assets: readonly ReviewPresentationAssets[],
): ReviewPersonality {
  return {
    code: result.code,
    name: result.identity.name,
    version: result.version,
    editorialStatus: result.fullContentStatus,
    identity: {
      tagline: result.identity.viralTagline,
      description: result.identity.shortSummary,
    },
    fourStyleInteraction: result.identity.letterInterpretation.map((item) => ({
      letter: item.letter,
      heading: item.style,
      body: item.contribution,
    })),
    familiarScenes: result.full.inRealLife.scenes.map((scene) => ({
      heading: scene.heading,
      body: scene.body,
    })),
    superpower: {
      heading: result.full.superpowerWithFinePrint.heading,
      intro: result.full.superpowerWithFinePrint.intro,
      items: result.full.superpowerWithFinePrint.tensions.map((item) => ({
        heading: item.heading,
        body: item.gift,
        finePrint: item.cost,
      })),
    },
    dayInLife: {
      heading: result.full.dayInTheLife.heading,
      moments: result.full.dayInTheLife.moments.map((moment) => ({
        daypart: moment.daypart,
        heading: moment.heading,
        body: moment.body,
      })),
    },
    semanticElements: assets[0]?.perlerJson.exists
      ? ASSET_PRODUCTION_V3_ENTRIES.find(({ code }) => code === result.code)?.semantic_elements ?? []
      : [],
    assets,
    issues: assetIssues(assets),
  };
}

function fromProduction(
  result: ProductionCandidateResult,
  assets: readonly ReviewPresentationAssets[],
): ReviewPersonality {
  return {
    code: result.code,
    name: localized(result.name_zh, result.name_en),
    version: result.content_version,
    editorialStatus: result.editorial_status,
    identity: {
      tagline: localized(result.identity.tagline_zh, result.identity.tagline_en),
      description: localized(result.identity.description_zh, result.identity.description_en),
    },
    fourStyleInteraction: result.four_style_interaction.map((item) => ({
      letter: item.letter,
      heading: localized(item.title_zh, item.title_en),
      body: localized(item.body_zh, item.body_en),
    })),
    familiarScenes: result.four_familiar_scenes.map((scene) => ({
      heading: localized(scene.title_zh, scene.title_en),
      body: localized(scene.body_zh, scene.body_en),
    })),
    superpower: {
      heading: localized("你的超能力（请同时阅读小字）", "Your Superpower, With Fine Print"),
      intro: localized(result.superpower_intro.zh, result.superpower_intro.en),
      items: result.superpowers.map((item) => ({
        heading: localized(item.title_zh, item.title_en),
        body: localized(item.body_zh, item.body_en),
        finePrint: localized(item.fine_print_zh, item.fine_print_en),
      })),
    },
    dayInLife: {
      heading: localized(result.day_in_life.title_zh, result.day_in_life.title_en),
      moments: (["morning", "daytime", "evening"] as const).map((daypart) => ({
        daypart,
        heading: localized(
          result.day_in_life[daypart].title_zh,
          result.day_in_life[daypart].title_en,
        ),
        body: localized(
          result.day_in_life[daypart].body_zh,
          result.day_in_life[daypart].body_en,
        ),
      })),
    },
    semanticElements: assets[0]?.perlerJson.exists
      ? ASSET_PRODUCTION_V3_ENTRIES.find(({ code }) => code === result.code)?.semantic_elements ?? []
      : [],
    assets,
    issues: assetIssues(assets),
  };
}

export function buildContentReviewLibrary(): readonly ReviewPersonality[] {
  const calibratedByCode = new Map<PersonalityTypeCode, GoldPersonalityResultCandidate>([
    [NWGC_GOLD_RESULT.code, NWGC_GOLD_RESULT],
    ...CALIBRATION_BATCH_1_RESULTS.map(
      (result) => [result.code, result] as const,
    ),
  ]);

  return generateAllPersonalityTypeCodes().map((code) => {
    const mappedAssets = assetsFor(code);
    const calibrated = calibratedByCode.get(code);
    if (calibrated) return fromGold(calibrated, mappedAssets);
    const production = PRODUCTION_CANDIDATE_BY_CODE[code];
    if (production) return fromProduction(production, mappedAssets);
    return {
      code,
      name: localized("缺少内容", "Missing content"),
      version: "missing",
      editorialStatus: "missing",
      identity: { tagline: localized("", ""), description: localized("", "") },
      fourStyleInteraction: [],
      familiarScenes: [],
      superpower: { heading: localized("", ""), intro: localized("", ""), items: [] },
      dayInLife: { heading: localized("", ""), moments: [] },
      semanticElements: ASSET_PRODUCTION_V3_ENTRIES.find((entry) => entry.code === code)?.semantic_elements ?? [],
      assets: mappedAssets,
      issues: ["personality content missing", ...assetIssues(mappedAssets)],
    };
  });
}
