import Link from "next/link";
import { redirect } from "next/navigation";

import { LEGAL_OPERATOR_CONTACT } from "../../content/legal";
import { getSiteMode } from "../../server/site-mode";
import "../site-mode/site-mode.css";

export const metadata = {
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

const copy = {
  zhCN: {
    title: "ROAMTYPE 暂停服务中",
    body:
      "我们暂时关闭了新的测试和结果购买。已经发生的支付问题或结果访问问题仍可联系我们处理。",
    contact: "联系",
    legalLabel: "法律文件",
    legalLinks: [
      { href: "/legal/terms", label: "服务条款" },
      { href: "/legal/privacy", label: "隐私政策" },
      {
        href: "/legal/digital-content-refund",
        label: "数字内容交付与退款说明",
      },
      { href: "/legal/minors", label: "未成年人个人信息保护规则" },
    ],
  },
  en: {
    title: "ROAMTYPE is temporarily paused",
    body:
      "We have temporarily paused new assessments and result purchases. Existing payment or result-access issues can still be reported to us.",
    contact: "Contact",
    legalLabel: "Legal documents",
    legalLinks: [
      { href: "/legal/terms", label: "Terms of Service" },
      { href: "/legal/privacy", label: "Privacy Policy" },
      {
        href: "/legal/digital-content-refund",
        label: "Digital Content Delivery & Refund Notice",
      },
      {
        href: "/legal/minors",
        label: "Minors Personal Information Protection Rules",
      },
    ],
  },
} as const;

export default async function MaintenancePage({
  searchParams,
}: Readonly<{
  searchParams: Promise<{ lang?: string }>;
}>) {
  if (getSiteMode() !== "maintenance") redirect("/");
  const { lang } = await searchParams;
  const locale = lang === "en" ? "en" : "zhCN";
  const content = copy[locale];

  return (
    <main className="site-mode-shell" lang={locale === "en" ? "en" : "zh-CN"}>
      <section className="site-mode-card">
        <h1>{content.title}</h1>
        <p>{content.body}</p>
        <p>
          {content.contact}{" "}
          <a href={`mailto:${LEGAL_OPERATOR_CONTACT.email}`}>
            {LEGAL_OPERATOR_CONTACT.email}
          </a>
        </p>
        <nav className="site-mode-legal" aria-label={content.legalLabel}>
          {content.legalLinks.map((link) => (
            <Link key={link.href} href={link.href}>
              {link.label}
            </Link>
          ))}
        </nav>
      </section>
    </main>
  );
}
