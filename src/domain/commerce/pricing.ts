import type { ProductCode } from "./types";

export const COMMERCE_PRICING_VERSION = "pricing-2026-08-v1" as const;
export const COMMERCE_CURRENCY = "CNY" as const;

export const PRODUCT_PRICING = {
  personality_reveal: {
    productCode: "personality_reveal",
    pricingVersion: COMMERCE_PRICING_VERSION,
    currency: COMMERCE_CURRENCY,
    amountMinor: 299,
  },
  full_result_upgrade: {
    productCode: "full_result_upgrade",
    pricingVersion: COMMERCE_PRICING_VERSION,
    currency: COMMERCE_CURRENCY,
    amountMinor: 200,
  },
} as const satisfies Readonly<
  Record<
    ProductCode,
    Readonly<{
      productCode: ProductCode;
      pricingVersion: typeof COMMERCE_PRICING_VERSION;
      currency: typeof COMMERCE_CURRENCY;
      amountMinor: number;
    }>
  >
>;

export function getProductPricing(productCode: ProductCode) {
  return PRODUCT_PRICING[productCode];
}

export function assertServerPricing(
  productCode: ProductCode,
  amountMinor: number,
  currency: string,
): void {
  const pricing = getProductPricing(productCode);
  if (
    amountMinor !== pricing.amountMinor ||
    currency !== pricing.currency
  ) {
    throw new Error(
      `Pricing mismatch for ${productCode}: expected ${pricing.amountMinor} ${pricing.currency}, received ${amountMinor} ${currency}.`,
    );
  }
}
