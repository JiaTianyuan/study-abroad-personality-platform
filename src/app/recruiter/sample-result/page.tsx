import Link from "next/link";

import { FullResultExperience } from "../../assessment/full-result-experience";
import { recruiterSampleResultPayload } from "../../../server/recruiter-sample";
import "../recruiter.css";

export const dynamic = "force-dynamic";

const copy = {
  zhCN: {
    back: "返回工程概览",
    label: "示例结果 · NWGC · 人形留学项目经理",
  },
  en: {
    back: "Back to engineering overview",
    label: "Sample result · NWGC · The Groupchat General",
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
  const payload = recruiterSampleResultPayload();

  return (
    <main className="assessment-shell" lang={locale === "en" ? "en" : "zh-CN"}>
      <header className="assessment-header">
        <Link className="brand" href="/recruiter" aria-label={content.back}>
          ROAMTYPE
        </Link>
        <span className="recruiter-sample-label">{content.label}</span>
      </header>
      <div className="assessment-workspace assessment-workspace--result">
        <FullResultExperience locale={locale} payload={payload} />
      </div>
    </main>
  );
}
