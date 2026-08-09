import Image from "next/image";

import type { DevelopmentPreviewResultPayload } from "../../domain/result-delivery/full-experience";
import type { AssessmentLocale } from "../../features/assessment/flow";

const uiCopy = {
  en: {
    badge: "DEV PREVIEW",
    status: "DEV Preview: Full entitlement simulated",
    fixedResult:
      "This development preview is fixed to NWGC and does not represent the actual scored result of this assessment.",
    portraitTitle: "NWGC pixel portrait",
    portraitPresentation: "Portrait presentation",
    masculine: "Masculine",
    feminine: "Feminine",
    identityLabel: "Identity",
    lettersLabel: "How the four styles combine",
    quickPerlerTitle: "Perler pattern not unlocked",
    quickPerlerBody:
      "The +¥1 perler add-on is not simulated in this DEV Full preview.",
    advancedPerlerTitle: "Matching perler-bead pattern",
    advancedPerlerBody: "Included in this Advanced Full preview.",
    reset: "Reset to locked state",
  },
  zhCN: {
    badge: "DEV PREVIEW",
    status: "开发体验：已模拟 Full 权益",
    fixedResult: "当前开发预览固定展示 NWGC，不代表本次测试的真实评分结果。",
    portraitTitle: "NWGC 像素画像",
    portraitPresentation: "画像呈现",
    masculine: "男性形象",
    feminine: "女性形象",
    identityLabel: "人格身份",
    lettersLabel: "四种风格如何组合",
    quickPerlerTitle: "拼豆图尚未解锁",
    quickPerlerBody: "当前 DEV Full 体验不包含 +¥1 拼豆附加项。",
    advancedPerlerTitle: "对应拼豆图纸",
    advancedPerlerBody: "当前 Advanced Full 预览已包含。",
    reset: "返回锁定状态",
  },
} as const;

export function FullResultExperience({
  locale,
  payload,
  onReset,
}: Readonly<{
  locale: AssessmentLocale;
  payload: DevelopmentPreviewResultPayload;
  onReset: () => void;
}>) {
  const copy = uiCopy[locale];
  const { identity, full } = payload;
  const presentation =
    payload.avatarPresentation === "masculine"
      ? copy.masculine
      : copy.feminine;
  const perlerTitle =
    payload.assessmentMode === "quick"
      ? copy.quickPerlerTitle
      : copy.advancedPerlerTitle;
  const perlerBody =
    payload.assessmentMode === "quick"
      ? copy.quickPerlerBody
      : copy.advancedPerlerBody;

  return (
    <article className="full-result" aria-labelledby="full-result-title">
      <div className="dev-preview-ribbon">
        <strong>{copy.badge}</strong>
        <span>{copy.status}</span>
      </div>

      <p className="full-result__warning" role="note">{copy.fixedResult}</p>

      <header className="result-reveal">
        <div className="result-reveal__copy">
          <span className="result-reveal__code">{payload.code}</span>
          <h1 id="full-result-title" tabIndex={-1}>{identity.name[locale]}</h1>
          <p>{identity.viralTagline[locale]}</p>
        </div>
        <figure className="dev-result-portrait">
          <Image
            src={payload.portraitAsset.src}
            width={payload.portraitAsset.width}
            height={payload.portraitAsset.height}
            alt={`${copy.portraitTitle}. ${copy.portraitPresentation}: ${presentation}`}
            unoptimized
          />
          <figcaption>
            <strong>{copy.portraitTitle}</strong>
            <small>{copy.portraitPresentation}: {presentation}</small>
          </figcaption>
        </figure>
      </header>

      <section className="result-identity" aria-labelledby="result-identity-title">
        <span className="result-section-kicker">{copy.identityLabel}</span>
        <h2 id="result-identity-title">{identity.name[locale]}</h2>
        <p className="result-identity__summary">{identity.shortSummary[locale]}</p>
        <h3>{copy.lettersLabel}</h3>
        <div className="result-letter-grid">
          {identity.letterInterpretation.map((item) => (
            <article key={item.letter}>
              <strong>{item.letter}</strong>
              <span>{item.style[locale]}</span>
              <p>{item.contribution[locale]}</p>
            </article>
          ))}
        </div>
      </section>

      <div className="full-result__editorial">
        <section className="result-section" aria-labelledby="result-real-life">
          <h2 id="result-real-life">{full.inRealLife.heading[locale]}</h2>
          <div className="result-scene-grid">
            {full.inRealLife.scenes.map((scene, index) => (
              <article key={scene.heading.en}>
                <span>{String(index + 1).padStart(2, "0")}</span>
                <h3>{scene.heading[locale]}</h3>
                <p>{scene.body[locale]}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="result-section" aria-labelledby="result-fine-print">
          <h2 id="result-fine-print">{full.superpowerWithFinePrint.heading[locale]}</h2>
          <p className="result-section__intro">{full.superpowerWithFinePrint.intro[locale]}</p>
          <div className="result-tension-grid">
            {full.superpowerWithFinePrint.tensions.map((tension) => (
              <article key={tension.heading.en}>
                <h3>{tension.heading[locale]}</h3>
                <p className="result-tension-grid__gift">{tension.gift[locale]}</p>
                <p>{tension.cost[locale]}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="result-section" aria-labelledby="result-day">
          <h2 id="result-day">{full.dayInTheLife.heading[locale]}</h2>
          <div className="result-timeline">
            {full.dayInTheLife.moments.map((moment) => (
              <article key={moment.daypart}>
                <span>{moment.daypart}</span>
                <h3>{moment.heading[locale]}</h3>
                <p>{moment.body[locale]}</p>
              </article>
            ))}
          </div>
        </section>

      </div>

      <section className="dev-result-perler-panel" aria-labelledby="dev-perler-title">
        <span>{copy.badge}</span>
        <h2 id="dev-perler-title">{perlerTitle}</h2>
        <p>{perlerBody}</p>
        {payload.perlerStatus.status === "included-asset" ? (
          <Image
            className="dev-result-perler"
            src={payload.perlerStatus.asset.src}
            width={payload.perlerStatus.asset.width}
            height={payload.perlerStatus.asset.height}
            alt={`${perlerTitle}. ${copy.portraitPresentation}: ${presentation}`}
            unoptimized
          />
        ) : null}
      </section>

      <button className="dev-preview-reset" type="button" onClick={onReset}>
        {copy.reset}
      </button>
    </article>
  );
}
