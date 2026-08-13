"use client";

import type { RefObject } from "react";
import Link from "next/link";
import { getPublicStateTeaser } from "../../content/results/state-content/public";
import type { StudyAbroadStateSnapshot } from "../../domain/study-abroad-state";
import type { LocalizedText } from "../../domain/type-system";
import type {
  AssessmentLocale,
  AssessmentMode,
} from "../../features/assessment/flow";
import { ResultUnlockSelection } from "./result-unlock-selection";

const resultGateCopy = {
  en: {
    navigationLabel: "Result navigation",
    teaserLabel: "Your life right now",
    personalityReady: "Your study-abroad personality is ready.",
    portraitLabel: "Personality portrait placeholder",
    locked: "Locked",
    back: "Back to the last question",
    home: "Return home",
  },
  zhCN: {
    navigationLabel: "结果页导航",
    teaserLabel: "你此刻的留学生活",
    personalityReady: "你的留学人格已经生成",
    portraitLabel: "人格像素画占位轮廓",
    locked: "已锁定",
    back: "返回上一题",
    home: "返回首页",
  },
} as const;

const silhouetteRows = [
  "....oooo....",
  "...ohhffo...",
  "...ohfffo...",
  "...offffod..",
  "....offo....",
  "...offffod..",
  "..offffffod.",
  ".offffffffod",
  "offffffffffo",
  "offffffffffo",
  ".dddddddddd.",
] as const;

const silhouettePixels = silhouetteRows.flatMap((row, rowIndex) =>
  [...row].map((tone, columnIndex) => ({
    key: `${rowIndex}-${columnIndex}`,
    tone: tone === "." ? "empty" : tone,
  })),
);

export function ResultGate({
  locale,
  state,
  stateTeaser,
  headingRef,
  onBack,
}: Readonly<{
  locale: AssessmentLocale;
  mode: AssessmentMode;
  state?: StudyAbroadStateSnapshot;
  stateTeaser?: LocalizedText;
  headingRef: RefObject<HTMLHeadingElement | null>;
  onBack?: () => void;
}>) {
  const content = resultGateCopy[locale];
  const teaser = stateTeaser ?? (state ? getPublicStateTeaser(state.stage, state.primaryFocus).teaserHook : undefined);

  return (
    <section className="result-gate" aria-labelledby="assessment-heading">
      <section className="result-gate__teaser" aria-labelledby="assessment-heading">
        <h1 id="assessment-heading" ref={headingRef} tabIndex={-1}>
          {content.teaserLabel}
        </h1>
        <p>{teaser?.[locale] ?? ""}</p>
      </section>

      <section className="locked-personality" aria-labelledby="locked-personality-title">
        <div className="locked-personality__meta" aria-hidden="true">
          <span>81 TYPES</span>
          <span>PERSONALITY RESULT</span>
        </div>
        <h2 id="locked-personality-title">{content.personalityReady}</h2>
        <div className="pixel-silhouette" role="img" aria-label={content.portraitLabel}>
          {silhouettePixels.map((pixel) => (
            <span
              className={`pixel-silhouette__pixel pixel-silhouette__pixel--${pixel.tone}`}
              key={pixel.key}
            />
          ))}
        </div>
        <div className="lock-stamp" aria-label={content.locked}>
          <span aria-hidden="true" />
          <strong>{content.locked}</strong>
        </div>
      </section>

      <ResultUnlockSelection locale={locale} />

      <nav className="result-gate__navigation" aria-label={content.navigationLabel}>
        <Link href="/">{content.home}</Link>
        {onBack ? (
          <button type="button" onClick={onBack}>
            <span aria-hidden="true">←</span> {content.back}
          </button>
        ) : null}
      </nav>
    </section>
  );
}
