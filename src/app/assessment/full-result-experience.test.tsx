import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { NWGC_GOLD_RESULT } from "../../content/results/nwgc-gold-result";
import {
  favoriteEightForAuthorizedDelivery,
  generateFavoriteEightProfile,
} from "../../content/favorite-eight";
import { RESULT_DELIVERY_CONTRACT_VERSION } from "../../domain/result-delivery/contract";
import type { DevelopmentPreviewResultPayload } from "../../domain/result-delivery/full-experience";
import { FullResultExperience } from "./full-result-experience";

function payload(): DevelopmentPreviewResultPayload {
  return {
    kind: "full-result-experience",
    contractVersion: RESULT_DELIVERY_CONTRACT_VERSION,
    deliveryContext: { mode: "development-preview" },
    assessmentMode: "quick",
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
    favoriteEight: null,
  };
}

describe("Full result experience renderer", () => {
  it("renders the complete frozen NWGC content from an authorized payload", () => {
    const html = renderToStaticMarkup(
      <FullResultExperience locale="zhCN" payload={payload()} />,
    );

    expect(html).toContain("人形留学项目经理");
    expect(html).toContain(NWGC_GOLD_RESULT.identity.shortSummary.zhCN);
    expect(html).toContain(
      `${NWGC_GOLD_RESULT.code} · ${NWGC_GOLD_RESULT.identity.name.zhCN}`,
    );
    expect(html).not.toContain("V3 像素画像");
    expect(html).not.toContain("画像呈现");
    for (const section of Object.values(NWGC_GOLD_RESULT.full)) {
      expect(html).toContain(section.heading.zhCN);
    }
    expect(html).not.toContain("留学状态 × 人格个性化解读将在后续内容阶段接入");
    expect(html).not.toContain("分享句");
    expect(html).not.toContain("开场：");
    expect(html).not.toContain("你的内置系统");
    expect(html).toContain(
      "/api/dev/result-preview/assets/portrait?resultSessionId=opaque-session",
    );
    expect(html).not.toContain("正式画像尚未生成");
    expect(html).not.toMatch(/拼豆|perler/i);
    expect(html).not.toContain("解锁完整结果");
    expect(html).not.toContain("¥2.00");
    expect(html).not.toContain("DEV PREVIEW");
    expect(html).not.toContain("开发体验模式");
  });

  it("renders the mapped English portrait without Perler or an upgrade CTA", () => {
    const html = renderToStaticMarkup(
      <FullResultExperience locale="en" payload={payload()} />,
    );

    expect(html).toContain("The Groupchat General");
    expect(html).toContain("NWGC · The Groupchat General");
    expect(html).not.toContain("V3 pixel portrait");
    expect(html).toContain(
      "/api/dev/result-preview/assets/portrait?resultSessionId=opaque-session",
    );
    expect(html).not.toMatch(/perler|拼豆/i);
    expect(html).not.toContain("Unlock the full result");
    expect(html).not.toContain("¥2.00");
    expect(html).not.toContain("not been generated");
    expect(html).not.toContain("DEV PREVIEW");
    expect(html).not.toContain("Development experience mode");
  });

  it("shows the development-only real type and presentation label", () => {
    const html = renderToStaticMarkup(
      <FullResultExperience
        locale="en"
        payload={{
          ...payload(),
          code: "DZLU",
          avatarPresentation: "feminine",
        }}
      />,
    );
    expect(html).toContain("DZLU");
    expect(html).toContain("DZLU · The Groupchat General");
    expect(html).not.toContain("Portrait presentation");
    expect(html).not.toContain("V3 pixel portrait");
  });

  it("renders authorized Favorite Eight copy below the portrait without image labels", () => {
    const favoriteEight = favoriteEightForAuthorizedDelivery(
      generateFavoriteEightProfile({
        mode: "quick",
        typeCode: "NWGC",
        stableSeed: "full-result-render",
        signalObservations: [],
      }),
    );
    const html = renderToStaticMarkup(
      <FullResultExperience
        locale="zhCN"
        payload={{ ...payload(), favoriteEight }}
      />,
    );

    expect(html).toContain("你的本命八大件");
    expect(html).toContain(`本命水果 · ${favoriteEight.items[0].labelZh}`);
    expect(html).toContain(favoriteEight.items[0].explanationZh);
  });

  it("renders authored Study Abroad State content when present", () => {
    const html = renderToStaticMarkup(
      <FullResultExperience
        locale="zhCN"
        payload={{
          ...payload(),
          stateResult: {
            title: { zhCN: "留学中的你", en: "You while abroad" },
            focusName: { zhCN: "学术与课业", en: "Academics & coursework" },
            reveal: { zhCN: "你正在把注意力放在眼前的任务上。", en: "Your attention is on the task in front of you." },
          },
        }}
      />,
    );

    expect(html).toContain("留学中的你");
    expect(html).toContain("学术与课业");
    expect(html).toContain("你正在把注意力放在眼前的任务上。");
  });
});
