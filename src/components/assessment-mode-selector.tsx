import Link from "next/link";

import { assessmentHref } from "../features/assessment/flow";

export type LandingLocale = "en" | "zhCN";

const modeCopy = {
  en: {
    prompt: "Discover your study-abroad personality in one quick test.",
    quick: "Quick Test",
    quickMeta: "28 questions · Available now",
  },
  zhCN: {
    prompt: "用一次极速测试发现你的留学人格！",
    quick: "极速测试",
    quickMeta: "28题 · 现在可测",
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
        <Link className="mode-choice mode-choice--quick" href={assessmentHref(locale)}>
          <strong>{content.quick}</strong>
          <span>{content.quickMeta}</span>
          <span className="mode-choice__arrow" aria-hidden="true">↗</span>
        </Link>
      </div>
    </section>
  );
}
