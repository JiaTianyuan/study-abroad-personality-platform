"use client";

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
      "Complete Study Abroad State interpretation",
      "Inner OS",
      "A day in your study-abroad life",
      "Relatable moments and playful closing",
    ],
    perler: "Add the matching perler-bead pattern",
    perlerIncluded: "Perler-bead pattern included",
    optional: "Optional",
    total: "Selected total",
    action: "Continue to unlock",
    unavailable: "Payment is not connected yet.",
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
      "完整留学状态解析",
      "Inner OS",
      "留学生活的一天",
      "那些很像你的瞬间与轻松收尾",
    ],
    perler: "加上对应拼豆图纸",
    perlerIncluded: "拼豆图纸已包含",
    optional: "可选",
    total: "当前合计",
    action: "继续解锁",
    unavailable: "支付功能尚未接入。",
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

        <div className="unlock-selection__action">
          <p>
            <span>{content.total}</span>
            <strong>{formatRmbFromFen(totalFen)}</strong>
          </p>
          <button type="submit" aria-describedby={`${groupId}-payment-status`}>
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
