import "server-only";

import type { ResultEntitlementRepository } from "./types";

/**
 * Production entitlement persistence is intentionally not configured yet.
 * Returning no grant keeps restricted delivery closed until verified payment
 * entitlements have a durable server-side source.
 */
export const failClosedResultEntitlementRepository: ResultEntitlementRepository = {
  async findActiveOfferIds() {
    return null;
  },
};
