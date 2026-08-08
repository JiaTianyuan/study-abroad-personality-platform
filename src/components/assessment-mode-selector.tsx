import Link from "next/link";

import { assessmentHref } from "../features/assessment/flow";

export type LandingLocale = "en" | "zhCN";

const modeCopy = {
  en: {
    prompt: "Choose a test to discover your study-abroad personality.",
    quick: "Quick Test",
    quickMeta: "28 questions · Available now",
    advanced: "Advanced Test",
    advancedMeta: "40 questions · Available now",
  },
  zhCN: {
    prompt: "选择一个测试你的留学人格吧！",
    quick: "极速测试",
    quickMeta: "28题 · 现在可测",
    advanced: "进阶测试",
    advancedMeta: "40题 · 现在可测",
  },
} as const;

export function AssessmentModeSelector({
  locale,
}: Readonly<{ locale: LandingLocale }>) {
  const content = modeCopy[locale];

  return (
    <section className="mode-selector" aria-labelledby="mode-selector-prompt">
      <p className="mode-selector__prompt" id="mode-selector-prompt">
        {content.prompt}
      </p>
      <div className="mode-selector__choices">
        <Link className="mode-choice mode-choice--quick" href={assessmentHref(locale, "quick")}>
          <strong>{content.quick}</strong>
          <span>{content.quickMeta}</span>
          <span className="mode-choice__arrow" aria-hidden="true">↗</span>
        </Link>
        <Link
          className="mode-choice mode-choice--advanced"
          href={assessmentHref(locale, "advanced")}
        >
          <strong>{content.advanced}</strong>
          <span>{content.advancedMeta}</span>
          <span className="mode-choice__arrow" aria-hidden="true">↗</span>
        </Link>
      </div>
    </section>
  );
}
