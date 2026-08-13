import type {
  AnalyticsEvent,
  AnalyticsEventName,
} from "./types";

export const ANALYTICS_METADATA_ALLOWLIST = {
  landing_viewed: ["source", "locale"],
  assessment_started: ["source", "locale"],
  assessment_completed: ["locale"],
  free_result_viewed: ["locale"],
  personality_reveal_checkout_started: ["locale"],
  personality_reveal_viewed: ["locale"],
  full_result_upgrade_started: ["locale"],
  full_result_viewed: ["locale"],
  personality_reveal_purchase_completed: ["locale", "product_code"],
  full_result_purchase_completed: ["locale", "product_code"],
} as const satisfies Readonly<Record<AnalyticsEventName, readonly string[]>>;

export function isAnalyticsConsentGranted(consent: boolean): boolean {
  return consent === true;
}

export function assertAnalyticsMetadataAllowed(
  eventName: AnalyticsEventName,
  metadata: Readonly<Record<string, unknown>>,
): void {
  const allowed = ANALYTICS_METADATA_ALLOWLIST[eventName];
  for (const key of Object.keys(metadata)) {
    if (!(allowed as readonly string[]).includes(key)) {
      throw new Error(
        `Analytics metadata key "${key}" is not allowed for ${eventName}.`,
      );
    }
  }
}

export function createAnalyticsEventIfConsented({
  consent,
  id,
  occurredAt,
  eventName,
  analyticsSessionHash,
  resultSessionId,
  locale,
  deviceCategory,
  metadata,
}: Readonly<{
  consent: boolean;
  id: string;
  occurredAt: string;
  eventName: AnalyticsEventName;
  analyticsSessionHash: string | null;
  resultSessionId: string | null;
  locale: "zhCN" | "en" | null;
  deviceCategory: "mobile" | "desktop" | "tablet" | "unknown";
  metadata: Readonly<Record<string, unknown>>;
}>): AnalyticsEvent | null {
  if (!isAnalyticsConsentGranted(consent)) return null;
  assertAnalyticsMetadataAllowed(eventName, metadata);
  return {
    id,
    occurredAt,
    eventName,
    analyticsSessionHash,
    resultSessionId,
    locale,
    deviceCategory,
    metadata: metadata as AnalyticsEvent["metadata"],
  };
}
