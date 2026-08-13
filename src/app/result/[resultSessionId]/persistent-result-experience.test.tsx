import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import { NWGC_GOLD_RESULT } from "../../../content/results/nwgc-gold-result";
import {
  RESULT_DELIVERY_CONTRACT_VERSION,
  type PublicResultPayload,
  type ResultSessionId,
} from "../../../domain/result-delivery/contract";
import type { FullResultExperiencePayload } from "../../../domain/result-delivery/full-experience";
import { PersistentResultExperience } from "./persistent-result-experience";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: vi.fn() }),
}));

const resultSessionId =
  "018f47a2-91ab-7abc-8def-1234567890ab" as ResultSessionId;

function publicResult(): PublicResultPayload {
  return {
    kind: "public",
    contractVersion: RESULT_DELIVERY_CONTRACT_VERSION,
    resultSessionId,
    assessmentMode: "quick",
    stateTeaser: { en: "State teaser", zhCN: "状态提示" },
    resultGate: {
      portraitPlaceholder: "abstract-locked-silhouette",
      identityLocked: true,
    },
    unlockOffers: [],
  };
}

function fullResult(): FullResultExperiencePayload {
  return {
    kind: "full-result-experience",
    contractVersion: RESULT_DELIVERY_CONTRACT_VERSION,
    deliveryContext: { mode: "portfolio-public" },
    assessmentMode: "quick",
    code: "NWGC",
    contentVersion: NWGC_GOLD_RESULT.version,
    avatarPresentation: "feminine",
    portraitAsset: {
      src: `/api/result-sessions/${resultSessionId}/assets/portrait`,
      width: 960,
      height: 960,
    },
    identity: NWGC_GOLD_RESULT.identity,
    full: NWGC_GOLD_RESULT.full,
    statePersonalization: { status: "not-authored" },
    favoriteEight: null,
  };
}

describe("persistent result experience", () => {
  it("renders the complete result immediately without payment UI", () => {
    const html = renderToStaticMarkup(
      <PersistentResultExperience
        initialLocale="zhCN"
        publicResult={publicResult()}
        fullResult={fullResult()}
      />,
    );

    expect(html).toContain("人形留学项目经理");
    expect(html).toContain("NWGC · 人形留学项目经理");
    expect(html).toContain("result-identity");
    expect(html).toContain("result-section");
    expect(html).toContain("现实里的你");
    expect(html).not.toContain("¥2.99");
    expect(html).not.toContain("¥2.00");
    expect(html).not.toContain("解锁");
    expect(html).not.toContain("支付");
  });

  it("shows a recoverable unavailable state without a payment gate", () => {
    const html = renderToStaticMarkup(
      <PersistentResultExperience
        initialLocale="zhCN"
        publicResult={publicResult()}
        fullResult={null}
      />,
    );

    expect(html).toContain("结果暂时不可用");
    expect(html).not.toContain("¥2.99");
    expect(html).not.toContain("解锁");
  });
});
