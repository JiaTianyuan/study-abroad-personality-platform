import type {
  AnalyticsEvent,
  EntitlementEvent,
  Order,
  Payment,
  PaymentEvent,
  Refund,
  ResultEntitlement,
} from "../../domain/commerce/types";
import { COMMERCE_PRICING_VERSION } from "../../domain/commerce/pricing";
import type { AdminResultSession } from "../admin/types";
import type { CommerceRepository } from "./repository";

const TYPE_CODES = [
  "DZLU",
  "DXKU",
  "NWGC",
  "NXLU",
  "BWKC",
  "DZGR",
  "NZLU",
  "DXGC",
  "BWGR",
  "NZXU",
] as const;

const FAVORITE_LABELS = {
  fruit: ["桃子", "苹果", "葡萄"],
  drink: ["柠檬茶", "咖啡", "气泡水"],
  punctuation: ["加号", "句号", "问号"],
  animal: ["海豚", "狗", "猫"],
  flower: ["雏菊", "向日葵", "玫瑰"],
  wakeUpTime: ["09:00", "07:30", "10:30"],
  weather: ["凉爽大晴天", "多云", "雨天"],
  season: ["初雪时节", "盛夏", "初秋"],
} as const;

function isoFrom(now: Date, offsetMs: number): string {
  return new Date(now.getTime() + offsetMs).toISOString();
}

function makeOrder(
  now: Date,
  index: number,
  resultSessionId: string,
  productCode: Order["productCode"],
  status: Order["status"],
  paid: boolean,
  provider: Order["provider"] = "wechat",
): Order {
  const amountMinor = productCode === "personality_reveal" ? 299 : 200;
  const createdAt = isoFrom(now, -(index + 1) * 60 * 60 * 1000);
  return {
    id: `order-${index}`,
    resultSessionId,
    productCode,
    pricingVersion: COMMERCE_PRICING_VERSION,
    environment: "live",
    currency: "CNY",
    amountMinor,
    status,
    provider,
    idempotencyKey: `idem-${productCode}-${resultSessionId}`,
    legalVersions: {
      termsVersion: "terms-2026-08-v1",
      privacyVersion: "privacy-2026-08-v1",
      refundNoticeVersion: "digital-content-refund-2026-08-v1",
      minorsNoticeVersion: "minors-2026-08-v1",
    },
    paymentConsentAt: createdAt,
    createdAt,
    updatedAt: createdAt,
    paidAt: paid ? createdAt : null,
    failedAt: status === "failed" ? createdAt : null,
    canceledAt: null,
    refundedAmountMinor: status === "refunded" ? amountMinor : 0,
    lastErrorCode: status === "failed" ? "PAYMENT_FAILED" : null,
  };
}

function makePayment(
  now: Date,
  index: number,
  order: Order,
  status: Payment["status"],
): Payment {
  const createdAt = order.createdAt;
  return {
    id: `payment-${index}`,
    orderId: order.id,
    provider: order.provider ?? "wechat",
    environment: "live",
    status,
    providerPaymentId: `provider-payment-${index}`,
    providerTransactionId: `provider-txn-${index}`,
    amountMinor: order.amountMinor,
    currency: "CNY",
    paidAt: status === "succeeded" ? createdAt : null,
    failedAt: status === "failed" ? createdAt : null,
    lastProviderEventId: `event-${index}`,
    lastCallbackAt: status === "succeeded" || status === "failed" ? createdAt : null,
    callbackCount: 1,
    lastErrorCode: status === "failed" ? "PROVIDER_DECLINED" : null,
    createdAt,
    updatedAt: createdAt,
  };
}

