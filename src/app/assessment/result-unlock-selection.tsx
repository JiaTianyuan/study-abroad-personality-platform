"use client";

import { useId, useState } from "react";

import { PERSONALITY_REVEAL_PRICE_FEN } from "../../domain/entitlements";
import type { AssessmentLocale } from "../../features/assessment/flow";
import {
  PaymentConsentCheckbox,
  PaymentLegalSummary,
} from "./payment-consent";

const unlockCopy = {
  en: {
    title: "Unlock my personality",
    description:
      "¥2.99 unlocks your personality name, type code, and exclusive pixel portrait.",
    action: "¥2.99 Unlock my personality",
    unavailable: "Payment is not connected yet.",
  },
  zhCN: {
    title: "解锁我的人格",
    description: "¥2.99 解锁人格名称、人格代码和专属像素画像",
    action: "¥2.99 解锁我的人格",
    unavailable: "支付功能尚未接入。",
  },
} as const;

export function formatRmbFromFen(amountFen: number): string {
  return `¥${(amountFen / 100).toFixed(2)}`;
}

export function ResultUnlockSelection({ locale }: Readonly<{ locale: AssessmentLocale }>) {
  const [showUnavailable, setShowUnavailable] = useState(false);
  const [consentChecked, setConsentChecked] = useState(false);
  const titleId = useId();
  const consentId = useId();
  const content = unlockCopy[locale];

  return (
    <section className="unlock-selection" aria-labelledby={titleId}>
      <div className="unlock-selection__intro">
        <h2 id={titleId}>{content.title}</h2>
        <p>{content.description}</p>
      </div>
      <PaymentConsentCheckbox
        locale={locale}
        kind="reveal"
        id={consentId}
        checked={consentChecked}
        onChange={setConsentChecked}
      />
      <div className="unlock-selection__action">
        <p><strong>{formatRmbFromFen(PERSONALITY_REVEAL_PRICE_FEN)}</strong></p>
        <button
          type="button"
          disabled={!consentChecked}
          onClick={() => setShowUnavailable(true)}
        >
          {content.action}<span aria-hidden="true">→</span>
        </button>
      </div>
      <PaymentLegalSummary locale={locale} />
      <p className="unlock-selection__status" role="status" aria-live="polite">
        {showUnavailable ? content.unavailable : ""}
      </p>
    </section>
  );
}
