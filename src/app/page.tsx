"use client";

import Image from "next/image";
import { useState } from "react";

import { AssessmentModeSelector } from "../components/assessment-mode-selector";
import { BrandMark } from "../components/brand-mark";

const copy = {
  en: {
    homeLabel: "ROAMTYPE home",
    hero: "Quick! See which type you are!",
    supporting: "Before you go, while you're abroad, or after you come back.",
    benefit:
      "Unlock your personality reveal, then upgrade for the complete result and real-life state insights.",
    hooks: [
      "Still comparing futures in 17 tabs?",
      "Deadlines, group chats, and “what’s next” all running at once?",
      "Came back, but some settings never switched back?",
    ],
    stageLabels: ["BEFORE", "ABROAD", "AFTER"],
    stageListLabel: "Study-abroad stages",
    portraitLabel: "Example 1",
    portraitCaption: "A personality portrait? Just like this!",
    portraitTypeCount: "All 81 types!!!",
    portraitAlt:
      "Promotional example of a square pixel-art personality portrait with one large head and eight detached objects",
  },
  zhCN: {
    homeLabel: "ROAMTYPE 首页",
    hero: "快！来看看你属于哪种！",
    supporting: "还没出发、正在海外，或者已经回来。",
    benefit: "先解锁人格揭晓，再升级查看完整结果、本命八大件和真实的一天……！",
    hooks: [
      "还在十几个标签页里比较不同版本的未来？",
      "DDL、群聊和“下一步怎么办”同时后台运行？",
      "人回来了，但有些默认设置好像没切回来？",
    ],
    stageLabels: ["出发前", "留学中", "回来后"],
    stageListLabel: "留学阶段",
    portraitLabel: "例子1",
    portraitCaption: "人格画像？本命起床时间？本命天气？本命……就像这样！",
    portraitTypeCount: "足足有81种!!!",
    portraitAlt: "人格像素画像宣传示例：一个大头像与八个分离的个性物件",
  },
} as const;

type Locale = keyof typeof copy;

const hookMarks = ["route", "message", "return"] as const;
const chineseHeroLines = ["快！来看看", "你属于哪种！"] as const;

function PixelMark({ kind }: Readonly<{ kind: (typeof hookMarks)[number] }>) {
  return (
    <span className={`pixel-mark pixel-mark--${kind}`} aria-hidden="true">
      <span />
      <span />
      <span />
      <span />
      <span />
    </span>
  );
}

function PortraitPreview({
  label,
  caption,
  typeCount,
  alt,
}: Readonly<{
  label: string;
  caption: string;
  typeCount: string;
  alt: string;
}>) {
  return (
    <figure className="portrait-preview">
      <figcaption className="portrait-preview__promo-copy">
        <strong>{caption}</strong>
        <span className="portrait-preview__type-count">{typeCount}</span>
      </figcaption>
      <div className="portrait-preview__image-wrap">
        <span className="portrait-preview__identifier">{label}</span>
        <Image
          className="portrait-preview__image"
          src="/assets/landing/dxku-masculine-favorite-eight.png"
          width={960}
          height={960}
          sizes="(max-width: 520px) 82vw, (max-width: 900px) 55vw, 38vw"
          priority
          alt={alt}
        />
      </div>
    </figure>
  );
}

export default function Home() {
  const [locale, setLocale] = useState<Locale>("zhCN");
  const content = copy[locale];

  function selectLocale(nextLocale: Locale) {
    setLocale(nextLocale);
    document.documentElement.lang = nextLocale === "en" ? "en" : "zh-CN";
  }

  return (
    <main className="landing" lang={locale === "en" ? "en" : "zh-CN"}>
      <header className="site-header">
        <a className="brand" href="#top" aria-label={content.homeLabel}>
          <BrandMark />
          <span>ROAMTYPE</span>
        </a>
        <div className="locale-switch" aria-label="Language / 语言">
          <button
            type="button"
            aria-pressed={locale === "zhCN"}
            onClick={() => selectLocale("zhCN")}
          >
            中文
          </button>
          <span aria-hidden="true">/</span>
          <button
            type="button"
            aria-pressed={locale === "en"}
            onClick={() => selectLocale("en")}
          >
            EN
          </button>
        </div>
      </header>

      <section className="hero" id="top" aria-labelledby="hero-title">
        <div className="hero__content">
          <h1 id="hero-title">
            {locale === "zhCN"
              ? chineseHeroLines.map((line) => (
                  <span className="hero-title__line" key={line}>
                    {line}
                  </span>
                ))
              : content.hero}
          </h1>
          <p className="hero__supporting">{content.supporting}</p>

          <AssessmentModeSelector locale={locale} />

          <p className="hero__benefit">{content.benefit}</p>

          <ul className="stage-hooks" aria-label={content.stageListLabel}>
            {content.hooks.map((hook, index) => (
              <li key={hook}>
                <PixelMark kind={hookMarks[index]} />
                <span className="stage-hook__text">
                  <span className="stage-hook__label">
                    {content.stageLabels[index]}
                  </span>
                  <span className="stage-hook__copy">{hook}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="hero__visual">
          <PortraitPreview
            label={content.portraitLabel}
            caption={content.portraitCaption}
            typeCount={content.portraitTypeCount}
            alt={content.portraitAlt}
          />
        </div>
      </section>
    </main>
  );
}
