import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ResultUnlockSelection } from "./result-unlock-selection";

describe("FREE result gate unlock", () => {
  it("offers only the ¥2.99 personality reveal", () => {
    const html = renderToStaticMarkup(<ResultUnlockSelection locale="zhCN" />);
    expect(html).toContain("解锁我的人格");
    expect(html).toContain("¥2.99 解锁人格名称、人格代码和专属像素画像");
    expect(html).toContain("¥2.99 解锁我的人格");
    expect(html).toContain("¥2.99");
    expect(html).not.toMatch(/拼豆|Advanced|¥7\.99|¥8\.99|¥9\.99/);
  });

  it("shows legal links, required consent, and disabled CTA by default", () => {
    const html = renderToStaticMarkup(<ResultUnlockSelection locale="zhCN" />);
    expect(html).toContain('href="/legal/terms"');
    expect(html).toContain('href="/legal/privacy"');
    expect(html).toContain('href="/legal/digital-content-refund"');
    expect(html).toContain('href="/legal/minors"');
    expect(html).toContain('type="checkbox"');
    expect(html).not.toMatch(/<input[^>]*checked/);
    expect(html).toContain("我已阅读并同意");
    expect(html).toContain("未满18岁用户请在监护人指导和同意下购买。");
    expect(html).toContain('disabled=""');
  });

  it("shows the statutory-rights-safe refund summary and support contact", () => {
    const html = renderToStaticMarkup(<ResultUnlockSelection locale="zhCN" />);
    expect(html).toContain(
      "数字内容成功交付后通常不支持无理由退款；重复扣款、付款后未交付、金额异常等情况可申请核查退款，法律另有规定的除外。",
    );
    expect(html).toContain("支付遇到问题？重复扣款、已付款未解锁或金额异常，请联系");
    expect(html).toContain("mailto:clyde080215@gmail.com");
    expect(html).not.toContain("概不退款");
    expect(html).not.toContain("任何情况下不退款");
    expect(html).not.toContain("最终解释权");
  });

  it("is honest while production payment is unavailable", () => {
    const html = renderToStaticMarkup(<ResultUnlockSelection locale="en" />);
    expect(html).toContain("Unlock my personality");
    expect(html).toContain("¥2.99 Unlock my personality");
    expect(html).toContain('href="/legal/terms"');
    expect(html).toContain('href="/legal/privacy"');
    expect(html).toContain('href="/legal/digital-content-refund"');
    expect(html).toContain('href="/legal/minors"');
    expect(html).toContain('role="status"');
  });
});
