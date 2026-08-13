import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { createInMemoryCommerceRepository } from "../commerce/in-memory-repository";
import { getAdminDashboardMetrics } from "./metrics";

describe("admin metrics", () => {
  it("computes exact operational metrics from live fixtures", async () => {
    const now = new Date("2026-08-14T00:00:00.000Z");
    const metrics = await getAdminDashboardMetrics({
      repository: createInMemoryCommerceRepository(now),
      range: "all",
      now,
    });

    expect(metrics.operational.completedTests).toBe(100);
    expect(metrics.operational.revealPurchases).toBe(9);
    expect(metrics.operational.fullUpgrades).toBe(3);
    expect(metrics.operational.grossMinor).toBe(3291);
    expect(metrics.operational.refundsMinor).toBe(299);
    expect(metrics.operational.revenueAfterRefundsMinor).toBe(2992);
    expect(metrics.conversion.revealRate).toBeCloseTo(0.09, 5);
    expect(metrics.conversion.upgradeRate).toBeCloseTo(1 / 3, 5);
    expect(metrics.operational.paymentSuccessRate).toBeCloseTo(11 / 12, 5);
    expect(metrics.distributions.personality.length).toBeGreaterThan(0);
    expect(metrics.distributions.favoriteEight.length).toBeGreaterThan(0);
    expect(metrics.analytics.labeledOptional).toBe(true);
  });

  it("never returns sensitive secrets or raw answers", async () => {
    const metrics = await getAdminDashboardMetrics({
      repository: createInMemoryCommerceRepository(),
      range: "all",
    });
    const serialized = JSON.stringify(metrics);
    expect(serialized).not.toMatch(
      /ADMIN_ACCESS_PASSWORD|ADMIN_COOKIE_SECRET|SITE_PRIVATE_ACCESS_PASSWORD|question:quick-81-v1/,
    );
  });
});
