import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import {
  QUICK_FULL_WITH_PERLER_TOTAL_FEN,
  UNLOCK_OFFERS,
} from "../../domain/entitlements";
import {
  formatRmbFromFen,
  ResultUnlockSelection,
  selectedUnlockTotalFen,
} from "./result-unlock-selection";

describe("Result Unlock Selection UI V1", () => {
  it("renders the Chinese Quick tiers from canonical prices", () => {
    const html = renderToStaticMarkup(
      <ResultUnlockSelection locale="zhCN" mode="quick" />,
    );

    expect(html).toContain("解锁人格");
    expect(html).toContain(formatRmbFromFen(UNLOCK_OFFERS["quick-base"].amountFen));
    expect(html).toContain("解锁完整结果");
    expect(html).toContain(formatRmbFromFen(UNLOCK_OFFERS["quick-full"].amountFen));
    expect(html).toContain("四种风格如何组合");
    expect(html).toContain("现实里的你：四个熟悉现场");
    expect(html).toContain("你的超能力（请同时阅读小字）");
    expect(html).not.toContain("完整留学状态解析");
    expect(html).not.toContain("Inner OS");
    expect(html).toContain(
      `+ ${formatRmbFromFen(UNLOCK_OFFERS["quick-perler-addon"].amountFen)} 加上对应拼豆图纸`,
    );
  });

  it("keeps Quick perler optional, disabled for Identity, and unselected", () => {
    const html = renderToStaticMarkup(
      <ResultUnlockSelection locale="en" mode="quick" />,
    );
    const checkbox = html.match(/<input type="checkbox"[^>]*>/)?.[0] ?? "";

    expect(checkbox).toContain("disabled");
    expect(checkbox).not.toContain("checked");
    expect(html).toContain("+ ¥1.00 Add the matching perler-bead pattern");
    expect(html).toContain("Optional");
  });

  it("derives every Quick selection total from integer-fen contract values", () => {
    expect(selectedUnlockTotalFen("quick", "identity", false)).toBe(
      UNLOCK_OFFERS["quick-base"].amountFen,
    );
    expect(selectedUnlockTotalFen("quick", "full", false)).toBe(
      UNLOCK_OFFERS["quick-full"].amountFen,
    );
    expect(selectedUnlockTotalFen("quick", "full", true)).toBe(
      QUICK_FULL_WITH_PERLER_TOTAL_FEN,
    );
    expect(formatRmbFromFen(QUICK_FULL_WITH_PERLER_TOTAL_FEN)).toBe("¥8.99");
  });

  it("renders Advanced tiers with perler included and no add-on", () => {
    const html = renderToStaticMarkup(
      <ResultUnlockSelection locale="zhCN" mode="advanced" />,
    );

    expect(html).toContain(formatRmbFromFen(UNLOCK_OFFERS["advanced-base"].amountFen));
    expect(html).toContain(formatRmbFromFen(UNLOCK_OFFERS["advanced-full"].amountFen));
    expect(html).toContain("拼豆图纸已包含");
    expect(html.match(/type="checkbox"/g)).toHaveLength(1);
    expect(html).not.toContain("+ ¥1.00");
  });

  it("renders concise English copy and an honest unavailable action", () => {
    const html = renderToStaticMarkup(
      <ResultUnlockSelection locale="en" mode="advanced" />,
    );

    expect(html).toContain("Your result is ready.");
    expect(html).toContain("Unlock Personality");
    expect(html).toContain("Unlock Full Result");
    expect(html).toContain("How the four styles combine");
    expect(html).toContain("Four familiar scenes");
    expect(html).toContain("Your Superpower, With Fine Print");
    expect(html).not.toContain("Complete Study Abroad State interpretation");
    expect(html).not.toContain("Inner OS");
    expect(html).toContain("Perler-bead pattern included");
    expect(html).toContain("Continue to unlock");
    expect(html).not.toContain("Payment is not connected yet.");
  });

  it("uses semantic tier, add-on, action, and status controls", () => {
    const html = renderToStaticMarkup(
      <ResultUnlockSelection locale="en" mode="quick" />,
    );

    expect(html).toContain("<fieldset");
    expect(html.match(/type="radio"/g)).toHaveLength(2);
    expect(html).toContain('type="checkbox"');
    expect(html).toContain('type="submit" disabled=""');
    expect(html).toContain('role="status"');
    expect(html).toContain('aria-live="polite"');
  });

  it("requires an unchecked delivery acknowledgement and links all legal notices", () => {
    const chinese = renderToStaticMarkup(<ResultUnlockSelection locale="zhCN" mode="quick" />);
    const english = renderToStaticMarkup(<ResultUnlockSelection locale="en" mode="advanced" />);
    expect(chinese).toContain("我同意立即开始数字内容交付");
    expect(chinese).toContain("正常交付后普通无理由退款可能依法受限");
    expect(chinese).toContain(">用户协议</a>");
    expect(chinese).toContain('/legal/terms?lang=zh-CN');
    expect(chinese).toContain('/legal/privacy?lang=zh-CN');
    expect(chinese).toContain('/legal/digital-content-refund?lang=zh-CN');
    expect(chinese).toContain('/legal/minors?lang=zh-CN');
    expect(english).toContain("I agree that digital delivery may begin immediately");
    expect(english).toContain("subject to applicable law");
    expect(english).toContain(">User Agreement</a>");
    expect(english).toContain('/legal/digital-content-refund?lang=en');
    expect(english).toContain('/legal/minors?lang=en');
    const acknowledgement = chinese.match(/<input type="checkbox"[^>]*>/g)?.at(-1) ?? "";
    expect(acknowledgement).not.toContain("checked");
    expect(chinese).toContain('type="submit" disabled=""');
  });

  it("does not import restricted content or grant entitlement from selection", () => {
    const directory = dirname(fileURLToPath(import.meta.url));
    const source = readFileSync(
      join(directory, "result-unlock-selection.tsx"),
      "utf8",
    );

    expect(source).toContain("../../domain/entitlements");
    expect(source).toContain("支付功能尚未接入。");
    expect(source).toContain("Payment is not connected yet.");
    expect(source).not.toMatch(/restricted|premium|result-content/);
    expect(source).not.toMatch(/capabilitiesForOffers|grant|unlockIdentity/);
    expect(source).not.toMatch(/localStorage|sessionStorage|document\.cookie/);
  });
});
