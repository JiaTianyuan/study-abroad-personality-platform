import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { POST as login } from "./login/action/route";
import { POST as logout } from "./logout/route";

function adminForm(password: string): Request {
  const form = new FormData();
  form.set("password", password);
  return new Request("http://localhost/admin/login", {
    method: "POST",
    body: form,
  });
}

beforeEach(() => {
  vi.stubEnv("ADMIN_ACCESS_PASSWORD", "admin-password");
  vi.stubEnv("ADMIN_COOKIE_SECRET", "admin-cookie-secret");
  vi.stubEnv("NODE_ENV", "development");
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("admin auth routes", () => {
  it("rejects wrong password without a cookie", async () => {
    const response = await login(adminForm("wrong"));
    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toContain("error=1");
    expect(response.headers.get("set-cookie")).toBeNull();
  });

  it("issues an HttpOnly strict admin cookie on success", async () => {
    const response = await login(adminForm("admin-password"));
    expect(response.status).toBe(307);
    const setCookie = response.headers.get("set-cookie") ?? "";
    expect(setCookie).toContain("roamtype_admin_access=");
    expect(setCookie).toContain("HttpOnly");
    expect(setCookie).toContain("SameSite=strict");
    expect(setCookie).not.toContain("admin-password");
    expect(setCookie).not.toContain("admin-cookie-secret");
  });

  it("clears the admin cookie on logout", async () => {
    const response = await logout(
      new Request("http://localhost/admin/logout", { method: "POST" }),
    );
    expect(response.status).toBe(307);
    const setCookie = response.headers.get("set-cookie") ?? "";
    expect(setCookie).toContain("roamtype_admin_access=");
    expect(setCookie).toContain("Max-Age=0");
  });
});
