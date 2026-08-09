"use client";

import Link from "next/link";
import { useId, useState } from "react";

import {
  QUICK_FULL_WITH_PERLER_TOTAL_FEN,
  UNLOCK_OFFERS,
} from "../../domain/entitlements";
import type {
  AssessmentLocale,
  AssessmentMode,
} from "../../features/assessment/flow";

type UnlockTier = "identity" | "full";

const unlockCopy = {
  en: {
    eyebrow: "Choose what to unlock",
    transition: "Your result is ready.",
    explanation:
      "Your assessment is complete. This selection does not unlock or reveal your result yet.",
    identityTitle: "Unlock Personality",
    fullTitle: "Unlock Full Result",
    identityFeatures: [
      "Personality type",
      "Personality name",
      "Complete full-body pixel portrait",
      "Basic personality identity",
    ],
    fullFeatures: [
      "Everything in Personality",
      "How the four styles combine",
      "Four familiar scenes",
      "Your Superpower, With Fine Print",
      "A day in your study-abroad life",
    ],
    perler: "Add the matching perler-bead pattern",
    perlerIncluded: "Perler-bead pattern included",
    optional: "Optional",
    total: "Selected total",
    action: "Continue to unlock",
    unavailable: "Payment is not connected yet.",
    legalNotice: "Digital content is intended for immediate delivery after purchase. Once properly delivered, the seven-day no-reason return right may not apply. Statutory remedies remain available.",
    acknowledgement: "I agree that digital delivery may begin immediately, have read the notice, and understand that ordinary no-reason refunds may be limited after successful delivery, subject to applicable law:",
    refundLink: "Digital Content Delivery & Refund Notice",
    terms: "User Agreement",
    privacy: "Privacy",
    minors: "Minors Rules",
  },
  zhCN: {
    eyebrow: "选择解锁内容",
    transition: "题已经做完了，剩下的只是看看它到底说中了什么。",
    explanation: "测试已经完成。当前选择不会解锁或透露你的结果。",
    identityTitle: "解锁人格",
    fullTitle: "解锁完整结果",
    identityFeatures: [
      "人格类型",
      "人格名称",
      "完整全身像素画像",
      "基础人格身份内容",
    ],
    fullFeatures: [
      "包含全部人格身份内容",
      "四种风格如何组合",
      "现实里的你：四个熟悉现场",
      "你的超能力（请同时阅读小字）",
      "你的一天",
    ],
    perler: "加上对应拼豆图纸",
    perlerIncluded: "拼豆图纸已包含",
    optional: "可选",
    total: "当前合计",
    action: "继续解锁",
    unavailable: "支付功能尚未接入。",
    legalNotice: "数字内容拟在购买后立即开始交付。正常交付后，可能不适用七日无理由退货；重复扣款、未交付、系统故障、金额错误及法律规定的权利不受影响。",
    acknowledgement: "我同意立即开始数字内容交付，已阅读说明，并理解正常交付后普通无理由退款可能依法受限：",
    refundLink: "《数字内容交付与退款说明》",
    terms: "用户协议",
    privacy: "隐私政策",
    minors: "未成年人个人信息保护规则",
  },
} as const;

export function formatRmbFromFen(amountFen: number): string {
  const yuan = Math.floor(amountFen / 100);
  const fen = String(amountFen % 100).padStart(2, "0");
  return `¥${yuan}.${fen}`;
}

export function selectedUnlockTotalFen(
  mode: AssessmentMode,
  tier: UnlockTier,
  includeQuickPerler: boolean,
): number {
  if (mode === "advanced") {
    return tier === "identity"
      ? UNLOCK_OFFERS["advanced-base"].amountFen
      : UNLOCK_OFFERS["advanced-full"].amountFen;
  }
  if (tier === "identity") return UNLOCK_OFFERS["quick-base"].amountFen;
  return includeQuickPerler
    ? QUICK_FULL_WITH_PERLER_TOTAL_FEN
    : UNLOCK_OFFERS["quick-full"].amountFen;
}

