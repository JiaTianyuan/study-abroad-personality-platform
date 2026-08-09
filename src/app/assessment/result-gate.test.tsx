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
import type { ResultSessionId } from "../../domain/result-delivery/contract";

const resultSessionId = "018f47a2-91ab-7abc-8def-1234567890ab" as ResultSessionId;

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
      avatarPresentation="masculine"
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
    expect(html).toContain("人格结果已生成，快去解锁吧！");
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
      "Your personality result is ready — unlock it to see more.",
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

  it("contains no identity, actual avatar, or active payment integration", () => {
    const html = render();

    expect(html).not.toMatch(/typeCode|personality code|人格代码/i);
    expect(html).not.toMatch(/<img|<picture|<canvas/);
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

  it("keeps the development control absent by default", () => {
    const html = render();

    expect(html).not.toContain("开发体验模式");
    expect(html).not.toContain("DEV Preview — Unlock Full Result");
    expect(html).not.toContain("人形留学项目经理");
    expect(html).not.toContain("The Groupchat General");
  });

  it("shows a clearly separated development control only when server-enabled", () => {
    const chinese = renderToStaticMarkup(
      <ResultGate
        locale="zhCN"
        mode="quick"
        state={state}
        avatarPresentation="feminine"
        resultSessionId={resultSessionId}
        devResultPreviewEnabled
        headingRef={createRef()}
      />,
    );
    const english = renderToStaticMarkup(
      <ResultGate
        locale="en"
        mode="advanced"
        state={state}
        avatarPresentation="masculine"
        resultSessionId={resultSessionId}
        devResultPreviewEnabled
        headingRef={createRef()}
      />,
    );

    expect(chinese).toContain("开发体验模式");
    expect(chinese).toContain("开发模式：免费体验完整结果");
    expect(chinese).toContain(
      "当前开发预览固定展示 NWGC，不代表本次测试的真实评分结果。",
    );
    expect(english).toContain("DEV Preview — Unlock Full Result");
    expect(english).toContain(
      "This development preview is fixed to NWGC and does not represent the actual scored result of this assessment.",
    );
    expect(chinese).not.toContain("人形留学项目经理");
    expect(english).not.toContain("The Groupchat General");
  });

  it("is reached only through an opaque persistent result route", () => {
    const directory = dirname(fileURLToPath(import.meta.url));
    const experience = readFileSync(
      join(directory, "assessment-experience.tsx"),
      "utf8",
    );

    expect(experience).toContain('fetch("/api/result-sessions"');
    expect(experience).toContain("window.location.assign(`/result/${payload.resultSessionId}");
    expect(experience).not.toContain("<ResultGate");
    expect(experience).not.toMatch(/scoreAssessment|typeCode|completion[.]personality/);
  });
});
