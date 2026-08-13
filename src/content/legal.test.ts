import { describe, expect, it } from "vitest";

import {
  LEGAL_DOCUMENTS,
  LEGAL_DOCUMENT_VERSIONS,
  LEGAL_DOCUMENT_SLUGS,
  LEGAL_OPERATOR_CONTACT,
} from "./legal";
import { AVATAR_PRESENTATIONS } from "../domain/avatar-presentation";
import { CONSENT_KEYS } from "../domain/platform-contracts";

describe("Legal Presentation V1", () => {
  it("publishes all four bilingual legal document contracts", () => {
    expect(LEGAL_DOCUMENT_SLUGS).toEqual([
      "terms", "privacy", "digital-content-refund", "minors",
    ]);
    for (const document of Object.values(LEGAL_DOCUMENTS)) {
      expect(document.title.zhCN.length).toBeGreaterThan(0);
      expect(document.title.en.length).toBeGreaterThan(0);
      expect(document.sections.length).toBeGreaterThan(0);
    }
  });

  it("pins stable legal document versions for order evidence", () => {
    expect(LEGAL_DOCUMENT_VERSIONS).toEqual({
      terms: "terms-2026-08-v1",
      privacy: "privacy-2026-08-v1",
      "digital-content-refund": "digital-content-refund-2026-08-v1",
      minors: "minors-2026-08-v1",
    });
  });

  it("uses the verified individual operator and contact without inventing registration details", () => {
    expect(LEGAL_OPERATOR_CONTACT).toEqual({
      name: "Tianyuan Jia",
      email: "clyde080215@gmail.com",
    });
    expect(JSON.stringify(LEGAL_DOCUMENTS)).not.toMatch(
      /corporation|sole proprietorship|registered merchant|公司注册号|统一社会信用代码/i,
    );
  });

  it("preserves statutory refund exceptions and minor safeguards", () => {
    const refund = JSON.stringify(LEGAL_DOCUMENTS["digital-content-refund"]);
    const minors = JSON.stringify(LEGAL_DOCUMENTS.minors);
    expect(refund).toMatch(/重复扣款/);
    expect(refund).toMatch(/未交付/);
    expect(refund).toMatch(/系统故障/);
    expect(refund).toMatch(/金额错误/);
    expect(refund).toMatch(/unauthorized/);
    expect(minors).toMatch(/不满十四周岁/);
    expect(minors).toMatch(/监护人同意/);
  });

  it("uses durable bilingual User Agreement copy without development-language leakage", () => {
    const agreement = LEGAL_DOCUMENTS.terms;
    const serialized = JSON.stringify(agreement);
    expect(agreement.displayName).toEqual({
      zhCN: "ROAMTYPE 用户协议",
      en: "ROAMTYPE User Agreement",
    });
    expect(agreement.title).toEqual({ zhCN: "用户协议", en: "User Agreement" });
    expect(agreement.sections.map((item) => item.heading.zhCN)).toEqual([
      "服务性质",
      "结果与规则",
      "价格、解锁与交付",
      "知识产权与分享",
      "可用性、更新与责任",
      "适用法律与争议",
    ]);
    expect(serialized).not.toContain("Quick 拼豆图纸");
    expect(serialized).not.toContain("真实支付");
    expect(serialized).not.toContain("微信支付");
    expect(serialized).not.toContain("支付宝");
    expect(serialized).toContain("当前服务不提供订阅或自动续费");
    expect(serialized).toContain("受限结果内容须在用户取得相应访问权益后");
    expect(serialized).toContain("Tianyuan Jia");
    expect(serialized).toContain("clyde080215@gmail.com");
    expect(serialized).not.toMatch(/\b1[3-9]\d{9}\b|许可证号|licen[cs]e number/i);
  });

  it("keeps the Privacy Policy precise, minimized, and session-accurate", () => {
    const privacy = LEGAL_DOCUMENTS.privacy;
    const serialized = JSON.stringify(privacy);
    expect(privacy.title).toEqual({ zhCN: "隐私政策", en: "Privacy Policy" });
    expect(privacy.summary).toEqual({
      zhCN: "最小化收集 · 原始答案与衍生结果分开处理",
      en: "Data minimization · Raw answers and derived results are handled separately",
    });
    expect(serialized).not.toContain("默认可匿名使用");
    expect(serialized).not.toContain("匿名优先");
    expect(serialized).toContain("不要求你提供姓名、联系方式、精确生日或其他直接身份信息");
    expect(serialized).toContain("刷新或关闭页面可能使未完成的进度丢失");
    expect(serialized).toContain("不会保存为可恢复的逐题答题记录");
    expect(serialized).toContain("衍生结果会话");
    expect(serialized).toContain("最多保留30天");
    expect(serialized).toContain("retained for up to 30 days");
    expect(serialized).not.toContain("Assessment data is currently processed only within the current session");
    expect(serialized).toContain("两个独立、默认关闭的选择");
    expect(serialized).toContain("这两项选择与完成测试后最长保留30天的衍生结果会话不同");
    expect(serialized).toContain("不用于推断、判断或记录你的法定性别、生理性别或性别身份");
    expect(serialized).not.toContain("支付尚未接入");
    expect(serialized).not.toMatch(/微信支付|支付宝|WeChat Pay|Alipay/);
  });

  it("retains two separate consent keys and no neutral avatar presentation", () => {
    expect(CONSENT_KEYS).toEqual([
      "anonymous_assessment_storage",
      "anonymous_product_analytics",
    ]);
    expect(AVATAR_PRESENTATIONS).toEqual(["masculine", "feminine"]);
    expect(AVATAR_PRESENTATIONS).not.toContain("neutral");
  });

  it("keeps under-18 guidance separate from under-14 child-data protection", () => {
    const minors = LEGAL_DOCUMENTS.minors;
    const serialized = JSON.stringify(minors);
    expect(minors.title).toEqual({
      zhCN: "未成年人个人信息保护规则",
      en: "Minors Personal Information Protection Rules",
    });
    expect(minors.sections.map((item) => item.heading.zhCN)).toEqual([
      "十八周岁以下",
      "不满十四周岁",
      "监护人与权利",
    ]);
    expect(serialized).toContain("在依法需要监护人同意、确认或追认的情形下");
    expect(serialized).toContain("不满14周岁儿童的个人信息依法受到更严格的保护");
    expect(serialized).toContain("不得启动儿童测评数据或个人信息的持久化处理");
    expect(serialized).toContain("不代表所有未成年人交易自动无效或一律退款");
    expect(serialized).not.toContain("任何购买都应先取得监护人同意");
    expect(serialized).not.toMatch(/已经实现监护人|guardian verification is implemented/i);
  });

  it("does not introduce unnecessary identity collection or invented contacts", () => {
    const serialized = JSON.stringify(LEGAL_DOCUMENTS.minors);
    expect(serialized).toContain("默认不要求提供精确出生日期、身份证件、学校信息或监护人身份证件");
    expect(serialized).toContain("Tianyuan Jia");
    expect(serialized).toContain("clyde080215@gmail.com");
    expect(serialized).not.toMatch(/tel:|\b1[3-9]\d{9}\b/i);
    expect(serialized).toContain("监护人联系、个人信息权利申请、删除请求");
    expect(serialized).toContain("经合格的法律顾问审阅");
  });

  it("uses cautious durable digital-delivery and refund wording", () => {
    const notice = LEGAL_DOCUMENTS["digital-content-refund"];
    const serialized = JSON.stringify(notice);
    expect(notice.title).toEqual({
      zhCN: "数字内容交付与退款说明",
      en: "Digital Content Delivery & Refund Notice",
    });
    expect(notice.sections).toHaveLength(3);
    expect(serialized).not.toContain("未来拼豆图纸");
    expect(serialized).not.toContain("当前没有真实支付或退款处理");
    expect(serialized).not.toMatch(/一律不退款|任何情况下不退款|No refunds under any circumstances/i);
    expect(serialized).toContain("本说明不排除消费者依法享有的权利");
    expect(serialized).toMatch(/重复扣款/);
    expect(serialized).toMatch(/付款已经核实但内容未交付/);
    expect(serialized).toMatch(/系统故障/);
    expect(serialized).toMatch(/扣款金额错误/);
    expect(serialized).toMatch(/经核实的未授权交易、错误交易或其他异常交易/);
    expect(serialized).toMatch(/核查，并视情况提供补交付、更正或退款/);
    expect(serialized).toContain("Tianyuan Jia");
    expect(serialized).toContain("clyde080215@gmail.com");
  });

  it("removes the missing-operator and missing-contact placeholders", () => {
    const serialized = JSON.stringify(LEGAL_DOCUMENTS);
    expect(serialized).not.toContain(
      "PRODUCTION BLOCKER — REAL OPERATOR INFORMATION REQUIRED BEFORE REAL PAYMENT LAUNCH",
    );
    expect(serialized).not.toContain("运营主体确定后");
    expect(serialized).not.toContain("运营者信息及客服和退款联系渠道须在上线前补齐");
    expect(serialized).not.toContain("Verified operator information");
  });
});
