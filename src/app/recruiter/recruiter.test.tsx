import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import RecruiterPage from "./page";
import RecruiterSampleResultPage from "./sample-result/page";

describe("recruiter sample experience", () => {
  it("renders the representative full result without authentication", async () => {
    const page = await RecruiterSampleResultPage({
      searchParams: Promise.resolve({ lang: "zh-CN" }),
    });
    const html = renderToStaticMarkup(page);
    expect(html).toContain("NWGC");
    expect(html).toContain("人形留学项目经理");
    expect(html).toContain("现实里的你");
    expect(html).toContain("/api/recruiter/sample/portrait");
  });

  it("renders the Chinese engineering tour with current metrics and locale links", async () => {
    const page = await RecruiterPage({
      searchParams: Promise.resolve({ lang: "zh-CN" }),
    });
    const html = renderToStaticMarkup(page);
    expect(html).toContain("确定性 81 型评分");
    expect(html).toContain("24</strong>");
    expect(html).toContain("28</strong>");
    expect(html).toContain("473</strong>");
    expect(html).toContain("/recruiter?lang=zh-CN");
    expect(html).toContain("/recruiter?lang=en");
    expect(html).not.toContain("486");
  });

  it("renders the English engineering tour with current metrics and locale links", async () => {
    const page = await RecruiterPage({
      searchParams: Promise.resolve({ lang: "en" }),
    });
    const html = renderToStaticMarkup(page);
    expect(html).toContain("deterministic 81-type scoring");
    expect(html).toContain("24</strong>");
    expect(html).toContain("28</strong>");
    expect(html).toContain("473</strong>");
    expect(html).toContain("/recruiter?lang=zh-CN");
    expect(html).toContain("/recruiter?lang=en");
    expect(html).not.toContain("486");
  });

  it("keeps the selected language on the sample-result back link", async () => {
    const page = await RecruiterSampleResultPage({
      searchParams: Promise.resolve({ lang: "zh-CN" }),
    });
    const html = renderToStaticMarkup(page);
    expect(html).toContain("href=\"/recruiter?lang=zh-CN\"");
    expect(html).toContain("/recruiter/sample-result?lang=zh-CN");
    expect(html).toContain("/recruiter/sample-result?lang=en");
  });
});
