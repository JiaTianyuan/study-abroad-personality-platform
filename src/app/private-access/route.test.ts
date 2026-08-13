import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { POST as login } from "./login/route";
import { POST as logout } from "./logout/route";

function privateForm(password: string): Request {
  const form = new FormData();
  form.set("password", password);
  return new Request("http://localhost/private-access", {
    method: "POST",
    body: form,
  });
}

beforeEach(() => {
  vi.stubEnv("SITE_MODE", "private");
  vi.stubEnv("SITE_PRIVATE_ACCESS_PASSWORD", "correct-password");
  vi.stubEnv("SITE_PRIVATE_COOKIE_SECRET", "cookie-secret");
  vi.stubEnv("NODE_ENV", "development");
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("private access routes", () => {
  it("rejects the wrong password with a generic redirect and no cookie", async () => {
    const response = await login(privateForm("wrong-password"));
    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toContain("error=1");
    expect(response.headers.get("set-cookie")).toBeNull();
  });

  it("issues an HttpOnly strict signed cookie on success", async () => {
    const response = await login(privateForm("correct-password"));
    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe("http://localhost/");
    const setCookie = response.headers.get("set-cookie") ?? "";
    expect(setCookie).toContain("roamtype_private_access=");
    expect(setCookie).toContain("HttpOnly");
    expect(setCookie).toContain("SameSite=strict");
    expect(setCookie).toContain("Path=/");
    expect(setCookie).not.toContain("correct-password");
    expect(setCookie).not.toContain("cookie-secret");
  });

  it("clears the private cookie on logout", async () => {
    const response = await logout(
      new Request("http://localhost/private-access/logout", {
        method: "POST",
      }),
    );
    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe(
      "http://localhost/private-access",
    );
    const setCookie = response.headers.get("set-cookie") ?? "";
    expect(setCookie).toContain("roamtype_private_access=");
    expect(setCookie).toContain("Max-Age=0");
  });
});
