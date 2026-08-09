import Link from "next/link";
import { notFound } from "next/navigation";

import { BrandMark } from "../../../components/brand-mark";
import {
  LEGAL_DOCUMENTS,
  LEGAL_DOCUMENT_SLUGS,
  OPERATOR_INFORMATION_BLOCKER,
  isLegalDocumentSlug,
  type LegalLocale,
} from "../../../content/legal";
import "../legal.css";

export function generateStaticParams() {
  return LEGAL_DOCUMENT_SLUGS.map((document) => ({ document }));
}

export default async function LegalDocumentPage({
  params,
  searchParams,
}: Readonly<{
  params: Promise<{ document: string }>;
  searchParams: Promise<{ lang?: string }>;
}>) {
  const [{ document }, query] = await Promise.all([params, searchParams]);
  if (!isLegalDocumentSlug(document)) notFound();

  const locale: LegalLocale = query.lang === "en" ? "en" : "zhCN";
  const content = LEGAL_DOCUMENTS[document];
  const lang = locale === "en" ? "en" : "zh-CN";
  const homeLabel = locale === "en" ? "ROAMTYPE home" : "ROAMTYPE 首页";

  return (
    <main className="legal-shell" lang={lang}>
      <header className="legal-header">
        <Link className="brand" href="/" aria-label={homeLabel}>
          <BrandMark /><span>ROAMTYPE</span>
        </Link>
        <nav className="locale-switch" aria-label="Language / 语言">
          <Link aria-current={locale === "zhCN" ? "page" : undefined} href={`/legal/${document}?lang=zh-CN`}>中文</Link>
          <span aria-hidden="true">/</span>
          <Link aria-current={locale === "en" ? "page" : undefined} href={`/legal/${document}?lang=en`}>EN</Link>
        </nav>
      </header>

      <article className="legal-document">
        <p className="legal-document__eyebrow">
          {content.displayName?.[locale] ?? "ROAMTYPE / LEGAL DRAFT"}
        </p>
        <h1>{content.title[locale]}</h1>
        <p className="legal-document__summary">{content.summary[locale]}</p>
        <aside className="legal-blocker" role="note">
          <strong>{OPERATOR_INFORMATION_BLOCKER}</strong>
          <span>{locale === "en" ? "Internal pre-production safeguard — not the intended consumer-facing operator presentation. Before live payment or persistent personal-information processing, replace it with verified operator information and real customer-service, refund, and user-rights contact channels. Production payment and persistent processing must remain blocked while unresolved." : "内部预上线保障提示，并非最终面向消费者的运营者信息展示。启用生产支付或持久化个人信息处理前，必须替换为经核实的真实运营主体信息及真实可用的客服、退款和用户权利联系渠道；未解决前必须阻止生产支付与持久化处理。"}</span>
        </aside>
        {content.sections.map((item) => (
          <section key={item.heading.en}>
            <h2>{item.heading[locale]}</h2>
            {item.paragraphs.map((paragraph) => <p key={paragraph.en}>{paragraph[locale]}</p>)}
          </section>
        ))}
      </article>
    </main>
  );
}
