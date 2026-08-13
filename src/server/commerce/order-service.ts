import {
  assertPurchaseEligible,
  type PurchaseEligibilityError,
} from "../../domain/commerce/entitlements";
import { getProductPricing } from "../../domain/commerce/pricing";
import type {
  CommerceEnvironment,
  EntitlementLevel,
  LegalVersionSet,
  Order,
  ProductCode,
} from "../../domain/commerce/types";
import { assertCommercialOperationsAllowed } from "../site-mode";

export function createOrderDraft({
  resultSessionId,
  productCode,
  currentEntitlementLevel,
  idempotencyKey,
  legalVersions,
  paymentConsentAt,
  environment = "live",
  now = new Date(),
}: Readonly<{
  resultSessionId: string;
  productCode: ProductCode;
  currentEntitlementLevel: EntitlementLevel | null;
  idempotencyKey: string;
  legalVersions: LegalVersionSet;
  paymentConsentAt: string;
  environment?: CommerceEnvironment;
  now?: Date;
}>): Order {
  assertCommercialOperationsAllowed();
  assertPurchaseEligible(currentEntitlementLevel, productCode);
  if (!idempotencyKey) {
    throw new Error("idempotencyKey is required.");
  }
  const pricing = getProductPricing(productCode);
  const createdAt = now.toISOString();
  return {
    id: `order-draft-${idempotencyKey}`,
    resultSessionId,
    productCode,
    pricingVersion: pricing.pricingVersion,
    environment,
    currency: pricing.currency,
    amountMinor: pricing.amountMinor,
    status: "created",
    provider: null,
    idempotencyKey,
    legalVersions,
    paymentConsentAt,
    createdAt,
    updatedAt: createdAt,
    paidAt: null,
    failedAt: null,
    canceledAt: null,
    refundedAmountMinor: 0,
    lastErrorCode: null,
  };
}

export type { PurchaseEligibilityError };
