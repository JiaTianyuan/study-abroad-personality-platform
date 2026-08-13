import "server-only";

import type { ResultEntitlementRepository } from "./types";

/**
 * Public portfolio product decision: every owned Result Session is granted
 * full-result access immediately. No payment, order, or checkout is involved.
 * Ownership still requires the visitor-cookie HMAC and an active session.
 */
export const portfolioResultEntitlementRepository: ResultEntitlementRepository = {
  async findActiveOfferIds() {
    return ["personality-reveal", "full-result-upgrade"];
  },
};
