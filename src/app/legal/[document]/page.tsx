import Link from "next/link";
import { notFound } from "next/navigation";

import { BrandMark } from "../../../components/brand-mark";
import {
  LEGAL_DOCUMENTS,
  LEGAL_DOCUMENT_SLUGS,
  LEGAL_OPERATOR_CONTACT,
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
        <aside className="legal-operator" role="note">
          <strong>{locale === "en" ? "Operator" : "运营者"}: {LEGAL_OPERATOR_CONTACT.name}</strong>
          <span>
            {locale === "en"
              ? "Support, privacy and user-rights, digital-content and refund, and minors-related contact: "
              : "客服、隐私与用户权利、数字内容与退款及未成年人相关联系："}
            <a href={`mailto:${LEGAL_OPERATOR_CONTACT.email}`}>
              {LEGAL_OPERATOR_CONTACT.email}
            </a>
          </span>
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
