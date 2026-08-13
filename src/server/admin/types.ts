import type {
  Order,
  Payment,
  Refund,
} from "../../domain/commerce/types";

export type AdminDateRange = "today" | "7d" | "30d" | "all";

export type AdminResultSession = Readonly<{
  id: string;
  typeCode: string;
  createdAt: string;
  favoriteEight: Readonly<Record<string, string>>;
}>;

export type AdminAnomaly = Readonly<{
  code: string;
  label: string;
  count: number;
}>;

export type AdminDashboardMetrics = Readonly<{
  lastUpdated: string;
  range: AdminDateRange;
  operational: Readonly<{
    completedTests: number;
    revealPurchases: number;
    fullUpgrades: number;
    grossMinor: number;
    refundsMinor: number;
    revenueAfterRefundsMinor: number;
    paymentSuccessRate: number;
  }>;
  conversion: Readonly<{
    revealRate: number;
    upgradeRate: number;
  }>;
  providerSplit: readonly Readonly<{
    provider: "wechat" | "alipay";
    count: number;
    amountMinor: number;
    failureCount: number;
  }>[];
  recent: Readonly<{
    orders: readonly Order[];
    payments: readonly Payment[];
    refunds: readonly Refund[];
  }>;
  anomalies: readonly AdminAnomaly[];
  distributions: Readonly<{
    personality: readonly Readonly<{
      typeCode: string;
      name: string;
      count: number;
      percentage: number;
    }>[];
    favoriteEight: readonly Readonly<{
      category: string;
      label: string;
      count: number;
      percentage: number;
    }>[];
  }>;
  analytics: Readonly<{
    consentRequired: true;
    labeledOptional: true;
    eventCounts: Readonly<Record<string, number>>;
  }>;
}>;
