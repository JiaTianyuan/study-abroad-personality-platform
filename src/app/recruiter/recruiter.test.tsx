import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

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
});
