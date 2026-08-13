import type {
  AnalyticsEvent,
  CommerceEnvironment,
  EntitlementEvent,
  Order,
  Payment,
  PaymentEvent,
  Refund,
  ResultEntitlement,
} from "../../domain/commerce/types";
import type { AdminResultSession } from "../admin/types";

export interface CommerceRepository {
  listOrders(environment?: CommerceEnvironment): Promise<readonly Order[]>;
  listPayments(environment?: CommerceEnvironment): Promise<readonly Payment[]>;
  listRefunds(environment?: CommerceEnvironment): Promise<readonly Refund[]>;
  listEntitlements(
    environment?: CommerceEnvironment,
  ): Promise<readonly ResultEntitlement[]>;
  listPaymentEvents(
    environment?: CommerceEnvironment,
  ): Promise<readonly PaymentEvent[]>;
  listAnalyticsEvents(): Promise<readonly AnalyticsEvent[]>;
  listEntitlementEvents(): Promise<readonly EntitlementEvent[]>;
  listResultSessions(): Promise<readonly AdminResultSession[]>;
}
