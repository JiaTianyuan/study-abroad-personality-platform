import type {
  Order,
  Payment,
  Refund,
} from "../../domain/commerce/types";
import { developmentPreviewResultFor } from "../../content/results/restricted/development-preview-result";
import type { PersonalityTypeCode } from "../../domain/type-system";
import type { CommerceRepository } from "../commerce/repository";
import type {
  AdminAnomaly,
  AdminDashboardMetrics,
  AdminDateRange,
} from "./types";

const SHANGHAI_OFFSET_MS = 8 * 60 * 60 * 1000;
const PAID_ORDER_STATUSES = new Set([
  "paid",
  "refunded",
  "partially_refunded",
]);

function shanghaiDayStart(now: Date): Date {
  const shifted = now.getTime() + SHANGHAI_OFFSET_MS;
  return new Date(
    Math.floor(shifted / 86_400_000) * 86_400_000 - SHANGHAI_OFFSET_MS,
  );
}

function rangeStart(range: AdminDateRange, now: Date): Date | null {
  if (range === "all") return null;
  const start = shanghaiDayStart(now);
  if (range === "today") return start;
  if (range === "7d") return new Date(start.getTime() - 6 * 86_400_000);
  return new Date(start.getTime() - 29 * 86_400_000);
}

function inRange(value: string, start: Date | null): boolean {
  if (!start) return true;
  return new Date(value).getTime() >= start.getTime();
}

function isPaidOrder(order: Order): boolean {
  return PAID_ORDER_STATUSES.has(order.status);
}

function paymentSuccessRate(payments: readonly Payment[]): number {
  const terminal = payments.filter((payment) =>
    ["succeeded", "failed", "closed"].includes(payment.status),
  );
  if (terminal.length === 0) return 0;
  const succeeded = terminal.filter(
    (payment) => payment.status === "succeeded",
  ).length;
  return succeeded / terminal.length;
}

function personalityName(typeCode: string): string {
  return (
    developmentPreviewResultFor(typeCode as PersonalityTypeCode)?.identity.name.zhCN ??
    typeCode
  );
}

