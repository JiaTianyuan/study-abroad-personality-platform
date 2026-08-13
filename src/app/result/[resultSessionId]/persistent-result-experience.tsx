"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";

import { BrandMark } from "../../../components/brand-mark";
import type { PublicResultPayload } from "../../../domain/result-delivery/contract";
import type { DevelopmentPreviewResultPayload } from "../../../domain/result-delivery/full-experience";
import type { AssessmentLocale } from "../../../features/assessment/flow";
import { FullResultExperience } from "../../assessment/full-result-experience";
import { PersonalityRevealExperience } from "../../assessment/personality-reveal-experience";
import type { PersonalityRevealPayload } from "../../assessment/personality-reveal-payload";
import { ResultGate } from "../../assessment/result-gate";

export function PersistentResultExperience({
  initialLocale, publicResult, devResult, devEntitlement,
}: Readonly<{
  initialLocale: AssessmentLocale;
  publicResult: PublicResultPayload;
  devResult: DevelopmentPreviewResultPayload | PersonalityRevealPayload | null;
  devEntitlement: "free" | "reveal" | "full";
}>) {
  const [locale, setLocale] = useState(initialLocale);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const router = useRouter();
  const homeLabel = locale === "en" ? "ROAMTYPE home" : "ROAMTYPE 首页";

  function selectLocale(next: AssessmentLocale) {
    setLocale(next);
    document.documentElement.lang = next === "en" ? "en" : "zh-CN";
    router.replace(`/result/${publicResult.resultSessionId}?lang=${next === "en" ? "en" : "zh-CN"}`, { scroll: false });
  }

  return (
    <main className="assessment-shell" lang={locale === "en" ? "en" : "zh-CN"}>
      <header className="assessment-header">
        <Link className="brand" href="/" aria-label={homeLabel}><BrandMark /><span>ROAMTYPE</span></Link>
        <div className="assessment-header__tools">
          <div className="locale-switch" aria-label="Language / 语言">
            <button type="button" aria-pressed={locale === "zhCN"} onClick={() => selectLocale("zhCN")}>中文</button>
            <span aria-hidden="true">/</span>
            <button type="button" aria-pressed={locale === "en"} onClick={() => selectLocale("en")}>EN</button>
          </div>
        </div>
      </header>
      <div className="assessment-workspace assessment-workspace--result">
        {devResult && devEntitlement === "full" ? (
          <FullResultExperience locale={locale} payload={devResult as DevelopmentPreviewResultPayload} />
        ) : devResult && devEntitlement === "reveal" ? (
          <PersonalityRevealExperience locale={locale} payload={devResult as PersonalityRevealPayload} />
        ) : (
          <ResultGate
            locale={locale}
            mode={publicResult.assessmentMode}
            stateTeaser={publicResult.stateTeaser}
            headingRef={headingRef}
          />
        )}
      </div>
    </main>
  );
}
