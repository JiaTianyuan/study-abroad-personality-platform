"use client";

import Image from "next/image";
import { useId, useState } from "react";

import { FULL_RESULT_UPGRADE_PRICE_FEN } from "../../domain/entitlements";
import type { AssessmentLocale } from "../../features/assessment/flow";
import { formatRmbFromFen } from "./result-unlock-selection";
import {
  PaymentConsentCheckbox,
  PaymentLegalSummary,
} from "./payment-consent";
import type { PersonalityRevealPayload } from "./personality-reveal-payload";

const copy = {
  en: {
    locked:
      "Want your Favorite Eight, full personality analysis, real-life portrait, superpower, and day abroad?",
    deliverables:
      "Pay another ¥2.00 to unlock: full personality analysis, four styles, Favorite Eight, you in real life, your superpowers, and your day.",
    total: "¥2.99 paid · Full result total ¥4.99",
    action: "+¥2.00 Unlock the full result",
    unavailable: "Payment is not connected yet.",
  },
  zhCN: {
    locked:
      "还想看本命八大件解析？人格分析？现实生活里的你？你的超能力？你的一天？",
    deliverables:
      "再付 ¥2.00，解锁：人格完整分析、四种风格、本命八大件、现实生活里的你、你的超能力和你的一天。",
    total: "已支付 ¥2.99 · 完整结果总价 ¥4.99",
    action: "+¥2.00 解锁完整结果",
    unavailable: "支付功能尚未接入。",
  },
} as const;

export function PersonalityRevealExperience({ locale, payload }: Readonly<{
  locale: AssessmentLocale;
  payload: PersonalityRevealPayload;
}>) {
  const [consentChecked, setConsentChecked] = useState(false);
  const consentId = useId();
  const content = copy[locale];
  return (
    <article className="full-result personality-reveal" aria-labelledby="personality-reveal-title">
      <header className="result-reveal">
        <div className="result-reveal__copy">
          <span className="result-reveal__code">{payload.code}</span>
          <h1 id="personality-reveal-title">{payload.identity.name[locale]}</h1>
          <p>{payload.identity.viralTagline[locale]}</p>
        </div>
        <figure className="dev-result-portrait">
          <Image src={payload.portraitAsset.src} width={payload.portraitAsset.width}
            height={payload.portraitAsset.height} unoptimized
            alt={`${payload.code} · ${payload.identity.name[locale]}`} />
        </figure>
      </header>
      <section className="unlock-selection personality-reveal__upgrade">
        <p className="personality-reveal__deliverables">
          {content.deliverables}
        </p>
        <p className="personality-reveal__total">{content.total}</p>
        <p className="personality-reveal__locked-copy">{content.locked}</p>
        <PaymentConsentCheckbox
          locale={locale}
          kind="full"
          id={consentId}
          checked={consentChecked}
          onChange={setConsentChecked}
        />
        <button
          type="button"
          title={content.unavailable}
          disabled={!consentChecked}
        >
          {content.action}
          <span className="sr-only">
            {formatRmbFromFen(FULL_RESULT_UPGRADE_PRICE_FEN)}
          </span>
        </button>
        <PaymentLegalSummary locale={locale} />
      </section>
    </article>
  );
}
