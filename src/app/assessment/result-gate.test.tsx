import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createRef } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { getPublicStateTeaser } from "../../content/results/state-content/public";
import { getLockedStateReveal } from "../../content/results/state-content/restricted-index";
import { createStudyAbroadStateSnapshot } from "../../domain/study-abroad-state";
import { ResultGate } from "./result-gate";

const state = createStudyAbroadStateSnapshot({
  stage: "pre-abroad",
  primaryFocus: "language-communication",
  secondaryFocus: null,
  activityPhase: "preparing",
});

function render(locale: "en" | "zhCN" = "zhCN"): string {
  return renderToStaticMarkup(
    <ResultGate
      locale={locale}
      mode="quick"
      state={state}
      headingRef={createRef()}
    />,
  );
}

describe("Result Gate V1", () => {
  it("starts directly with the Chinese deterministic public teaser", () => {
    const html = render();
    const teaser = getPublicStateTeaser(state.stage, state.primaryFocus);

    expect(html).toContain("你此刻的留学生活");
    expect(html).toContain(teaser.teaserHook.zhCN);
    expect(html).toContain("你的留学人格已经生成");
    expect(html).not.toContain("测完了。你的结果已经准备好了。");
    expect(html).not.toContain("先给你看一点。");
    expect(html).not.toContain("这份密封结果里有什么");
  });

  it("removes the large intro and duplicated summary in both languages", () => {
    const chinese = render("zhCN");
    const english = render("en");
    const teaser = getPublicStateTeaser(state.stage, state.primaryFocus);

    expect(chinese).toContain(teaser.teaserHook.zhCN);
    expect(english).toContain(teaser.teaserHook.en);
    expect(chinese).toContain("81 TYPES");
    expect(english).toContain("81 TYPES");
    expect(english).toContain("Your life right now");
    expect(english).toContain(
      "Your study-abroad personality is ready.",
    );
    expect(chinese).toContain('aria-label="结果页导航"');
    expect(english).toContain('aria-label="Result navigation"');
    expect(english).not.toContain("You're done. Your result is ready.");
    expect(english).not.toContain("Here's a small preview.");
    expect(english).not.toContain("Inside your sealed result");
  });

  it("keeps exactly the teaser, locked silhouette, and unlock product sections", () => {
    const html = render();

    expect(html.match(/class="result-gate__teaser"/g)).toHaveLength(1);
    expect(html.match(/class="locked-personality"/g)).toHaveLength(1);
    expect(html.match(/class="unlock-selection"/g)).toHaveLength(1);
    expect(html).not.toContain("locked-index");
    expect(html).not.toContain("locked-state");
  });

  it("renders the public hook without its paired restricted continuation", () => {
    const html = render();
    const teaser = getPublicStateTeaser(state.stage, state.primaryFocus);
    const restricted = getLockedStateReveal(state.stage, state.primaryFocus);

    expect(html).toContain(teaser.teaserHook.zhCN);
    expect(html).not.toContain(restricted.lockedReveal.zhCN);
    expect(html).not.toContain(restricted.lockedReveal.en);
  });

  it("contains no actual identity, avatar, full result, or payment integration", () => {
    const html = render();

    expect(html).not.toMatch(/\b[NBD][WXZ][GKL][CRU]\b/);
    expect(html).not.toContain("NWGC");
    expect(html).not.toContain("人形留学项目经理");
    expect(html).not.toContain("The Groupchat General");
    expect(html).not.toMatch(/<img|<picture|<canvas/);
    expect(html).not.toContain("你的本命八大件");
    expect(html).not.toContain("现实生活里的你");
    expect(html).not.toContain("你的超能力");
    expect(html).not.toContain("你的一天");
    expect(html).not.toContain("+¥2.00");
    expect(html).not.toContain("解锁完整结果");
    expect(html).toContain("¥2.99");
    expect(html).not.toMatch(/支付成功|payment successful|payment complete/i);
    expect(html).not.toMatch(/data-payment|立即支付|buy now|checkout/i);
  });

  it("uses a moderately dense, layered pixel placeholder", () => {
    const html = render();
    const pixels = html.match(/pixel-silhouette__pixel /g) ?? [];

    expect(pixels.length).toBeGreaterThanOrEqual(60);
    expect(html).toContain("pixel-silhouette__pixel--o");
    expect(html).toContain("pixel-silhouette__pixel--f");
    expect(html).toContain("pixel-silhouette__pixel--h");
    expect(html).toContain("pixel-silhouette__pixel--d");
  });

  it("keeps production imports on the direct public teaser boundary", () => {
    const directory = dirname(fileURLToPath(import.meta.url));
    const source = readFileSync(join(directory, "result-gate.tsx"), "utf8");

    expect(source).toContain("state-content/public");
    expect(source).not.toMatch(/restricted|premium|result-content\/index/);
    expect(source).not.toMatch(/getResultByCode|ResultIdentity|publicAvatarAssetReference/);
  });

  it("contains no obsolete development-preview intermediate control", () => {
    const html = render();

    expect(html).not.toContain("开发体验模式");
    expect(html).not.toContain("DEV Preview — Unlock Full Result");
    expect(html).not.toContain("开发模式：免费体验完整结果");
    expect(html).not.toContain("人形留学项目经理");
    expect(html).not.toContain("The Groupchat General");
  });

  it("is reached only through an opaque persistent result route", () => {
    const directory = dirname(fileURLToPath(import.meta.url));
    const experience = readFileSync(
      join(directory, "assessment-experience.tsx"),
      "utf8",
    );

    expect(experience).toContain('fetch("/api/result-sessions"');
    expect(experience).toContain("router.push(`/result/${payload.resultSessionId}");
    expect(experience).not.toContain("<ResultGate");
    expect(experience).not.toMatch(/scoreAssessment|typeCode|completion[.]personality/);
  });
});
