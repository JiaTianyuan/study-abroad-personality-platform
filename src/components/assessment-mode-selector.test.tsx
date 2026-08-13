import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { AssessmentModeSelector } from "./assessment-mode-selector";

describe("Quick-only landing assessment CTA", () => {
  it.each([["zhCN", "极速测试", "zh-CN"], ["en", "Quick Test", "en"]] as const)(
    "renders one %s Quick entry point", (locale, label, lang) => {
      const html = renderToStaticMarkup(<AssessmentModeSelector locale={locale} />);
      expect(html).toContain(label);
      expect(html).toContain(`href="/assessment?lang=${lang}"`);
      expect(html.match(/<a /g)).toHaveLength(1);
      expect(html).not.toMatch(/Advanced|进阶|40题|40 questions/);
    },
  );
});
