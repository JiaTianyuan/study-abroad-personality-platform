import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { NWGC_GOLD_RESULT } from "../../content/results/restricted/nwgc-gold-result";
import { RESULT_DELIVERY_CONTRACT_VERSION } from "../../domain/result-delivery/contract";
import type { DevelopmentPreviewResultPayload } from "../../domain/result-delivery/full-experience";
import {
  PersonalityRevealExperience,
} from "./personality-reveal-experience";
import {
  personalityRevealPayloadFor,
  type PersonalityRevealPayload,
} from "./personality-reveal-payload";

function payload(): PersonalityRevealPayload {
  return {
    code: "NWGC",
    identity: {
      name: NWGC_GOLD_RESULT.identity.name,
      viralTagline: NWGC_GOLD_RESULT.identity.viralTagline,
    },
    portraitAsset: {
      src: "/api/dev/result-preview/assets/portrait?resultSessionId=opaque-session",
      width: 960,
      height: 960,
    },
  };
}

describe("Personality reveal experience", () => {
  it("derives the reveal payload without full identity or full-result content", () => {
    const full: DevelopmentPreviewResultPayload = {
      ...payload(),
      kind: "full-result-experience",
      contractVersion: RESULT_DELIVERY_CONTRACT_VERSION,
      deliveryContext: { mode: "development-preview" },
      assessmentMode: "quick",
      contentVersion: NWGC_GOLD_RESULT.version,
      avatarPresentation: "feminine",
      identity: NWGC_GOLD_RESULT.identity,
      full: NWGC_GOLD_RESULT.full,
      statePersonalization: { status: "not-authored" },
      favoriteEight: null,
    };

    const reveal = personalityRevealPayloadFor(full);

    expect(reveal).toEqual({
      code: "NWGC",
      identity: {
        name: NWGC_GOLD_RESULT.identity.name,
        viralTagline: NWGC_GOLD_RESULT.identity.viralTagline,
      },
      portraitAsset: payload().portraitAsset,
    });
    expect(JSON.stringify(reveal)).not.toMatch(
      /shortSummary|letterInterpretation|inRealLife|superpowerWithFinePrint|dayInTheLife/,
    );
  });

  it("exposes only code, name, hook, and portrait", () => {
    const html = renderToStaticMarkup(
      <PersonalityRevealExperience locale="zhCN" payload={payload()} />,
    );

    expect(html).toContain("NWGC");
    expect(html).toContain(NWGC_GOLD_RESULT.identity.name.zhCN);
    expect(html).toContain(NWGC_GOLD_RESULT.identity.viralTagline.zhCN);
    expect(html).toContain(
      "/api/dev/result-preview/assets/portrait?resultSessionId=opaque-session",
    );
    expect(html).not.toContain(NWGC_GOLD_RESULT.identity.shortSummary.zhCN);
    expect(html).not.toContain("四种风格如何组合");
    expect(html).not.toContain("result-identity");
    expect(html).not.toContain("result-section");
    expect(html).not.toContain("favorite-eight-details");
  });

  it("shows the exact locked-content hook and +¥2.00 upgrade CTA", () => {
    const html = renderToStaticMarkup(
      <PersonalityRevealExperience locale="zhCN" payload={payload()} />,
    );

    expect(html).toContain(
      "还想看本命八大件解析？人格分析？现实生活里的你？你的超能力？你的一天？",
    );
    expect(html).toContain(
      "再付 ¥2.00，解锁：人格完整分析、四种风格、本命八大件、现实生活里的你、你的超能力和你的一天。",
    );
    expect(html).toContain("已支付 ¥2.99 · 完整结果总价 ¥4.99");
    expect(html).toContain("+¥2.00 解锁完整结果");
    expect(html).not.toContain("人格身份");
    expect(html).not.toContain("Your Favorite Eight");
  });

  it("requires legal consent before the upgrade CTA is enabled", () => {
    const html = renderToStaticMarkup(
      <PersonalityRevealExperience locale="zhCN" payload={payload()} />,
    );
    expect(html).toContain('href="/legal/terms"');
    expect(html).toContain('href="/legal/privacy"');
    expect(html).toContain('href="/legal/digital-content-refund"');
    expect(html).toContain('href="/legal/minors"');
    expect(html).toContain('type="checkbox"');
    expect(html).not.toMatch(/<input[^>]*checked/);
    expect(html).toContain("我已阅读并同意");
    expect(html).toContain('disabled=""');
  });

  it("shows the same refund and support safeguards as the first unlock", () => {
    const html = renderToStaticMarkup(
      <PersonalityRevealExperience locale="zhCN" payload={payload()} />,
    );
    expect(html).toContain(
      "数字内容成功交付后通常不支持无理由退款；重复扣款、付款后未交付、金额异常等情况可申请核查退款，法律另有规定的除外。",
    );
    expect(html).toContain("mailto:clyde080215@gmail.com");
    expect(html).not.toContain("概不退款");
    expect(html).not.toContain("任何情况下不退款");
    expect(html).not.toContain("最终解释权");
    expect(html).not.toMatch(/拼豆|Advanced|¥7\.99|¥8\.99|¥9\.99/);
  });
});
