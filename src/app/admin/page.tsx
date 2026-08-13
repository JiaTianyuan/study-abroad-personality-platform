import { cookies } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";

import {
  ADMIN_ACCESS_COOKIE_NAME,
  verifyAdminAccessCookie,
} from "../../server/admin-access";
import { getAdminDashboardMetrics } from "../../server/admin/metrics";
import { createInMemoryCommerceRepository } from "../../server/commerce/in-memory-repository";
import type { AdminDateRange } from "../../server/admin/types";
import { AdminAutoRefresh, AdminRefreshButton } from "./admin-refresh";
import "./admin.css";

export const metadata = {
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

const RANGES: readonly Readonly<{ id: AdminDateRange; label: string }>[] = [
  { id: "today", label: "今日" },
  { id: "7d", label: "7日" },
  { id: "30d", label: "30日" },
  { id: "all", label: "全部" },
];

function formatMoney(minor: number): string {
  const yuan = Math.trunc(minor / 100);
  const cents = minor % 100;
  return `¥${yuan}.${String(cents).padStart(2, "0")}`;
}

function percent(value: number): string {
  return `${(value * 100).toFixed(1)}%`;
}

function parseRange(value: string | undefined): AdminDateRange {
  if (value === "today" || value === "7d" || value === "30d" || value === "all") {
    return value;
  }
  return "today";
}

export default async function AdminPage({
  searchParams,
}: Readonly<{
  searchParams: Promise<{ range?: string; lang?: string }>;
}>) {
  const cookieStore = await cookies();
  const authenticated = await verifyAdminAccessCookie(
    cookieStore.get(ADMIN_ACCESS_COOKIE_NAME)?.value,
  );
  if (!authenticated) redirect("/admin/login");

  const { range: rangeParam, lang } = await searchParams;
  const range = parseRange(rangeParam);
  const locale = lang === "en" ? "en" : "zhCN";
  const metrics = await getAdminDashboardMetrics({
    repository: createInMemoryCommerceRepository(),
    range,
    now: new Date(),
  });
  const { operational, conversion, providerSplit, recent, anomalies, distributions, analytics } =
    metrics;

  return (
    <main className="admin-shell" lang={locale === "en" ? "en" : "zh-CN"}>
      <AdminAutoRefresh />
      <header className="admin-header">
        <div>
          <h1>ROAMTYPE Admin</h1>
          <p>Last updated: {new Date(metrics.lastUpdated).toLocaleTimeString("zh-CN", { hour12: false })}</p>
        </div>
        <nav className="admin-ranges" aria-label="Date range">
          {RANGES.map((item) => (
            <Link
              key={item.id}
              href={`/admin?range=${item.id}`}
              aria-current={range === item.id ? "page" : undefined}
            >
              {item.label}
            </Link>
          ))}
          <AdminRefreshButton label={locale === "en" ? "Refresh" : "刷新"} />
          <form action="/admin/logout" method="post">
            <button type="submit">{locale === "en" ? "Logout" : "退出"}</button>
          </form>
        </nav>
      </header>

      <section className="admin-grid" aria-label="Today overview">
        <article className="admin-card">
          <h2>今日完成测试</h2>
          <div className="admin-metric"><strong>{operational.completedTests.toLocaleString()}</strong></div>
        </article>
        <article className="admin-card">
          <h2>¥2.99成功购买</h2>
          <div className="admin-metric"><strong>{operational.revealPurchases.toLocaleString()}</strong></div>
        </article>
        <article className="admin-card">
          <h2>+¥2成功升级</h2>
          <div className="admin-metric"><strong>{operational.fullUpgrades.toLocaleString()}</strong></div>
        </article>
        <article className="admin-card">
          <h2>今日收款</h2>
          <div className="admin-metric"><strong>{formatMoney(operational.grossMinor)}</strong></div>
        </article>
        <article className="admin-card">
          <h2>今日退款</h2>
          <div className="admin-metric"><strong>{formatMoney(operational.refundsMinor)}</strong></div>
        </article>
        <article className="admin-card">
          <h2>退款后收入</h2>
          <div className="admin-metric"><strong>{formatMoney(operational.revenueAfterRefundsMinor)}</strong></div>
        </article>

        <article className="admin-card admin-card--wide">
          <h2>Conversion</h2>
          <div className="admin-metric"><span>测试完成 → ¥2.99</span><strong>{percent(conversion.revealRate)}</strong></div>
          <div className="admin-metric"><span>¥2.99 → Full Result</span><strong>{percent(conversion.upgradeRate)}</strong></div>
          <div className="admin-metric"><span>支付成功率</span><strong>{percent(operational.paymentSuccessRate)}</strong></div>
        </article>

        <article className="admin-card admin-card--wide">
          <h2>Provider split</h2>
          {providerSplit.map((item) => (
            <div className="admin-metric" key={item.provider}>
              <span>{item.provider === "wechat" ? "WeChat Pay" : "Alipay"}</span>
              <strong>{item.count} / {formatMoney(item.amountMinor)}</strong>
            </div>
          ))}
        </article>

        <article className="admin-card admin-card--full">
          <h2>Needs attention</h2>
          {anomalies.length === 0 ? (
            <p>无异常</p>
          ) : (
            <table className="admin-table">
              <thead><tr><th>类型</th><th>数量</th></tr></thead>
              <tbody>
                {anomalies.map((anomaly) => (
                  <tr key={anomaly.code}>
                    <td>{anomaly.label}</td>
                    <td>{anomaly.count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </article>

        <article className="admin-card admin-card--wide">
          <h2>Top personality types</h2>
          <table className="admin-table">
            <thead><tr><th>类型</th><th>名称</th><th>数量</th><th>占比</th></tr></thead>
            <tbody>
              {distributions.personality.map((item) => (
                <tr key={item.typeCode}>
                  <td>{item.typeCode}</td>
                  <td>{item.name}</td>
                  <td>{item.count}</td>
                  <td>{percent(item.percentage)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </article>

        <article className="admin-card admin-card--wide">
          <h2>Favorite Eight distribution</h2>
          <table className="admin-table">
            <thead><tr><th>类别</th><th>标签</th><th>数量</th><th>占比</th></tr></thead>
            <tbody>
              {distributions.favoriteEight.map((item) => (
                <tr key={`${item.category}-${item.label}`}>
                  <td>{item.category}</td>
                  <td>{item.label}</td>
                  <td>{item.count}</td>
                  <td>{percent(item.percentage)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </article>

        <article className="admin-card admin-card--full">
          <h2>Recent payments</h2>
          <table className="admin-table">
            <thead><tr><th>ID</th><th>金额</th><th>状态</th><th>Provider</th></tr></thead>
            <tbody>
              {recent.payments.map((payment) => (
                <tr key={payment.id}>
                  <td>{payment.id}</td>
                  <td>{formatMoney(payment.amountMinor)}</td>
                  <td><span className="admin-status">{payment.status}</span></td>
                  <td>{payment.provider}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </article>

        <article className="admin-card admin-card--full">
          <h2>Optional analytics</h2>
          <p>可选分析需用户同意；运营精确指标不依赖可选事件。</p>
          <div className="admin-metric">
            <span>已记录事件</span>
            <strong>{Object.values(analytics.eventCounts).reduce((a, b) => a + b, 0)}</strong>
          </div>
        </article>
      </section>
    </main>
  );
}
