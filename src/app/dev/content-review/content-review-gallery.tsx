"use client";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";

import {
  REVIEW_STATUSES,
  type ReviewPersonality,
  type ReviewStatus,
} from "./types";

const STORAGE_KEY = "roamtype:dev-content-review:v1";
type Filter = "all" | "unreviewed" | "pass" | "copy" | "art";

const FILTERS: readonly Readonly<{ id: Filter; label: string }>[] = [
  { id: "all", label: "全部" },
  { id: "unreviewed", label: "未审" },
  { id: "pass", label: "通过" },
  { id: "copy", label: "文案问题" },
  { id: "art", label: "美术问题" },
];

function matchesFilter(status: ReviewStatus, filter: Filter): boolean {
  if (filter === "all") return true;
  if (filter === "unreviewed") return status === "UNREVIEWED";
  if (filter === "pass") return status === "PASS";
  if (filter === "copy") return status === "NEEDS COPY REVIEW" || status === "NEEDS BOTH";
  return status === "NEEDS ART REVIEW" || status === "NEEDS BOTH";
}

function AssetImage({ src, alt }: Readonly<{ src: string; alt: string }>) {
  return <Image src={src} alt={alt} width={144} height={144} unoptimized loading="lazy" />;
}

export function ContentReviewGallery({
  personalities,
}: Readonly<{ personalities: readonly ReviewPersonality[] }>) {
  const [statuses, setStatuses] = useState<Record<string, ReviewStatus>>({});
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const [selectedCode, setSelectedCode] = useState<string | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const stored = window.localStorage.getItem(STORAGE_KEY);
        if (stored) setStatuses(JSON.parse(stored) as Record<string, ReviewStatus>);
      } catch {
        // Review state is optional and must never prevent the QA page from loading.
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const setStatus = (code: string, status: ReviewStatus) => {
    setStatuses((current) => {
      const next = { ...current, [code]: status };
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // The in-memory review status remains usable when storage is unavailable.
      }
      return next;
    });
  };

  const visible = useMemo(() => {
    const needle = query.trim().toLocaleLowerCase();
    return personalities.filter((personality) => {
      const status = statuses[personality.code] ?? "UNREVIEWED";
      const matchesSearch =
        needle === "" ||
        personality.code.toLocaleLowerCase().includes(needle) ||
        personality.name.zhCN.toLocaleLowerCase().includes(needle) ||
        personality.name.en.toLocaleLowerCase().includes(needle);
      return matchesSearch && matchesFilter(status, filter);
    });
  }, [filter, personalities, query, statuses]);

  const selected = personalities.find(({ code }) => code === selectedCode) ?? null;

  return (
    <main className="content-review">
      <header className="content-review__header">
        <div>
          <p>LOCAL DEVELOPMENT ONLY</p>
          <h1>ROAMTYPE 内容与动态画像审阅</h1>
          <span>81 型 · 162 种呈现 · 中心为原 V3 head · 外围为明确标注的代表性八大件 QA profile</span>
        </div>
        <strong>{visible.length} / {personalities.length}</strong>
      </header>

      <div className="content-review__toolbar">
        <label>
          <span>搜索代码 / 中文名 / English name</span>
          <input value={query} onChange={(event) => setQuery(event.target.value)} type="search" />
        </label>
        <div className="content-review__filters" aria-label="审阅筛选">
          {FILTERS.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={filter === item.id}
              onClick={() => setFilter(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <section className="content-review__grid" aria-label="81 型人格审阅列表">
        {visible.map((personality) => {
          const status = statuses[personality.code] ?? "UNREVIEWED";
          return (
            <article className="review-card" key={personality.code} data-status={status}>
              <button
                className="review-card__open"
                type="button"
                onClick={() => setSelectedCode(personality.code)}
                aria-label={`查看 ${personality.code} ${personality.name.zhCN}`}
              >
                <span className="review-card__code">{personality.code}</span>
                <strong>{personality.name.zhCN}</strong>
                <small>{personality.name.en}</small>
                <div className="review-card__assets">
                  {personality.assets.flatMap((set) => [
                    <figure key={`${set.presentation}-portrait`}>
                      <AssetImage src={set.portrait.src} alt={`${personality.code} ${set.presentation} portrait`} />
                      <figcaption>{set.presentation === "masculine" ? "男像 + 代表八大件" : "女像 + 代表八大件"}</figcaption>
                    </figure>,
                    <figure key={`${set.presentation}-perler`}>
                      <AssetImage src={set.perlerPng.src} alt={`${personality.code} ${set.presentation} Perler`} />
                      <figcaption>{set.presentation === "masculine" ? "男豆" : "女豆"}</figcaption>
                    </figure>,
                  ])}
                </div>
              </button>
              {personality.issues.length > 0 ? (
                <p className="review-card__issue">MISSING: {personality.issues.join(" · ")}</p>
              ) : null}
              <label className="review-card__status">
                <span>状态</span>
                <select value={status} onChange={(event) => setStatus(personality.code, event.target.value as ReviewStatus)}>
                  {REVIEW_STATUSES.map((option) => <option key={option}>{option}</option>)}
                </select>
              </label>
            </article>
          );
        })}
      </section>

      {selected ? (
        <div className="review-detail" role="dialog" aria-modal="true" aria-labelledby="review-detail-title">
          <button className="review-detail__backdrop" type="button" onClick={() => setSelectedCode(null)} aria-label="关闭详情" />
          <article className="review-detail__panel">
            <header>
              <div>
                <span>{selected.code} · {selected.version} · {selected.editorialStatus}</span>
                <h2 id="review-detail-title">{selected.name.zhCN} / {selected.name.en}</h2>
              </div>
              <button type="button" onClick={() => setSelectedCode(null)}>关闭</button>
            </header>

            <section><h3>Identity</h3><Bilingual heading={selected.identity.tagline} body={selected.identity.description} /></section>
            <section><h3>Four-style interaction</h3>{selected.fourStyleInteraction.map((item) => <Bilingual key={item.letter} label={item.letter} heading={item.heading} body={item.body} />)}</section>
            <section><h3>Four Familiar Scenes ({selected.familiarScenes.length})</h3>{selected.familiarScenes.map((item, index) => <Bilingual key={item.heading.en} label={`0${index + 1}`} heading={item.heading} body={item.body} />)}</section>
            <section><h3>Superpower With Fine Print</h3><Bilingual heading={selected.superpower.heading} body={selected.superpower.intro} />{selected.superpower.items.map((item) => <Bilingual key={item.heading.en} heading={item.heading} body={item.body} finePrint={item.finePrint} />)}</section>
            <section><h3>Day in Life</h3><p>{selected.dayInLife.heading.zhCN} / {selected.dayInLife.heading.en}</p>{selected.dayInLife.moments.map((item) => <Bilingual key={item.daypart} label={item.daypart} heading={item.heading} body={item.body} />)}</section>
            <section className="review-detail__elements"><h3>Representative Favorite Eight profile — gallery QA only</h3><p>每个 code 使用固定开发 seed 生成代表性外围组合；真实用户结果始终使用其 Result Session 存储的 actual profile。</p></section>
            <section className="review-detail__assets"><h3>Unchanged V3 center + representative Favorite Eight / Historical Perler</h3>{selected.assets.map((set) => <article key={set.presentation}><h4>{set.presentation}</h4><div><figure><AssetImage src={set.portrait.src} alt={`${selected.code} ${set.presentation} V3 center with representative Favorite Eight`} /><figcaption>96×96 → 960×960<br />dynamic gallery composition</figcaption></figure><figure><AssetImage src={set.perlerPrintablePng.src} alt={`${selected.code} ${set.presentation} printable historical V3 Perler`} /><figcaption>historical printable {set.perlerJson.grid}<br />{set.perlerPrintablePng.repositoryPath}</figcaption></figure></div><details><summary>MARD legend / counts</summary><p>Total {set.perlerJson.totalBeads} · H13 {set.perlerJson.backgroundBeadCount} · non-background {set.perlerJson.nonBackgroundBeadCount}</p><ul>{set.perlerJson.legend.map((item) => <li key={item.mardCode}><i style={{ backgroundColor: item.hex }} /> <code>{item.mardCode}</code> {item.beadCount}</li>)}</ul><small>{set.perlerJson.repositoryPath}</small></details></article>)}</section>
          </article>
        </div>
      ) : null}
    </main>
  );
}

function Bilingual({
  label,
  heading,
  body,
  finePrint,
}: Readonly<{
  label?: string;
  heading: Readonly<{ zhCN: string; en: string }>;
  body: Readonly<{ zhCN: string; en: string }>;
  finePrint?: Readonly<{ zhCN: string; en: string }>;
}>) {
  return (
    <article className={label ? "bilingual-copy" : "bilingual-copy bilingual-copy--unlabeled"}>
      {label ? <span>{label}</span> : null}
      <div><h4>{heading.zhCN}</h4><p>{body.zhCN}</p>{finePrint ? <small>{finePrint.zhCN}</small> : null}</div>
      <div lang="en"><h4>{heading.en}</h4><p>{body.en}</p>{finePrint ? <small>{finePrint.en}</small> : null}</div>
    </article>
  );
}
