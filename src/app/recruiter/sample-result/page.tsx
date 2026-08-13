import Link from "next/link";

import { FullResultExperience } from "../../assessment/full-result-experience";
import { recruiterSampleResultPayload } from "../../../server/recruiter-sample";
import "../recruiter.css";

export const dynamic = "force-dynamic";

const copy = {
  zhCN: {
    back: "返回工程概览",
    label: "示例结果 · NWGC · 人形留学项目经理",
    language: "语言 / Language",
  },
  en: {
    back: "Back to engineering overview",
    label: "Sample result · NWGC · The Groupchat General",
    language: "Language / 语言",
  },
} as const;

export default async function RecruiterSampleResultPage({
  searchParams,
}: Readonly<{
  searchParams: Promise<{ lang?: string }>;
}>) {
  const { lang } = await searchParams;
  const locale = lang === "en" ? "en" : "zhCN";
  const content = copy[locale];
  const langParam = locale === "en" ? "en" : "zh-CN";
  const payload = recruiterSampleResultPayload();

  return (
    <main className="assessment-shell" lang={locale === "en" ? "en" : "zh-CN"}>
      <header className="assessment-header">
        <Link
          className="brand"
          href={`/recruiter?lang=${langParam}`}
          aria-label={content.back}
        >
          ROAMTYPE
        </Link>
        <div className="assessment-header__tools">
          <div className="locale-switch" aria-label={content.language}>
            <Link
              aria-current={locale === "zhCN" ? "page" : undefined}
              href="/recruiter/sample-result?lang=zh-CN"
            >
              中文
            </Link>
            <span aria-hidden="true">/</span>
            <Link
              aria-current={locale === "en" ? "page" : undefined}
              href="/recruiter/sample-result?lang=en"
            >
              EN
            </Link>
          </div>
        </div>
        <span className="recruiter-sample-label">{content.label}</span>
      </header>
      <div className="assessment-workspace assessment-workspace--result">
        <FullResultExperience locale={locale} payload={payload} />
      </div>
    </main>
  );
}