export async function getAdminDashboardMetrics({
  repository,
  range,
  now,
}: Readonly<{
  repository: CommerceRepository;
  range: AdminDateRange;
  now?: Date;
}>): Promise<AdminDashboardMetrics> {
  const current = now ?? new Date();
  const start = rangeStart(range, current);
  const [orders, payments, refunds, entitlements, analyticsEvents, sessions] =
    await Promise.all([
      repository.listOrders("live"),
      repository.listPayments("live"),
      repository.listRefunds("live"),
      repository.listEntitlements("live"),
      repository.listAnalyticsEvents(),
      repository.listResultSessions(),
    ]);

  const sessionsInRange = sessions.filter((session) =>
    inRange(session.createdAt, start),
  );
  const paidOrders = orders.filter(
    (order) => isPaidOrder(order) && inRange(order.createdAt, start),
  );
  const revealOrders = paidOrders.filter(
    (order) => order.productCode === "personality_reveal",
  );
  const upgradeOrders = paidOrders.filter(
    (order) => order.productCode === "full_result_upgrade",
  );
  const grossMinor = paidOrders.reduce(
    (sum, order) => sum + order.amountMinor,
    0,
  );
  const refundsInRange = refunds.filter(
    (refund) =>
      refund.status === "succeeded" && inRange(refund.completedAt ?? refund.createdAt, start),
  );
  const refundsMinor = refundsInRange.reduce(
    (sum, refund) => sum + refund.amountMinor,
    0,
  );

  const providerSplit = (["wechat", "alipay"] as const).map((provider) => {
    const providerPayments = payments.filter(
      (payment) => payment.provider === provider,
    );
    const succeeded = providerPayments.filter(
      (payment) => payment.status === "succeeded",
    );
    const failed = providerPayments.filter(
      (payment) => payment.status === "failed",
    );
    return {
      provider,
      count: succeeded.length,
      amountMinor: succeeded.reduce(
        (sum, payment) => sum + payment.amountMinor,
        0,
      ),
      failureCount: failed.length,
    };
  });

  const anomalies: AdminAnomaly[] = [];
  const paidWithoutEntitlement = paidOrders.filter(
    (order) =>
      !entitlements.some(
        (entitlement) =>
          entitlement.revealSourceOrderId === order.id ||
          entitlement.fullResultSourceOrderId === order.id,
      ),
  ).length;
  if (paidWithoutEntitlement > 0) {
    anomalies.push({
      code: "PAID_ORDER_MISSING_ENTITLEMENT",
      label: "已付款但缺少权益",
      count: paidWithoutEntitlement,
    });
  }

  const succeededPaymentWithoutPaidOrder = payments.filter(
    (payment) =>
      payment.status === "succeeded" &&
      !orders.some(
        (order) => order.id === payment.orderId && isPaidOrder(order),
      ),
  ).length;
  if (succeededPaymentWithoutPaidOrder > 0) {
    anomalies.push({
      code: "PAYMENT_ORDER_MISMATCH",
      label: "支付成功但订单未标记已付款",
      count: succeededPaymentWithoutPaidOrder,
    });
  }

  const failedRefunds = refunds.filter(
    (refund) => refund.status === "failed",
  ).length;
  if (failedRefunds > 0) {
    anomalies.push({
      code: "REFUND_FAILURE",
      label: "退款失败",
      count: failedRefunds,
    });
  }

  const fullWithoutRevealSource = entitlements.filter(
    (entitlement) =>
      entitlement.level === "full_result" &&
      entitlement.revealSourceOrderId === null,
  ).length;
  if (fullWithoutRevealSource > 0) {
    anomalies.push({
      code: "FULL_WITHOUT_REVEAL_SOURCE",
      label: "完整结果缺少首购来源",
      count: fullWithoutRevealSource,
    });
  }

  const personalityCounts = new Map<string, number>();
  for (const session of sessionsInRange) {
    personalityCounts.set(
      session.typeCode,
      (personalityCounts.get(session.typeCode) ?? 0) + 1,
    );
  }
  const personality = [...personalityCounts.entries()]
    .map(([typeCode, count]) => ({
      typeCode,
      name: personalityName(typeCode),
      count,
      percentage: sessionsInRange.length
        ? count / sessionsInRange.length
        : 0,
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  const favoriteCounts = new Map<string, number>();
  for (const session of sessionsInRange) {
    for (const [category, label] of Object.entries(session.favoriteEight)) {
      const key = `${category}:${label}`;
      favoriteCounts.set(key, (favoriteCounts.get(key) ?? 0) + 1);
    }
  }
  const favoriteEight = [...favoriteCounts.entries()]
    .map(([key, count]) => {
      const [category, label] = key.split(":");
      return {
        category,
        label,
        count,
        percentage: sessionsInRange.length ? count / sessionsInRange.length : 0,
      };
    })
    .sort((a, b) => b.count - a.count)
    .slice(0, 8);

  const recentOrders = [...orders]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 5);
  const recentPayments = [...payments]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 5);
  const recentRefunds: readonly Refund[] = [...refunds]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 5);

  const eventCounts: Record<string, number> = {};
  for (const event of analyticsEvents) {
    eventCounts[event.eventName] = (eventCounts[event.eventName] ?? 0) + 1;
  }

  return {
    lastUpdated: current.toISOString(),
    range,
    operational: {
      completedTests: sessionsInRange.length,
      revealPurchases: revealOrders.length,
      fullUpgrades: upgradeOrders.length,
      grossMinor,
      refundsMinor,
      revenueAfterRefundsMinor: grossMinor - refundsMinor,
      paymentSuccessRate: paymentSuccessRate(payments),
    },
    conversion: {
      revealRate: sessionsInRange.length
        ? revealOrders.length / sessionsInRange.length
        : 0,
      upgradeRate: revealOrders.length
        ? upgradeOrders.length / revealOrders.length
        : 0,
    },
    providerSplit,
    recent: {
      orders: recentOrders,
      payments: recentPayments,
      refunds: recentRefunds,
    },
    anomalies,
    distributions: {
      personality,
      favoriteEight,
    },
    analytics: {
      consentRequired: true,
      labeledOptional: true,
      eventCounts,
    },
  };
}
