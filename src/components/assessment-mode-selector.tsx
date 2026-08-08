"use client";

import Link from "next/link";
import { useState } from "react";

import { assessmentHref } from "../features/assessment/flow";

export type LandingLocale = "en" | "zhCN";

const modeCopy = {
  en: {
    prompt: "Choose a test to discover your study-abroad personality.",
    quick: "Quick Test",
    quickMeta: "28 questions · Available now",
    advanced: "Advanced Test",
    advancedMeta: "Coming soon",
    advancedStatus: "Advanced Test is coming soon.",
  },
  zhCN: {
    prompt: "选择一个测试你的留学人格吧！",
    quick: "极速测试",
    quickMeta: "28题 · 现在可测",
    advanced: "进阶测试",
    advancedMeta: "即将开放",
    advancedStatus: "进阶测试正在准备中。",
  },
} as const;

export function advancedStatusFor(
  locale: LandingLocale,
  hasInteracted: boolean,
): string {
  return hasInteracted ? modeCopy[locale].advancedStatus : "";
}

export function AssessmentModeSelector({
  locale,
}: Readonly<{ locale: LandingLocale }>) {
  const [showAdvancedStatus, setShowAdvancedStatus] = useState(false);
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
        <button
          className="mode-choice mode-choice--advanced"
          type="button"
          aria-describedby="advanced-mode-availability advanced-mode-status"
          aria-controls="advanced-mode-status"
          onClick={() => setShowAdvancedStatus(true)}
        >
          <strong>{content.advanced}</strong>
          <span id="advanced-mode-availability">{content.advancedMeta}</span>
          <span className="mode-choice__lock" aria-hidden="true">•••</span>
        </button>
      </div>
      <p
        className="mode-selector__status"
        id="advanced-mode-status"
        role="status"
        aria-live="polite"
        aria-atomic="true"
      >
        {advancedStatusFor(locale, showAdvancedStatus)}
      </p>
    </section>
  );
}
