import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import {
  advancedStatusFor,
  AssessmentModeSelector,
} from "./assessment-mode-selector";

describe("Rule 34 landing assessment selector", () => {
  it("renders the exact Chinese prompt and both canonical mode labels", () => {
    const html = renderToStaticMarkup(<AssessmentModeSelector locale="zhCN" />);

    expect(html).toContain("选择一个测试你的留学人格吧！");
    expect(html).toContain("极速测试");
    expect(html).toContain("进阶测试");
    expect(html).toContain("即将开放");
    expect(html).not.toContain("进阶测试正在准备中。");
  });

  it("renders the English prompt and both canonical mode labels", () => {
    const html = renderToStaticMarkup(<AssessmentModeSelector locale="en" />);

    expect(html).toContain("Choose a test to discover your study-abroad personality.");
    expect(html).toContain("Quick Test");
    expect(html).toContain("Advanced Test");
    expect(html).toContain("Coming soon");
    expect(html).not.toContain("Advanced Test is coming soon.");
  });

  it("reveals the bilingual Advanced status only after interaction", () => {
    expect(advancedStatusFor("zhCN", false)).toBe("");
    expect(advancedStatusFor("en", false)).toBe("");
    expect(advancedStatusFor("zhCN", true)).toBe("进阶测试正在准备中。");
    expect(advancedStatusFor("en", true)).toBe("Advanced Test is coming soon.");
  });

  it("routes only Quick into the existing assessment and preserves language", () => {
    const chinese = renderToStaticMarkup(<AssessmentModeSelector locale="zhCN" />);
    const english = renderToStaticMarkup(<AssessmentModeSelector locale="en" />);

    expect(chinese).toContain('href="/assessment?mode=quick&amp;lang=zh-CN"');
    expect(english).toContain('href="/assessment?mode=quick&amp;lang=en"');
    expect(chinese.match(/href="\/assessment/g)).toHaveLength(1);
    expect(english.match(/href="\/assessment/g)).toHaveLength(1);
  });

  it("keeps Advanced as an honest inline-status button, not a fake route", () => {
    const directory = dirname(fileURLToPath(import.meta.url));
    const source = readFileSync(join(directory, "assessment-mode-selector.tsx"), "utf8");

    expect(source).toContain("进阶测试正在准备中。");
    expect(source).toContain("Advanced Test is coming soon.");
    expect(source).toContain('className="mode-choice mode-choice--advanced"');
    expect(source).toContain('type="button"');
    expect(source).not.toMatch(/assessmentHref\(locale,\s*["']advanced["']/);
  });
});
