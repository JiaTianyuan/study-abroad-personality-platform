import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import LegalDocumentPage from "./[document]/page";

async function renderAgreement(lang?: string) {
  const page = await LegalDocumentPage({
    params: Promise.resolve({ document: "terms" }),
    searchParams: Promise.resolve({ lang }),
  });
  return renderToStaticMarkup(page);
}

async function renderPrivacy(lang?: string) {
  const page = await LegalDocumentPage({
    params: Promise.resolve({ document: "privacy" }),
    searchParams: Promise.resolve({ lang }),
  });
  return renderToStaticMarkup(page);
}

async function renderMinors(lang?: string) {
  const page = await LegalDocumentPage({
    params: Promise.resolve({ document: "minors" }),
    searchParams: Promise.resolve({ lang }),
  });
  return renderToStaticMarkup(page);
}

async function renderRefundNotice(lang?: string) {
  const page = await LegalDocumentPage({
    params: Promise.resolve({ document: "digital-content-refund" }),
    searchParams: Promise.resolve({ lang }),
  });
  return renderToStaticMarkup(page);
}

describe("User Agreement legal page", () => {
  it("defaults to Chinese and renders the production document identity", async () => {
    const html = await renderAgreement();
    expect(html).toContain('lang="zh-CN"');
    expect(html).toContain("ROAMTYPE 用户协议");
    expect(html).toContain("<h1>用户协议</h1>");
    expect(html).toContain('aria-label="ROAMTYPE 首页"');
  });

  it("supports English through the existing lang query", async () => {
    const html = await renderAgreement("en");
    expect(html).toContain('lang="en"');
    expect(html).toContain("ROAMTYPE User Agreement");
    expect(html).toContain("<h1>User Agreement</h1>");
    expect(html).toContain('aria-label="ROAMTYPE home"');
  });

  it("keeps the visible fixed-order Chinese and English controls", async () => {
    const html = await renderAgreement();
    const chinese = html.indexOf(">中文</a>");
    const separator = html.indexOf(">/</span>", chinese);
    const english = html.indexOf(">EN</a>", separator);
    expect(chinese).toBeGreaterThan(-1);
    expect(separator).toBeGreaterThan(chinese);
    expect(english).toBeGreaterThan(separator);
    expect(html).toContain("/legal/terms?lang=zh-CN");
    expect(html).toContain("/legal/terms?lang=en");
  });

  it("renders the verified operator and contact on every bilingual legal route", async () => {
    const pages = await Promise.all([
      renderAgreement(), renderAgreement("en"),
      renderPrivacy(), renderPrivacy("en"),
      renderRefundNotice(), renderRefundNotice("en"),
      renderMinors(), renderMinors("en"),
    ]);
    for (const html of pages) {
      expect(html).toContain("Tianyuan Jia");
      expect(html).toContain("clyde080215@gmail.com");
      expect(html).toContain("mailto:clyde080215@gmail.com");
      expect(html).not.toContain(
        "PRODUCTION BLOCKER — REAL OPERATOR INFORMATION REQUIRED BEFORE REAL PAYMENT LAUNCH",
      );
      expect(html).not.toContain("Internal pre-production safeguard");
      expect(html).not.toContain("内部预上线保障提示");
    }
    const directory = dirname(fileURLToPath(import.meta.url));
    const source = readFileSync(join(directory, "[document]/page.tsx"), "utf8");
    expect(source).not.toMatch(/tel:|许可证号|licen[cs]e number/i);
  });

  it("renders the bilingual Privacy Policy with the fixed-order language control", async () => {
    const chineseHtml = await renderPrivacy();
    const englishHtml = await renderPrivacy("en");
    expect(chineseHtml).toContain("<h1>隐私政策</h1>");
    expect(englishHtml).toContain("<h1>Privacy Policy</h1>");
    expect(chineseHtml.indexOf(">中文</a>")).toBeLessThan(
      chineseHtml.indexOf(">EN</a>"),
    );
    expect(chineseHtml).toContain("/legal/privacy?lang=zh-CN");
    expect(chineseHtml).toContain("/legal/privacy?lang=en");
    expect(chineseHtml).toContain("Tianyuan Jia");
    expect(chineseHtml).toContain("clyde080215@gmail.com");
  });

  it("renders the bilingual Minors Rules with fixed-order language controls", async () => {
    const chineseHtml = await renderMinors();
    const englishHtml = await renderMinors("en");
    expect(chineseHtml).toContain("<h1>未成年人个人信息保护规则</h1>");
    expect(englishHtml).toContain("<h1>Minors Personal Information Protection Rules</h1>");
    expect(chineseHtml.indexOf(">中文</a>")).toBeLessThan(
      chineseHtml.indexOf(">EN</a>"),
    );
    expect(chineseHtml).toContain("<h2>十八周岁以下</h2>");
    expect(chineseHtml).toContain("<h2>不满十四周岁</h2>");
    expect(chineseHtml).toContain("Tianyuan Jia");
    expect(chineseHtml).toContain("clyde080215@gmail.com");
  });

  it("renders the bilingual Refund Notice with fixed-order language controls", async () => {
    const chineseHtml = await renderRefundNotice();
    const englishHtml = await renderRefundNotice("en");
    expect(chineseHtml).toContain("<h1>数字内容交付与退款说明</h1>");
    expect(englishHtml).toContain("<h1>Digital Content Delivery &amp; Refund Notice</h1>");
    expect(chineseHtml.indexOf(">中文</a>")).toBeLessThan(
      chineseHtml.indexOf(">EN</a>"),
    );
    expect(chineseHtml.match(/<section>/g)).toHaveLength(3);
    expect(chineseHtml).toContain("Tianyuan Jia");
    expect(chineseHtml).toContain("clyde080215@gmail.com");
  });
});
