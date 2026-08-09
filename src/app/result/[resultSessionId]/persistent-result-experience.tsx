"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";

import { BrandMark } from "../../../components/brand-mark";
import type { PublicResultPayload } from "../../../domain/result-delivery/contract";
import type { AssessmentLocale } from "../../../features/assessment/flow";
import { ResultGate } from "../../assessment/result-gate";

export function PersistentResultExperience({
  initialLocale, publicResult, devResultPreviewEnabled,
}: Readonly<{
  initialLocale: AssessmentLocale;
  publicResult: PublicResultPayload;
  devResultPreviewEnabled: boolean;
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
        <ResultGate
          locale={locale}
          mode={publicResult.assessmentMode}
          stateTeaser={publicResult.stateTeaser}
          resultSessionId={publicResult.resultSessionId}
          devResultPreviewEnabled={devResultPreviewEnabled}
          headingRef={headingRef}
        />
      </div>
    </main>
  );
}
