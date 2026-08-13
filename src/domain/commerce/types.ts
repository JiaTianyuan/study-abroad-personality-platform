export const COMMERCE_ENVIRONMENTS = ["live", "test"] as const;
export type CommerceEnvironment = (typeof COMMERCE_ENVIRONMENTS)[number];

export const PRODUCT_CODES = [
  "personality_reveal",
  "full_result_upgrade",
] as const;
export type ProductCode = (typeof PRODUCT_CODES)[number];

export const ORDER_STATUSES = [
  "created",
  "pending",
  "paid",
  "failed",
  "canceled",
  "expired",
  "refunded",
  "partially_refunded",
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const PAYMENT_PROVIDERS = ["wechat", "alipay"] as const;
export type PaymentProvider = (typeof PAYMENT_PROVIDERS)[number];

export const PAYMENT_STATUSES = [
  "initiated",
  "pending",
  "succeeded",
  "failed",
  "closed",
  "refunded",
  "partially_refunded",
] as const;
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

export const REFUND_STATUSES = [
  "requested",
  "pending",
  "succeeded",
  "failed",
  "canceled",
] as const;
export type RefundStatus = (typeof REFUND_STATUSES)[number];

export const ENTITLEMENT_LEVELS = [
  "personality_reveal",
  "full_result",
] as const;
export type EntitlementLevel = (typeof ENTITLEMENT_LEVELS)[number];

export const ANALYTICS_EVENT_NAMES = [
  "landing_viewed",
  "assessment_started",
  "assessment_completed",
  "free_result_viewed",
  "personality_reveal_checkout_started",
  "personality_reveal_viewed",
  "full_result_upgrade_started",
  "full_result_viewed",
  "personality_reveal_purchase_completed",
  "full_result_purchase_completed",
] as const;
export type AnalyticsEventName = (typeof ANALYTICS_EVENT_NAMES)[number];

export type LegalVersionSet = Readonly<{
  termsVersion: string;
  privacyVersion: string;
  refundNoticeVersion: string;
  minorsNoticeVersion: string;
}>;

export type Order = Readonly<{
  id: string;
  resultSessionId: string;
  productCode: ProductCode;
  pricingVersion: string;
  environment: CommerceEnvironment;
  currency: "CNY";
  amountMinor: number;
  status: OrderStatus;
  provider: PaymentProvider | null;
  idempotencyKey: string;
  legalVersions: LegalVersionSet;
  paymentConsentAt: string;
  createdAt: string;
  updatedAt: string;
  paidAt: string | null;
  failedAt: string | null;
  canceledAt: string | null;
  refundedAmountMinor: number;
  lastErrorCode: string | null;
}>;

export type Payment = Readonly<{
  id: string;
  orderId: string;
  provider: PaymentProvider;
  environment: CommerceEnvironment;
  status: PaymentStatus;
  providerPaymentId: string | null;
  providerTransactionId: string | null;
  amountMinor: number;
  currency: "CNY";
  paidAt: string | null;
  failedAt: string | null;
  lastProviderEventId: string | null;
  lastCallbackAt: string | null;
  callbackCount: number;
  lastErrorCode: string | null;
  createdAt: string;
  updatedAt: string;
}>;

export type Refund = Readonly<{
  id: string;
  orderId: string;
  paymentId: string;
  provider: PaymentProvider;
  environment: CommerceEnvironment;
  amountMinor: number;
  status: RefundStatus;
  reasonCode:
    | "duplicate_charge"
    | "paid_not_delivered"
    | "system_failure"
    | "incorrect_amount"
    | "unauthorized_or_erroneous"
    | "statutory_or_manual_review"
    | "other_reviewed";
  providerRefundId: string | null;
  requestedAt: string;
  completedAt: string | null;
  operatorNote: string | null;
  createdAt: string;
  updatedAt: string;
}>;

export type PaymentEvent = Readonly<{
  id: string;
  provider: PaymentProvider;
  providerEventId: string;
  orderId: string | null;
  paymentId: string | null;
  eventType: string;
  processingStatus:
    | "received"
    | "verified"
    | "applied"
    | "duplicate"
    | "rejected";
  payloadDigest: string | null;
  errorCode: string | null;
  createdAt: string;
}>;

export type ResultEntitlement = Readonly<{
  resultSessionId: string;
  level: EntitlementLevel;
  environment: CommerceEnvironment;
  revealGrantedAt: string | null;
  fullResultGrantedAt: string | null;
  revealSourceOrderId: string | null;
  fullResultSourceOrderId: string | null;
  revokedAt: string | null;
  revocationReason: string | null;
  createdAt: string;
  updatedAt: string;
}>;

export type EntitlementEvent = Readonly<{
  id: string;
  resultSessionId: string;
  fromLevel: EntitlementLevel | null;
  toLevel: EntitlementLevel;
  source: "payment" | "refund_review" | "operator_correction" | "migration";
  sourceOrderId: string | null;
  reasonCode: string | null;
  createdAt: string;
}>;

export type AnalyticsEvent = Readonly<{
  id: string;
  occurredAt: string;
  eventName: AnalyticsEventName;
  analyticsSessionHash: string | null;
  resultSessionId: string | null;
  locale: "zhCN" | "en" | null;
  deviceCategory: "mobile" | "desktop" | "tablet" | "unknown";
  metadata: Readonly<Record<string, string | number | boolean | null>>;
}>;
