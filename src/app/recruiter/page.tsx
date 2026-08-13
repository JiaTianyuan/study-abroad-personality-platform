import Link from "next/link";

import { BrandMark } from "../../components/brand-mark";
import "./recruiter.css";

export const metadata = {
  title: "ROAMTYPE — Engineering Tour",
};

const copy = {
  zhCN: {
    title: "ROAMTYPE",
    home: "返回工程概览",
    language: "语言 / Language",
    hero:
      "双语留学人格测评平台：确定性 81 型评分、动态像素画像、服务端权限控制。",
    sample: "查看示例结果",
    tryTest: "尝试极速测试",
    github: "查看 GitHub",
    overview: "工程概览",
    footer: "只读工程导览 · 示例结果无需登录，也无需完成问卷。",
    metrics: [
      ["81", "人格类型"],
      ["24", "人格题目"],
      ["4", "留学状态题"],
      ["28", "极速测试屏幕"],
      ["162", "画像组合"],
      ["491", "自动化测试"],
    ],
    cards: [
      ["确定性评分", "无需运行时 LLM，相同输入产生相同结果。", "/src/domain/scoring/score.ts"],
      ["结果会话", "服务端生成结果、绑定匿名访客、到期失效。", "/src/server/result-sessions/service.ts"],
      ["权益边界", "结果内容与画像由服务端权限控制。", "/src/server/result-assets/handler.ts"],
      ["画像合成", "从类型化素材动态合成像素画像。", "/src/server/favorite-eight-portrait-compositor.ts"],
    ],
  },
  en: {
    title: "ROAMTYPE",
    home: "Back to engineering overview",
    language: "Language / 语言",
    hero:
      "A bilingual study-abroad personality platform with deterministic 81-type scoring, dynamic pixel portraits, and server-side access control.",
    sample: "View sample result",
    tryTest: "Try Quick Test",
    github: "View GitHub",
    overview: "Engineering overview",
    footer: "Read-only engineering tour · sample result needs no login or questionnaire.",
    metrics: [
      ["81", "personality types"],
      ["24", "personality questions"],
      ["4", "Study Abroad State questions"],
      ["28", "Quick Test screens"],
      ["162", "portrait combinations"],
      ["491", "automated tests"],
    ],
    cards: [
      ["Deterministic scoring", "No runtime LLM; identical input produces identical output.", "/src/domain/scoring/score.ts"],
      ["Result sessions", "Server-generated results bound to anonymous visitors with expiry.", "/src/server/result-sessions/service.ts"],
      ["Entitlement boundary", "Result content and assets are server-gated.", "/src/server/result-assets/handler.ts"],
      ["Portrait compositor", "Pixel portraits composed from typed assets at runtime.", "/src/server/favorite-eight-portrait-compositor.ts"],
    ],
  },
} as const;

export default async function RecruiterPage({
  searchParams,
}: Readonly<{
  searchParams: Promise<{ lang?: string }>;
}>) {
  const { lang } = await searchParams;
  const locale = lang === "en" ? "en" : "zhCN";
  const content = copy[locale];
  const langParam = locale === "en" ? "en" : "zh-CN";

  return (
    <main className="recruiter-shell" lang={locale === "en" ? "en" : "zh-CN"}>
      <header className="site-header recruiter-header">
        <Link className="brand" href="/recruiter" aria-label={content.home}>
          <BrandMark />
          <span>ROAMTYPE</span>
        </Link>
        <div className="locale-switch" aria-label={content.language}>
          <Link
            aria-current={locale === "zhCN" ? "page" : undefined}
            href="/recruiter?lang=zh-CN"
          >
            中文
          </Link>
          <span aria-hidden="true">/</span>
          <Link
            aria-current={locale === "en" ? "page" : undefined}
            href="/recruiter?lang=en"
          >
            EN
          </Link>
        </div>
      </header>
      <section className="recruiter-hero">
        <div>
          <h1>{content.title}</h1>
          <p>{content.hero}</p>
          <div className="recruiter-actions">
            <Link href={`/recruiter/sample-result?lang=${langParam}`}>
              {content.sample}
            </Link>
            <Link href={`/assessment?lang=${langParam}`}>{content.tryTest}</Link>
            <Link href="https://github.com/JiaTianyuan/study-abroad-personality-platform">
              {content.github}
            </Link>
            <Link href="https://github.com/JiaTianyuan/study-abroad-personality-platform/blob/main/docs/ARCHITECTURE.md">
              {content.overview}
            </Link>
          </div>
        </div>
        <div className="recruiter-metrics">
          {content.metrics.map(([value, label]) => (
            <div key={label}>
              <strong>{value}</strong>
              <span>{label}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="recruiter-grid">
        {content.cards.map(([title, body, source]) => (
          <article className="recruiter-card" key={title}>
            <h2>{title}</h2>
            <p>{body}</p>
            <a href={`https://github.com/JiaTianyuan/study-abroad-personality-platform/blob/main${source}`}>
              {source}
            </a>
          </article>
        ))}
      </section>
      <footer className="recruiter-footer">{content.footer}</footer>
    </main>
  );
}
