import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { AssessmentModeSelector } from "./assessment-mode-selector";

describe("Rule 34 landing assessment selector", () => {
  it("renders the exact Chinese prompt and both canonical mode labels", () => {
    const html = renderToStaticMarkup(<AssessmentModeSelector locale="zhCN" />);

    expect(html).toContain("选择一个测试你的留学人格吧！");
    expect(html).toContain("极速测试");
    expect(html).toContain("进阶测试");
    expect(html).toContain("28题 · 现在可测");
    expect(html).toContain("40题 · 现在可测");
    expect(html).not.toContain("即将开放");
  });

  it("renders the English prompt and both canonical mode labels", () => {
    const html = renderToStaticMarkup(<AssessmentModeSelector locale="en" />);

    expect(html).toContain("Choose a test to discover your study-abroad personality.");
    expect(html).toContain("Quick Test");
    expect(html).toContain("Advanced Test");
    expect(html).toContain("28 questions · Available now");
    expect(html).toContain("40 questions · Available now");
    expect(html).not.toContain("Coming soon");
  });

  it("routes both modes into the existing assessment and preserves Chinese", () => {
    const chinese = renderToStaticMarkup(<AssessmentModeSelector locale="zhCN" />);

    expect(chinese).toContain('href="/assessment?mode=quick&amp;lang=zh-CN"');
    expect(chinese).toContain('href="/assessment?mode=advanced&amp;lang=zh-CN"');
    expect(chinese.match(/href="\/assessment/g)).toHaveLength(2);
  });

  it("routes both modes into the existing assessment and preserves English", () => {
    const english = renderToStaticMarkup(<AssessmentModeSelector locale="en" />);

    expect(english).toContain('href="/assessment?mode=quick&amp;lang=en"');
    expect(english).toContain('href="/assessment?mode=advanced&amp;lang=en"');
    expect(english.match(/href="\/assessment/g)).toHaveLength(2);
  });

  it("exposes both choices as links without obsolete unavailable semantics", () => {
    const html = renderToStaticMarkup(<AssessmentModeSelector locale="zhCN" />);

    expect(html.match(/<a /g)).toHaveLength(2);
    expect(html).not.toContain("aria-describedby");
    expect(html).not.toContain("aria-controls");
    expect(html).not.toContain('role="status"');
    expect(html).not.toContain("aria-live");
  });
});
