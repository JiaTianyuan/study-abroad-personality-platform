import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import {
  ADMIN_ACCESS_COOKIE_NAME,
  isAdminAccessConfigured,
  verifyAdminAccessCookie,
} from "../../../server/admin-access";
import "../admin.css";

export const metadata = {
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

const copy = {
  zhCN: {
    title: "ROAMTYPE Admin",
    prompt: "请输入管理员密码。",
    password: "管理员密码",
    submit: "进入后台",
    error: "管理员密码不正确",
    configError: "后台配置错误，请联系运营者。",
  },
  en: {
    title: "ROAMTYPE Admin",
    prompt: "Enter the admin password.",
    password: "Admin password",
    submit: "Enter admin",
    error: "Incorrect admin password",
    configError: "Admin configuration error. Please contact the operator.",
  },
} as const;

export default async function AdminLoginPage({
  searchParams,
}: Readonly<{
  searchParams: Promise<{ error?: string; lang?: string }>;
}>) {
  const cookieStore = await cookies();
  const authenticated = await verifyAdminAccessCookie(
    cookieStore.get(ADMIN_ACCESS_COOKIE_NAME)?.value,
  );
  if (authenticated) redirect("/admin");
  const { error, lang } = await searchParams;
  const locale = lang === "en" ? "en" : "zhCN";
  const content = copy[locale];
  const configured = isAdminAccessConfigured();

  return (
    <main className="admin-login" lang={locale === "en" ? "en" : "zh-CN"}>
      <form action="/admin/login/action" method="post">
        <h1>{content.title}</h1>
        <p>{content.prompt}</p>
        {!configured ? (
          <p role="alert">{content.configError}</p>
        ) : (
          <label>
            {content.password}
            <input
              type="password"
              name="password"
              autoComplete="current-password"
              required
            />
          </label>
        )}
        {error === "1" ? (
          <p role="alert">{content.error}</p>
        ) : null}
        <button type="submit" disabled={!configured}>
          {content.submit}
        </button>
      </form>
    </main>
  );
}