export function createInMemoryCommerceRepository(
  now = new Date(),
): CommerceRepository {
  const resultSessions: AdminResultSession[] = Array.from(
    { length: 100 },
    (_, index) => ({
      id: `session-${index}`,
      typeCode: TYPE_CODES[index % TYPE_CODES.length],
      createdAt: isoFrom(now, -(index + 1) * 45 * 60 * 1000),
      favoriteEight: Object.fromEntries(
        Object.entries(FAVORITE_LABELS).map(([category, labels]) => [
          category,
          labels[index % labels.length],
        ]),
      ),
    }),
  );

  const orders: Order[] = [];
  const payments: Payment[] = [];
  const refunds: Refund[] = [];
  const entitlements: ResultEntitlement[] = [];

  for (let index = 0; index < 8; index += 1) {
    const session = resultSessions[index];
    const order = makeOrder(
      now,
      index,
      session.id,
      "personality_reveal",
      "paid",
      true,
    );
    orders.push(order);
    payments.push(
      makePayment(now, index, order, "succeeded"),
    );
    entitlements.push({
      resultSessionId: session.id,
      level: "personality_reveal",
      environment: "live",
      revealGrantedAt: order.paidAt,
      fullResultGrantedAt: null,
      revealSourceOrderId: order.id,
      fullResultSourceOrderId: null,
      revokedAt: null,
      revocationReason: null,
      createdAt: order.createdAt,
      updatedAt: order.createdAt,
    });
  }

  for (let index = 0; index < 3; index += 1) {
    const session = resultSessions[index];
    const order = makeOrder(
      now,
      100 + index,
      session.id,
      "full_result_upgrade",
      "paid",
      true,
      index % 2 === 0 ? "wechat" : "alipay",
    );
    orders.push(order);
    payments.push(makePayment(now, 100 + index, order, "succeeded"));
    const reveal = entitlements[index];
    entitlements[index] = {
      ...reveal,
      level: "full_result",
      fullResultGrantedAt: order.paidAt,
      fullResultSourceOrderId: order.id,
      updatedAt: order.createdAt,
    };
  }

  const failedOrder = makeOrder(
    now,
    200,
    resultSessions[10].id,
    "personality_reveal",
    "failed",
    false,
  );
  orders.push(failedOrder);
  payments.push(makePayment(now, 200, failedOrder, "failed"));

  const refundedOrder = makeOrder(
    now,
    300,
    resultSessions[11].id,
    "personality_reveal",
    "refunded",
    true,
  );
  orders.push(refundedOrder);
  payments.push(makePayment(now, 300, refundedOrder, "refunded"));
  refunds.push({
    id: "refund-1",
    orderId: refundedOrder.id,
    paymentId: payments[payments.length - 1].id,
    provider: "wechat",
    environment: "live",
    amountMinor: refundedOrder.amountMinor,
    status: "succeeded",
    reasonCode: "duplicate_charge",
    providerRefundId: "provider-refund-1",
    requestedAt: refundedOrder.createdAt,
    completedAt: refundedOrder.createdAt,
    operatorNote: null,
    createdAt: refundedOrder.createdAt,
    updatedAt: refundedOrder.createdAt,
  });

  const analyticsEvents: AnalyticsEvent[] = [
    {
      id: "analytics-1",
      occurredAt: isoFrom(now, -5 * 60 * 1000),
      eventName: "landing_viewed",
      analyticsSessionHash: "hash-1",
      resultSessionId: null,
      locale: "zhCN",
      deviceCategory: "mobile",
      metadata: { source: "direct" },
    },
    {
      id: "analytics-2",
      occurredAt: isoFrom(now, -4 * 60 * 1000),
      eventName: "assessment_started",
      analyticsSessionHash: "hash-1",
      resultSessionId: null,
      locale: "zhCN",
      deviceCategory: "mobile",
      metadata: {},
    },
    {
      id: "analytics-3",
      occurredAt: isoFrom(now, -3 * 60 * 1000),
      eventName: "assessment_completed",
      analyticsSessionHash: "hash-1",
      resultSessionId: resultSessions[0].id,
      locale: "zhCN",
      deviceCategory: "mobile",
      metadata: {},
    },
  ];

  const paymentEvents: PaymentEvent[] = [];
  const entitlementEvents: EntitlementEvent[] = [];

  return {
    async listOrders(environment = "live") {
      return orders.filter((order) => order.environment === environment);
    },
    async listPayments(environment = "live") {
      return payments.filter((payment) => payment.environment === environment);
    },
    async listRefunds(environment = "live") {
      return refunds.filter((refund) => refund.environment === environment);
    },
    async listEntitlements(environment = "live") {
      return entitlements.filter(
        (entitlement) => entitlement.environment === environment,
      );
    },
    async listPaymentEvents() {
      return paymentEvents;
    },
    async listAnalyticsEvents() {
      return analyticsEvents;
    },
    async listEntitlementEvents() {
      return entitlementEvents;
    },
    async listResultSessions() {
      return resultSessions;
    },
  };
}
