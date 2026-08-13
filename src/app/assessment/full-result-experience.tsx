import Image from "next/image";

import type { FullResultExperiencePayload } from "../../domain/result-delivery/full-experience";
import type { AssessmentLocale } from "../../features/assessment/flow";

const uiCopy = {
  en: {
    identityLabel: "Identity",
    lettersLabel: "How the four styles combine",
    favoriteEightTitle: "Your Favorite Eight",
    stateTitleLabel: "Study Abroad State",
  },
  zhCN: {
    identityLabel: "人格身份",
    lettersLabel: "四种风格如何组合",
    favoriteEightTitle: "你的本命八大件",
    stateTitleLabel: "留学状态",
  },
} as const;

const favoriteEightCategoryCopy = {
  fruit: { en: "Signature Fruit", zhCN: "本命水果" },
  drink: { en: "Signature Drink", zhCN: "本命饮料" },
  punctuation: { en: "Signature Punctuation", zhCN: "本命标点符号" },
  animal: { en: "Signature Animal", zhCN: "本命动物" },
  flower: { en: "Signature Flower", zhCN: "本命花" },
  wakeUpTime: { en: "Signature Wake-up Time", zhCN: "本命起床时间" },
  weather: { en: "Signature Weather", zhCN: "本命天气" },
  season: { en: "Signature Season", zhCN: "本命季节" },
} as const;

export function FullResultExperience({
  locale,
  payload,
}: Readonly<{
  locale: AssessmentLocale;
  payload: FullResultExperiencePayload;
}>) {
  const copy = uiCopy[locale];
  const { identity, full } = payload;

  return (
    <article className="full-result" aria-labelledby="full-result-title">
      <header className="result-reveal">
        <div className="result-reveal__copy">
          <span className="result-reveal__code">{payload.code}</span>
          <h1 id="full-result-title" tabIndex={-1}>
            {identity.name[locale]}
          </h1>
          <p>{identity.viralTagline[locale]}</p>
        </div>
        <figure className="dev-result-portrait">
          <Image
            src={payload.portraitAsset.src}
            width={payload.portraitAsset.width}
            height={payload.portraitAsset.height}
            alt={`${payload.code} · ${identity.name[locale]}`}
            unoptimized
          />
          <figcaption>
            <strong>
              {payload.code} · {identity.name[locale]}
            </strong>
          </figcaption>
        </figure>
      </header>

      <section
        className="result-identity"
        aria-labelledby="result-identity-title"
      >
        <span className="result-section-kicker">{copy.identityLabel}</span>
        <h2 id="result-identity-title">{identity.name[locale]}</h2>
        <p className="result-identity__summary">
          {identity.shortSummary[locale]}
        </p>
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

      {payload.stateResult ? (
        <section
          className="result-section"
          aria-labelledby="result-state-title"
        >
          <span className="result-section-kicker">{copy.stateTitleLabel}</span>
          <h2 id="result-state-title">{payload.stateResult.title[locale]}</h2>
          <p className="result-section__intro">
            {payload.stateResult.focusName[locale]}
          </p>
          <p>{payload.stateResult.reveal[locale]}</p>
        </section>
      ) : null}

      <div className="full-result__editorial">
        {payload.favoriteEight ? (
          <section
            className="result-section"
            aria-labelledby="result-favorite-eight"
          >
            <h2 id="result-favorite-eight">{copy.favoriteEightTitle}</h2>
            <div className="favorite-eight-details">
              {payload.favoriteEight.items.map((item) => (
                <article key={item.category}>
                  <h3>
                    {favoriteEightCategoryCopy[item.category][locale]} ·{" "}
                    {locale === "zhCN" ? item.labelZh : item.labelEn}
                  </h3>
                  <p>
                    {locale === "zhCN"
                      ? item.explanationZh
                      : item.explanationEn}
                  </p>
                </article>
              ))}
            </div>
          </section>
        ) : null}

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
          <h2 id="result-fine-print">
            {full.superpowerWithFinePrint.heading[locale]}
          </h2>
          <p className="result-section__intro">
            {full.superpowerWithFinePrint.intro[locale]}
          </p>
          <div className="result-tension-grid">
            {full.superpowerWithFinePrint.tensions.map((tension) => (
              <article key={tension.heading.en}>
                <h3>{tension.heading[locale]}</h3>
                <p className="result-tension-grid__gift">
                  {tension.gift[locale]}
                </p>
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

    </article>
  );
}
