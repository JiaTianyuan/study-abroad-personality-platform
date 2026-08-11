import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { NWGC_GOLD_RESULT } from "../../content/results/restricted/nwgc-gold-result";
import { RESULT_DELIVERY_CONTRACT_VERSION } from "../../domain/result-delivery/contract";
import type { DevelopmentPreviewResultPayload } from "../../domain/result-delivery/full-experience";
import { FullResultExperience } from "./full-result-experience";

function payload(
  assessmentMode: "quick" | "advanced",
): DevelopmentPreviewResultPayload {
  return {
    kind: "full-result-experience",
    contractVersion: RESULT_DELIVERY_CONTRACT_VERSION,
    deliveryContext: { mode: "development-preview" },
    assessmentMode,
    code: "NWGC",
    contentVersion: NWGC_GOLD_RESULT.version,
    avatarPresentation: "feminine",
    portraitAsset: {
      src: "/api/dev/result-preview/assets/portrait?resultSessionId=opaque-session",
      width: 960,
      height: 960,
    },
    identity: NWGC_GOLD_RESULT.identity,
    full: NWGC_GOLD_RESULT.full,
    statePersonalization: { status: "not-authored" },
    perlerStatus:
      assessmentMode === "quick"
        ? { status: "not-simulated" }
        : {
            status: "included-asset",
            asset: {
              src: "/api/dev/result-preview/assets/perler-preview?resultSessionId=opaque-session",
              width: 640,
              height: 640,
            },
          },
  };
}

describe("Full result experience renderer", () => {
  it("renders the complete frozen NWGC content from an authorized payload", () => {
    const html = renderToStaticMarkup(
      <FullResultExperience
        locale="zhCN"
        payload={payload("quick")}
        onReset={() => undefined}
      />,
    );

    expect(html).toContain("人形留学项目经理");
    expect(html).toContain(NWGC_GOLD_RESULT.identity.shortSummary.zhCN);
    for (const section of Object.values(NWGC_GOLD_RESULT.full)) {
      expect(html).toContain(section.heading.zhCN);
    }
    expect(html).not.toContain("留学状态 × 人格个性化解读将在后续内容阶段接入");
    expect(html).not.toContain("分享句");
    expect(html).not.toContain("开场：");
    expect(html).not.toContain("你的内置系统");
    expect(html).toContain('/api/dev/result-preview/assets/portrait?resultSessionId=opaque-session');
    expect(html).not.toContain("正式画像尚未生成");
    expect(html).toContain("拼豆图尚未解锁");
    expect(html).not.toContain('/api/dev/result-preview/assets/perler-preview?resultSessionId=opaque-session');
    expect(html).toContain("返回锁定状态");
  });

  it("renders the mapped English portrait and Advanced perler asset", () => {
    const html = renderToStaticMarkup(
      <FullResultExperience
        locale="en"
        payload={payload("advanced")}
        onReset={() => undefined}
      />,
    );

    expect(html).toContain("The Groupchat General");
    expect(html).toContain("NWGC pixel portrait");
    expect(html).toContain('/api/dev/result-preview/assets/portrait?resultSessionId=opaque-session');
    expect(html).toContain("Matching perler-bead pattern");
    expect(html).toContain('/api/dev/result-preview/assets/perler-preview?resultSessionId=opaque-session');
    expect(html).not.toContain("not been generated");
    expect(html).toContain("Reset to locked state");
  });
});
