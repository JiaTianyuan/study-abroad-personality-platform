"use client";

import type { RefObject } from "react";
import Link from "next/link";
import { useState } from "react";

import { getPublicStateTeaser } from "../../content/results/state-content/public";
import type { DevelopmentPreviewResultPayload } from "../../domain/result-delivery/full-experience";
import type { ResultSessionId } from "../../domain/result-delivery/contract";
import type { StudyAbroadStateSnapshot } from "../../domain/study-abroad-state";
import type { LocalizedText } from "../../domain/type-system";
import type { AvatarPresentation } from "../../domain/avatar-presentation";
import type {
  AssessmentLocale,
  AssessmentMode,
} from "../../features/assessment/flow";
import { ResultUnlockSelection } from "./result-unlock-selection";
import { FullResultExperience } from "./full-result-experience";

const resultGateCopy = {
  en: {
    navigationLabel: "Result navigation",
    teaserLabel: "Your life right now",
    personalityReady: "Your personality result is ready — unlock it to see more.",
    portraitLabel: "Personality portrait placeholder",
    locked: "Locked",
    back: "Back to the last question",
    home: "Return home",
  },
  zhCN: {
    navigationLabel: "结果页导航",
    teaserLabel: "你此刻的留学生活",
    personalityReady: "人格结果已生成，快去解锁吧！",
    portraitLabel: "人格像素画占位轮廓",
    locked: "已锁定",
    back: "返回上一题",
    home: "返回首页",
  },
} as const;

const devPreviewCopy = {
  en: {
    badge: "DEV PREVIEW",
    heading: "Development experience mode",
    body: "This separate local control simulates Full-result delivery without payment, an order, or a production entitlement.",
    warning: "This development preview is fixed to NWGC and does not represent the actual scored result of this assessment.",
    action: "DEV Preview — Unlock Full Result",
    loading: "Authorizing local preview…",
    error: "The development preview could not be authorized.",
  },
  zhCN: {
    badge: "DEV PREVIEW",
    heading: "开发体验模式",
    body: "这是独立的本地开发控制，仅模拟 Full Result 交付，不代表付款、订单或生产权益。",
    warning: "当前开发预览固定展示 NWGC，不代表本次测试的真实评分结果。",
    action: "开发模式：免费体验完整结果",
    loading: "正在授权本地预览…",
    error: "开发预览授权失败。",
  },
} as const;

const silhouetteRows = [
  "....oooo....",
  "...ohhffo...",
  "...ohfffo...",
  "...offffod..",
  "....offo....",
  "...offffod..",
  "..offffffod.",
  ".offffffffod",
  "offffffffffo",
  "offffffffffo",
  ".dddddddddd.",
] as const;

const silhouettePixels = silhouetteRows.flatMap((row, rowIndex) =>
  [...row].map((tone, columnIndex) => ({
    key: `${rowIndex}-${columnIndex}`,
    tone: tone === "." ? "empty" : tone,
  })),
);

export function ResultGate({
  locale,
  mode,
  state,
  stateTeaser,
  resultSessionId,
  devResultPreviewEnabled = false,
  headingRef,
  onBack,
}: Readonly<{
  locale: AssessmentLocale;
  mode: AssessmentMode;
  state?: StudyAbroadStateSnapshot;
  stateTeaser?: LocalizedText;
  resultSessionId?: ResultSessionId;
  /** Legacy render-only prop; DEV authorization now resolves this server-side. */
  avatarPresentation?: AvatarPresentation;
  devResultPreviewEnabled?: boolean;
  headingRef: RefObject<HTMLHeadingElement | null>;
  onBack?: () => void;
}>) {
  const [previewPayload, setPreviewPayload] =
    useState<DevelopmentPreviewResultPayload | null>(null);
  const [previewStatus, setPreviewStatus] =
    useState<"idle" | "loading" | "error">("idle");
  const content = resultGateCopy[locale];
  const teaser = stateTeaser ?? (state ? getPublicStateTeaser(state.stage, state.primaryFocus).teaserHook : undefined);
  const devCopy = devPreviewCopy[locale];

  if (previewPayload) {
    return (
      <FullResultExperience
        locale={locale}
        payload={previewPayload}
        onReset={() => {
          setPreviewPayload(null);
          setPreviewStatus("idle");
          requestAnimationFrame(() => headingRef.current?.focus());
        }}
      />
    );
  }

  async function authorizeDevPreview() {
    setPreviewStatus("loading");
    try {
      const response = await fetch("/api/dev/result-preview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resultSessionId }),
      });
      if (!response.ok) throw new Error("Preview authorization failed.");
      const payload = (await response.json()) as DevelopmentPreviewResultPayload;
      if (
        payload.deliveryContext.mode !== "development-preview" ||
        payload.code !== "NWGC"
      ) {
        throw new Error("Unexpected preview payload.");
      }
      setPreviewPayload(payload);
      setPreviewStatus("idle");
      requestAnimationFrame(() => {
        document.getElementById("full-result-title")?.focus();
        window.scrollTo({ top: 0, behavior: "auto" });
      });
    } catch {
      setPreviewStatus("error");
    }
  }

  return (
    <section className="result-gate" aria-labelledby="assessment-heading">
      <section className="result-gate__teaser" aria-labelledby="assessment-heading">
        <h1 id="assessment-heading" ref={headingRef} tabIndex={-1}>
          {content.teaserLabel}
        </h1>
        <p>{teaser?.[locale] ?? ""}</p>
      </section>

      <section className="locked-personality" aria-labelledby="locked-personality-title">
        <div className="locked-personality__meta" aria-hidden="true">
          <span>81 TYPES</span>
          <span>PERSONALITY RESULT</span>
        </div>
        <h2 id="locked-personality-title">{content.personalityReady}</h2>
        <div className="pixel-silhouette" role="img" aria-label={content.portraitLabel}>
          {silhouettePixels.map((pixel) => (
            <span
              className={`pixel-silhouette__pixel pixel-silhouette__pixel--${pixel.tone}`}
              key={pixel.key}
            />
          ))}
        </div>
        <div className="lock-stamp" aria-label={content.locked}>
          <span aria-hidden="true" />
          <strong>{content.locked}</strong>
        </div>
      </section>

      <ResultUnlockSelection locale={locale} mode={mode} />

      {devResultPreviewEnabled && resultSessionId ? (
        <section className="dev-preview-panel" aria-labelledby="dev-preview-title">
          <span className="dev-preview-panel__badge">{devCopy.badge}</span>
          <h2 id="dev-preview-title">{devCopy.heading}</h2>
          <p>{devCopy.body}</p>
          <p className="dev-preview-panel__warning">{devCopy.warning}</p>
          <button
            type="button"
            disabled={previewStatus === "loading"}
            onClick={authorizeDevPreview}
            aria-describedby="dev-preview-status"
          >
            {previewStatus === "loading" ? devCopy.loading : devCopy.action}
          </button>
          <p id="dev-preview-status" role="status" aria-live="polite">
            {previewStatus === "error" ? devCopy.error : ""}
          </p>
        </section>
      ) : null}

      <nav className="result-gate__navigation" aria-label={content.navigationLabel}>
        <Link href="/">{content.home}</Link>
        {onBack ? (
          <button type="button" onClick={onBack}>
            <span aria-hidden="true">←</span> {content.back}
          </button>
        ) : null}
      </nav>
    </section>
  );
}
