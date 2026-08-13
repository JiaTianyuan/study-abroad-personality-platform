"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";

import { BrandMark } from "../../../components/brand-mark";
import type { PublicResultPayload } from "../../../domain/result-delivery/contract";
import type { FullResultExperiencePayload } from "../../../domain/result-delivery/full-experience";
import type { AssessmentLocale } from "../../../features/assessment/flow";
import { FullResultExperience } from "../../assessment/full-result-experience";

export function PersistentResultExperience({
  initialLocale, publicResult, fullResult,
}: Readonly<{
  initialLocale: AssessmentLocale;
  publicResult: PublicResultPayload;
  fullResult: FullResultExperiencePayload | null;
}>) {
  const [locale, setLocale] = useState(initialLocale);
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
        {fullResult ? (
          <FullResultExperience locale={locale} payload={fullResult} />
        ) : (
          <section className="assessment-card" aria-labelledby="result-unavailable-title">
            <h1 id="result-unavailable-title">
              {locale === "en" ? "Result unavailable" : "结果暂时不可用"}
            </h1>
            <p>
              {locale === "en"
                ? "Your result could not be rendered. Please retry the assessment."
                : "结果暂时无法显示，请重新完成测试。"}
            </p>
          </section>
        )}
      </div>
    </main>
  );
}
