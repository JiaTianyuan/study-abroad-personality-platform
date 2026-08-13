import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { LEGAL_OPERATOR_CONTACT } from "../../content/legal";
import {
  isPrivateAccessConfigured,
  PRIVATE_ACCESS_COOKIE_NAME,
  verifyPrivateAccessCookie,
} from "../../server/private-access";
import { getSiteMode } from "../../server/site-mode";
import "../site-mode/site-mode.css";

export const metadata = {
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

const copy = {
  zhCN: {
    title: "ROAMTYPE 当前为私人模式",
    prompt: "请输入访问密码。",
    passwordLabel: "访问密码",
    submit: "进入",
    failure: "访问密码不正确",
    configError: "站点配置错误，请联系运营者。",
    contact: "联系",
    authenticated: "已进入私人模式。",
    logout: "退出私人模式",
  },
  en: {
    title: "ROAMTYPE is currently in private mode",
    prompt: "Enter the access password.",
    passwordLabel: "Access password",
    submit: "Enter",
    failure: "Incorrect access password",
    configError: "Site configuration error. Please contact the operator.",
    contact: "Contact",
    authenticated: "You are in private mode.",
    logout: "Exit private mode",
  },
} as const;

export default async function PrivateAccessPage({
  searchParams,
}: Readonly<{
  searchParams: Promise<{ error?: string; lang?: string }>;
}>) {
  if (getSiteMode() !== "private") redirect("/");
  const { error, lang } = await searchParams;
  const cookieStore = await cookies();
  const privateAuthenticated = await verifyPrivateAccessCookie(
    cookieStore.get(PRIVATE_ACCESS_COOKIE_NAME)?.value,
  );
  const locale = lang === "en" ? "en" : "zhCN";
  const content = copy[locale];
  const configured = isPrivateAccessConfigured();

  return (
    <main className="site-mode-shell" lang={locale === "en" ? "en" : "zh-CN"}>
      <section className="site-mode-card">
        <h1>{content.title}</h1>
        <p>{content.prompt}</p>
        {privateAuthenticated ? (
          <>
            <p>{content.authenticated}</p>
            <form className="site-mode-form" action="/private-access/logout" method="post">
              <button type="submit">{content.logout}</button>
            </form>
          </>
        ) : (
          <>
            {!configured ? (
              <p className="site-mode-error">{content.configError}</p>
            ) : (
              <form className="site-mode-form" action="/private-access/login" method="post">
                <label>
                  {content.passwordLabel}
                  <input
                    type="password"
                    name="password"
                    autoComplete="current-password"
                    required
                  />
                </label>
                <button type="submit">{content.submit}</button>
              </form>
            )}
          </>
        )}
        {error === "1" ? (
          <p className="site-mode-error" role="alert">
            {content.failure}
          </p>
        ) : null}
        <p>
          {content.contact}{" "}
          <a href={`mailto:${LEGAL_OPERATOR_CONTACT.email}`}>
            {LEGAL_OPERATOR_CONTACT.email}
          </a>
        </p>
      </section>
    </main>
  );
}
