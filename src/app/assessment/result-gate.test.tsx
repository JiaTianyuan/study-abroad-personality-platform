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
    <ResultGate locale={locale} state={state} headingRef={createRef()} />,
  );
}

describe("Result Gate V1", () => {
  it("renders the Chinese result-ready gate and deterministic public teaser", () => {
    const html = render();
    const teaser = getPublicStateTeaser(state.stage, state.primaryFocus);

    expect(html).toContain("测完了。你的结果已经准备好了。");
    expect(html).toContain(teaser.teaserHook.zhCN);
    expect(html).toContain("人格结果已生成");
  });

  it("switches copy without changing the selected State teaser record", () => {
    const chinese = render("zhCN");
    const english = render("en");
    const teaser = getPublicStateTeaser(state.stage, state.primaryFocus);

    expect(chinese).toContain(teaser.teaserHook.zhCN);
    expect(english).toContain(teaser.teaserHook.en);
    expect(chinese).toContain("81 TYPES");
    expect(english).toContain("81 TYPES");
  });

  it("renders the public hook without its paired restricted continuation", () => {
    const html = render();
    const teaser = getPublicStateTeaser(state.stage, state.primaryFocus);
    const restricted = getLockedStateReveal(state.stage, state.primaryFocus);

    expect(html).toContain(teaser.teaserHook.zhCN);
    expect(html).not.toContain(restricted.lockedReveal.zhCN);
    expect(html).not.toContain(restricted.lockedReveal.en);
  });

  it("contains no identity, actual avatar, price, or active payment action", () => {
    const html = render();

    expect(html).not.toMatch(/typeCode|personality code|人格代码/i);
    expect(html).not.toMatch(/<img|<picture|<canvas/);
    expect(html).not.toMatch(/¥|￥|\$\d|\d+\.\d{2}/);
    expect(html).not.toMatch(/立即支付|buy now|checkout|\bpay\b/i);
    expect(html).not.toMatch(/<form|data-payment|立即支付|buy now|checkout/i);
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

  it("is the only completion UI reached by the assessment experience", () => {
    const directory = dirname(fileURLToPath(import.meta.url));
    const experience = readFileSync(
      join(directory, "assessment-experience.tsx"),
      "utf8",
    );

    expect(experience).toContain('session.step.kind === "complete" && session.completion');
    expect(experience).toContain("<ResultGate");
    expect(experience).toContain("state={session.completion.studyAbroadState}");
    expect(experience).not.toContain("completion.personality");
  });
});
