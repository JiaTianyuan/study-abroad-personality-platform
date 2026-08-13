import "server-only";

import type { PersonalityTypeCode } from "../../../domain/type-system";
import type {
  GoldResultFullContent,
  GoldResultIdentityContent,
} from "./gold-result-contract";
import { NWGC_GOLD_RESULT } from "./nwgc-gold-result";
import {
  PRODUCTION_CANDIDATE_BY_CODE,
  type ProductionCandidateResult,
} from "./production-candidates-v1";

export type DevelopmentPreviewResultContent = Readonly<{
  version: string;
  identity: GoldResultIdentityContent;
  full: GoldResultFullContent;
}>;

function adaptCandidate(
  candidate: ProductionCandidateResult,
): DevelopmentPreviewResultContent {
  return {
    version: candidate.content_version,
    identity: {
      name: { zhCN: candidate.name_zh, en: candidate.name_en },
      viralTagline: {
        zhCN: candidate.identity.tagline_zh,
        en: candidate.identity.tagline_en,
      },
      shortSummary: {
        zhCN: candidate.identity.description_zh,
        en: candidate.identity.description_en,
      },
      letterInterpretation: candidate.four_style_interaction.map((item) => ({
        letter: item.letter,
        style: { zhCN: item.title_zh, en: item.title_en },
        contribution: { zhCN: item.body_zh, en: item.body_en },
      })),
    },
    full: {
      inRealLife: {
        heading: { zhCN: "现实生活里的你", en: "You in real life" },
        scenes: candidate.four_familiar_scenes.map((scene) => ({
          heading: { zhCN: scene.title_zh, en: scene.title_en },
          body: { zhCN: scene.body_zh, en: scene.body_en },
        })),
      },
      superpowerWithFinePrint: {
        heading: { zhCN: "你的超能力", en: "Your superpowers" },
        intro: {
          zhCN: candidate.superpower_intro.zh,
          en: candidate.superpower_intro.en,
        },
        tensions: candidate.superpowers.map((superpower) => ({
          heading: { zhCN: superpower.title_zh, en: superpower.title_en },
          gift: { zhCN: superpower.body_zh, en: superpower.body_en },
          cost: {
            zhCN: superpower.fine_print_zh,
            en: superpower.fine_print_en,
          },
        })),
      },
      dayInTheLife: {
        heading: { zhCN: "你的一天", en: "Your day" },
        moments: (["morning", "daytime", "evening"] as const).map(
          (daypart) => ({
            daypart,
            heading: {
              zhCN: candidate.day_in_life[daypart].title_zh,
              en: candidate.day_in_life[daypart].title_en,
            },
            body: {
              zhCN: candidate.day_in_life[daypart].body_zh,
              en: candidate.day_in_life[daypart].body_en,
            },
          }),
        ),
      },
    },
  };
}

export function developmentPreviewResultFor(
  code: PersonalityTypeCode,
): DevelopmentPreviewResultContent | null {
  if (code === NWGC_GOLD_RESULT.code) {
    return {
      version: NWGC_GOLD_RESULT.version,
      identity: NWGC_GOLD_RESULT.identity,
      full: NWGC_GOLD_RESULT.full,
    };
  }

  const candidate = PRODUCTION_CANDIDATE_BY_CODE[code];
  return candidate ? adaptCandidate(candidate) : null;
}
