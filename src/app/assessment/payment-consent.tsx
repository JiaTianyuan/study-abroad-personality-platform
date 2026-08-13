"use client";

import Link from "next/link";

import { LEGAL_OPERATOR_CONTACT } from "../../content/legal";
import type { AssessmentLocale } from "../../features/assessment/flow";

export type PaymentConsentKind = "reveal" | "full";

const legalLinks = {
  zhCN: [
    { href: "/legal/terms", label: "《服务条款》" },
    { href: "/legal/privacy", label: "《隐私政策》" },
    {
      href: "/legal/digital-content-refund",
      label: "《数字内容交付与退款说明》",
    },
    { href: "/legal/minors", label: "《未成年人个人信息保护规则》" },
  ],
  en: [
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
} as const;

const copy = {
  zhCN: {
    before: "我已阅读并同意",
    afterReveal: "，并同意付款成功后立即交付数字内容。",
    afterFull: "，并同意付款成功后立即交付上述数字内容。",
    minor: "未满18岁用户请在监护人指导和同意下购买。",
    refundSummary:
      "数字内容成功交付后通常不支持无理由退款；重复扣款、付款后未交付、金额异常等情况可申请核查退款，法律另有规定的除外。",
    support: "支付遇到问题？重复扣款、已付款未解锁或金额异常，请联系",
  },
  en: {
    before: "I have read and agree to",
    afterReveal:
      ", and I agree to immediate delivery of the digital content after payment succeeds.",
    afterFull:
      ", and I agree to immediate delivery of the above digital content after payment succeeds.",
    minor:
      "Users under 18 should purchase with guardian guidance and consent.",
    refundSummary:
      "Digital content is generally not refundable without a qualifying reason after successful delivery; duplicate charges, payment without delivery, and incorrect amounts may be reviewed for correction or refund, except where the law provides otherwise.",
    support:
      "Payment problem? Duplicate charge, paid but not unlocked, or incorrect amount: contact",
  },
} as const;

export function PaymentLegalLinks({
  locale,
}: Readonly<{ locale: AssessmentLocale }>) {
  return (
    <span className="unlock-acknowledgement__links">
      {legalLinks[locale].map((link) => (
        <Link key={link.href} href={link.href}>
          {link.label}
        </Link>
      ))}
    </span>
  );
}

export function PaymentConsentCheckbox({
  locale,
  kind,
  id,
  checked,
  onChange,
}: Readonly<{
  locale: AssessmentLocale;
  kind: PaymentConsentKind;
  id: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}>) {
  const content = copy[locale];
  return (
    <div className="unlock-acknowledgement payment-consent">
      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        aria-label={`${content.before} ${legalLinks[locale]
          .map((link) => link.label)
          .join(", ")} ${
          kind === "reveal" ? content.afterReveal : content.afterFull
        }`}
      />
      <span className="unlock-acknowledgement__copy">
        <span>{content.before}</span>
        <PaymentLegalLinks locale={locale} />
        <span>{kind === "reveal" ? content.afterReveal : content.afterFull}</span>
        {kind === "reveal" ? (
          <span className="unlock-acknowledgement__minor">
            {content.minor}
          </span>
        ) : null}
      </span>
    </div>
  );
}

export function PaymentLegalSummary({
  locale,
}: Readonly<{ locale: AssessmentLocale }>) {
  const content = copy[locale];
  return (
    <div className="unlock-legal payment-legal-summary">
      <p>{content.refundSummary}</p>
      <p>
        {content.support}{" "}
        <a href={`mailto:${LEGAL_OPERATOR_CONTACT.email}`}>
          {LEGAL_OPERATOR_CONTACT.email}
        </a>
      </p>
    </div>
  );
}