export function ResultUnlockSelection({
  locale,
  mode,
}: Readonly<{
  locale: AssessmentLocale;
  mode: AssessmentMode;
}>) {
  const [tier, setTier] = useState<UnlockTier>("identity");
  const [includeQuickPerler, setIncludeQuickPerler] = useState(false);
  const [showUnavailable, setShowUnavailable] = useState(false);
  const [deliveryAcknowledged, setDeliveryAcknowledged] = useState(false);
  const groupId = useId();
  const content = unlockCopy[locale];
  const identityOffer =
    mode === "quick"
      ? UNLOCK_OFFERS["quick-base"]
      : UNLOCK_OFFERS["advanced-base"];
  const fullOffer =
    mode === "quick"
      ? UNLOCK_OFFERS["quick-full"]
      : UNLOCK_OFFERS["advanced-full"];
  const totalFen = selectedUnlockTotalFen(mode, tier, includeQuickPerler);
  const legalLang = locale === "en" ? "en" : "zh-CN";

  function selectTier(nextTier: UnlockTier) {
    setTier(nextTier);
    if (nextTier === "identity") setIncludeQuickPerler(false);
    setShowUnavailable(false);
  }

  return (
    <section className="unlock-selection" aria-labelledby={`${groupId}-title`}>
      <div className="unlock-selection__intro">
        <span>{content.eyebrow}</span>
        <h2 id={`${groupId}-title`}>{content.transition}</h2>
        <p>{content.explanation}</p>
      </div>

      <form
        onSubmit={(event) => {
          event.preventDefault();
          setShowUnavailable(true);
        }}
      >
        <fieldset className="unlock-tiers">
          <legend className="sr-only">{content.eyebrow}</legend>
          <label className="unlock-tier">
            <input
              type="radio"
              name={`${groupId}-tier`}
              value="identity"
              checked={tier === "identity"}
              onChange={() => selectTier("identity")}
            />
            <span className="unlock-tier__header">
              <strong>{content.identityTitle}</strong>
              <b>{formatRmbFromFen(identityOffer.amountFen)}</b>
            </span>
            <span className="unlock-tier__features">
              {content.identityFeatures.map((feature) => (
                <span key={feature}>{feature}</span>
              ))}
            </span>
          </label>

          <label className="unlock-tier">
            <input
              type="radio"
              name={`${groupId}-tier`}
              value="full"
              checked={tier === "full"}
              onChange={() => selectTier("full")}
            />
            <span className="unlock-tier__header">
              <strong>{content.fullTitle}</strong>
              <b>{formatRmbFromFen(fullOffer.amountFen)}</b>
            </span>
            <span className="unlock-tier__features">
              {content.fullFeatures.map((feature) => (
                <span key={feature}>{feature}</span>
              ))}
              {mode === "advanced" ? (
                <span className="unlock-tier__included">
                  {content.perlerIncluded}
                </span>
              ) : null}
            </span>
          </label>
        </fieldset>

        {mode === "quick" ? (
          <label className="unlock-addon">
            <input
              type="checkbox"
              checked={includeQuickPerler}
              disabled={tier !== "full"}
              onChange={(event) => {
                setIncludeQuickPerler(event.currentTarget.checked);
                setShowUnavailable(false);
              }}
            />
            <span>
              <strong>
                + {formatRmbFromFen(UNLOCK_OFFERS["quick-perler-addon"].amountFen)} {content.perler}
              </strong>
              <small>{content.optional}</small>
            </span>
          </label>
        ) : null}

        <div className="unlock-legal" role="note">
          <p>{content.legalNotice}</p>
          <p className="unlock-legal__links">
            <Link href={`/legal/terms?lang=${legalLang}`} target="_blank">{content.terms}</Link>
            <Link href={`/legal/privacy?lang=${legalLang}`} target="_blank">{content.privacy}</Link>
            <Link href={`/legal/digital-content-refund?lang=${legalLang}`} target="_blank">{content.refundLink}</Link>
            <Link href={`/legal/minors?lang=${legalLang}`} target="_blank">{content.minors}</Link>
          </p>
          <label className="unlock-acknowledgement">
            <input
              type="checkbox"
              checked={deliveryAcknowledged}
              onChange={(event) => {
                setDeliveryAcknowledged(event.currentTarget.checked);
                setShowUnavailable(false);
              }}
            />
            <span>{content.acknowledgement} <Link href={`/legal/digital-content-refund?lang=${legalLang}`} target="_blank">{content.refundLink}</Link>{locale === "en" ? "." : "。"}</span>
          </label>
        </div>

        <div className="unlock-selection__action">
          <p>
            <span>{content.total}</span>
            <strong>{formatRmbFromFen(totalFen)}</strong>
          </p>
          <button type="submit" disabled={!deliveryAcknowledged} aria-describedby={`${groupId}-payment-status`}>
            {content.action}
            <span aria-hidden="true">→</span>
          </button>
        </div>
        <p
          className="unlock-selection__status"
          id={`${groupId}-payment-status`}
          role="status"
          aria-live="polite"
          aria-atomic="true"
        >
          {showUnavailable ? content.unavailable : ""}
        </p>
      </form>
    </section>
  );
}
