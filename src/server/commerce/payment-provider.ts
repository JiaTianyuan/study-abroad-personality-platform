import type { PaymentProvider } from "../../domain/commerce/types";

export interface PaymentProviderAdapter {
  readonly provider: PaymentProvider;
  createPayment(input: unknown): Promise<unknown>;
  verifyCallback(input: unknown): Promise<unknown>;
  queryPayment(input: unknown): Promise<unknown>;
  createRefund(input: unknown): Promise<unknown>;
}

/**
 * Future WeChat Pay and Alipay implementations plug in here. No provider APIs
 * are called in this task.
 */
export const PAYMENT_PROVIDER_ADAPTERS: Readonly<
  Partial<Record<PaymentProvider, PaymentProviderAdapter>>
> = {};
