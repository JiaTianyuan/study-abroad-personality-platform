import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import { NWGC_GOLD_RESULT } from "../../../content/results/restricted/nwgc-gold-result";
import {
  RESULT_DELIVERY_CONTRACT_VERSION,
  type PublicResultPayload,
  type ResultSessionId,
} from "../../../domain/result-delivery/contract";
import type { DevelopmentPreviewResultPayload } from "../../../domain/result-delivery/full-experience";
import { personalityRevealPayloadFor } from "../../assessment/personality-reveal-payload";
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

function devResult(): DevelopmentPreviewResultPayload {
  return {
    kind: "full-result-experience",
    contractVersion: RESULT_DELIVERY_CONTRACT_VERSION,
    deliveryContext: { mode: "development-preview" },
    assessmentMode: "quick",
    code: "NWGC",
    contentVersion: NWGC_GOLD_RESULT.version,
    avatarPresentation: "feminine",
    portraitAsset: {
      src: `/api/dev/result-preview/assets/portrait?resultSessionId=${resultSessionId}`,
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
  it(
    "renders the real Quick Full Result when the development entitlement is full",
    () => {
      const html = renderToStaticMarkup(
        <PersistentResultExperience
          initialLocale="zhCN"
          publicResult={publicResult()}
          devResult={devResult()}
          devEntitlement="full"
        />,
      );

      expect(html).toContain("人形留学项目经理");
      expect(html).toContain("NWGC · 人形留学项目经理");
      expect(html).not.toContain("V3 像素画像");
      expect(html).not.toContain("画像呈现");
      expect(html).not.toContain("你的留学人格已经生成");
      expect(html).not.toContain("DEV PREVIEW");
      expect(html).not.toContain("开发体验模式");
    },
  );

  it("renders only the personality reveal when the development entitlement is reveal", () => {
    const html = renderToStaticMarkup(
      <PersistentResultExperience
        initialLocale="zhCN"
        publicResult={publicResult()}
        devResult={personalityRevealPayloadFor(devResult())}
        devEntitlement="reveal"
      />,
    );

    expect(html).toContain("NWGC");
    expect(html).toContain("人形留学项目经理");
    expect(html).toContain("+¥2.00 解锁完整结果");
    expect(html).not.toContain("result-identity");
    expect(html).not.toContain("result-section");
    expect(html).not.toContain("favorite-eight-details");
  });

  it("keeps the locked result gate when no server-authorized development payload exists", () => {
    const html = renderToStaticMarkup(
      <PersistentResultExperience
        initialLocale="zhCN"
        publicResult={publicResult()}
        devResult={null}
        devEntitlement="free"
      />,
    );

    expect(html).toContain("你的留学人格已经生成");
    expect(html).toContain("¥2.99 解锁人格名称、人格代码和专属像素画像");
    expect(html).toContain("¥2.99 解锁我的人格");
    expect(html).not.toContain("人形留学项目经理");
  });
});
