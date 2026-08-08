"use client";

import Image from "next/image";
import { useState } from "react";

const copy = {
  en: {
    hero: "You changed countries. What changed in you?",
    supporting:
      "Before you go, while you're there, or after you come back — see how you actually operate through it.",
    benefit:
      "Unlock a personality pixel portrait, perler-bead pattern, and a playful read of your real-life study-abroad state.",
    hooks: [
      "Still comparing futures in 17 tabs?",
      "Deadlines, group chats, and “what’s next” all running at once?",
      "Came back, but some settings never switched back?",
    ],
    cta: "See My Study-Abroad Type",
    metadata: "28 questions · Entertainment-first",
    placeholder: "The assessment is not available yet.",
    stageLabels: ["BEFORE", "ABROAD", "AFTER"],
    stageListLabel: "Study-abroad stages",
    portraitLabel: "Pixel portrait preview",
    portraitAlt:
      "Illustrative full-body pixel portrait of a traveler with a backpack, headphones, notebook, and red sneakers",
  },
  zhCN: {
    hero: "留学这件事，到底把你的哪套“默认设置”改了？",
    supporting:
      "还没出发、正在海外，或者已经回来——看看这段经历里的你到底是怎么运行的。",
    benefit: "可解锁人格像素画（含拼豆图纸）和真实生活状态解析。",
    hooks: [
      "还在十几个标签页里比较不同版本的未来？",
      "DDL、群聊和“下一步怎么办”同时后台运行？",
      "人回来了，但有些默认设置好像没切回来？",
    ],
    cta: "看看我的留学人格",
    metadata: "28题 · 娱乐向测试",
    placeholder: "测试暂未开放。",
    stageLabels: ["出发前", "留学中", "回来后"],
    stageListLabel: "留学阶段",
    portraitLabel: "人格像素画预览",
    portraitAlt:
      "全身旅行者人格像素画示意，角色带有背包、耳机、笔记本和红色运动鞋",
  },
} as const;

type Locale = keyof typeof copy;

const hookMarks = ["route", "message", "return"] as const;
const chineseHeroLines = [
  "留学这件事，到底",
  "把你的哪套",
  "“默认设置”改了？",
] as const;

function BrandMark() {
  return (
    <svg className="brand__mark" viewBox="0 0 42 42" aria-hidden="true">
      <path d="M7 31V11h11v9h8V8h9v23H24v-8h-8v8H7Z" />
      <circle cx="11.5" cy="15" r="2.2" />
      <circle cx="30.5" cy="27" r="2.2" />
    </svg>
  );
}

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
  alt,
}: Readonly<{ label: string; alt: string }>) {
  return (
    <figure className="portrait-preview">
      <div className="portrait-preview__rail" aria-hidden="true">
        <span>81 TYPES</span>
        <span>PIXEL PORTRAIT</span>
        <span>PERLER PATTERN</span>
      </div>
      <div className="portrait-preview__image-wrap">
        <span className="registration-mark registration-mark--one" aria-hidden="true" />
        <span className="registration-mark registration-mark--two" aria-hidden="true" />
        <Image
          className="portrait-preview__image"
          src="/roamtype-personality-specimen.png"
          width={1024}
          height={1536}
          sizes="(max-width: 520px) 82vw, (max-width: 900px) 55vw, 38vw"
          priority
          alt={alt}
        />
      </div>
      <figcaption>
        <span>{label}</span>
        <span aria-hidden="true">01 / 81</span>
      </figcaption>
    </figure>
  );
}

export default function Home() {
  const [locale, setLocale] = useState<Locale>("zhCN");
  const [showPlaceholder, setShowPlaceholder] = useState(false);
  const content = copy[locale];

  function selectLocale(nextLocale: Locale) {
    setLocale(nextLocale);
    document.documentElement.lang = nextLocale === "en" ? "en" : "zh-CN";
  }

  return (
    <main className="landing" lang={locale === "en" ? "en" : "zh-CN"}>
      <header className="site-header">
        <a className="brand" href="#top" aria-label="ROAMTYPE home">
          <BrandMark />
          <span>ROAMTYPE</span>
        </a>
        <div className="locale-switch" aria-label="Language / 语言">
          <button
            type="button"
            aria-pressed={locale === "en"}
            onClick={() => selectLocale("en")}
          >
            EN
          </button>
          <span aria-hidden="true">/</span>
          <button
            type="button"
            aria-pressed={locale === "zhCN"}
            onClick={() => selectLocale("zhCN")}
          >
            中文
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

          <div className="hero__action">
            <button
              className="primary-cta"
              type="button"
              onClick={() => setShowPlaceholder(true)}
            >
              {content.cta}
              <span aria-hidden="true">↗</span>
            </button>
            <p className="hero__metadata">{content.metadata}</p>
            <p className="sr-only" role="status" aria-live="polite">
              {showPlaceholder ? content.placeholder : ""}
            </p>
          </div>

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
          <PortraitPreview label={content.portraitLabel} alt={content.portraitAlt} />
        </div>
      </section>
    </main>
  );
}
