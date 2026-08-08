import type { RefObject } from "react";
import Link from "next/link";

import { getPublicStateTeaser } from "../../content/results/state-content/public";
import type { StudyAbroadStateSnapshot } from "../../domain/study-abroad-state";
import type { AssessmentLocale } from "../../features/assessment/flow";

const resultGateCopy = {
  en: {
    title: "You're done. Your result is ready.",
    preview: "Here's a small preview.",
    teaserLabel: "Your life right now",
    personalityReady: "Your personality result is ready",
    portraitLabel: "Personality portrait placeholder",
    locked: "Locked",
    contentsTitle: "Inside your sealed result",
    portrait: "Full-body personality pixel portrait",
    pattern: "Matching perler-bead pattern",
    state: "Complete real-life State interpretation",
    innerOs: "Inner OS",
    moments: "Relatable moments",
    day: "A day in your study-abroad life",
    closing: "Playful closing",
    stateContinuation: "The rest of your State story",
    stateContinuationBody: "Your complete State interpretation continues after unlock.",
    comingNext: "Full unlock coming next",
    comingNextBody: "Payment and access are not connected yet.",
    back: "Back to the last question",
    home: "Return home",
  },
  zhCN: {
    title: "测完了。你的结果已经准备好了。",
    preview: "先给你看一点。",
    teaserLabel: "你此刻的留学生活",
    personalityReady: "人格结果已生成",
    portraitLabel: "人格像素画占位轮廓",
    locked: "已锁定",
    contentsTitle: "这份密封结果里有什么",
    portrait: "人格全身像素画",
    pattern: "对应拼豆图纸",
    state: "完整现实状态解析",
    innerOs: "内在操作系统",
    moments: "那些很像你的瞬间",
    day: "留学生活的一天",
    closing: "轻松收尾",
    stateContinuation: "你的状态故事还没讲完",
    stateContinuationBody: "完整现实状态解析将在解锁后继续展开。",
    comingNext: "完整解锁即将接入",
    comingNextBody: "支付与访问功能尚未接入。",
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
  headingRef,
  onBack,
}: Readonly<{
  locale: AssessmentLocale;
  state: StudyAbroadStateSnapshot;
  headingRef: RefObject<HTMLHeadingElement | null>;
  onBack?: () => void;
}>) {
  const content = resultGateCopy[locale];
  const teaser = getPublicStateTeaser(state.stage, state.primaryFocus);

  return (
    <section className="result-gate" aria-labelledby="assessment-heading">
      <div className="result-gate__intro">
        <h1 id="assessment-heading" ref={headingRef} tabIndex={-1}>
          {content.title}
        </h1>
        <p>{content.preview}</p>
      </div>

      <section className="result-gate__teaser" aria-labelledby="result-teaser-label">
        <span id="result-teaser-label">{content.teaserLabel}</span>
        <p>{teaser.teaserHook[locale]}</p>
      </section>

      <div className="result-gate__dossier">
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

        <section className="locked-index" aria-labelledby="locked-index-title">
          <h2 id="locked-index-title">{content.contentsTitle}</h2>
          <ul>
            {[content.portrait, content.pattern, content.state].map((item) => (
              <li key={item}>
                <span>{item}</span>
                <span className="locked-index__lock" aria-label={content.locked} />
              </li>
            ))}
          </ul>
          <div className="locked-index__secondary" aria-label={content.locked}>
            <span>{content.innerOs}</span>
            <span>{content.moments}</span>
            <span>{content.day}</span>
            <span>{content.closing}</span>
          </div>
          <div className="result-gate__future" role="status">
            <strong>{content.comingNext}</strong>
            <span>{content.comingNextBody}</span>
          </div>
        </section>
      </div>

      <section className="locked-state" aria-labelledby="locked-state-title">
        <div className="locked-state__mark" aria-hidden="true">•••</div>
        <div>
          <h2 id="locked-state-title">{content.stateContinuation}</h2>
          <p>{content.stateContinuationBody}</p>
        </div>
        <span className="locked-state__lock" aria-label={content.locked} />
      </section>

      <nav className="result-gate__navigation" aria-label="Result navigation">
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
