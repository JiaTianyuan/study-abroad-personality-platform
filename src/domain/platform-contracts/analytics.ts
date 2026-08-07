import {
  TYPE_SYSTEM_VERSION,
  type Locale,
  type PersonalityTypeCode,
  type TestMode,
} from "../type-system";
import type {
  IsoUtcTimestamp,
  Platform,
  VersionIdentifier,
} from "./types";

export const ANALYTICS_EVENT_CONTRACT_VERSION = "analytics-events-v1" as const;

export const APPROVED_BETA_ANALYTICS_EVENTS = [
  "landing_viewed",
  "test_started",
  "test_completed",
  "result_viewed",
  "share_initiated",
  "referral_opened",
  "referred_test_started",
  "referred_test_completed",
] as const;

export type AnalyticsEventName =
  (typeof APPROVED_BETA_ANALYTICS_EVENTS)[number];

type AnalyticsEventPropertiesByName = Readonly<{
  landing_viewed: undefined;
  test_started: Readonly<{ mode: TestMode }>;
  test_completed: Readonly<{
    mode: TestMode;
    typeSystemVersion: typeof TYPE_SYSTEM_VERSION;
    resultTypeCode: PersonalityTypeCode;
  }>;
  result_viewed: Readonly<{
    typeSystemVersion: typeof TYPE_SYSTEM_VERSION;
    resultTypeCode: PersonalityTypeCode;
    resultContentVersion: VersionIdentifier;
  }>;
  share_initiated: Readonly<{
    typeSystemVersion: typeof TYPE_SYSTEM_VERSION;
    resultTypeCode: PersonalityTypeCode;
    resultContentVersion: VersionIdentifier;
    shareTemplateId: string;
  }>;
  referral_opened: undefined;
  referred_test_started: Readonly<{ mode: TestMode }>;
  referred_test_completed: Readonly<{
    mode: TestMode;
    typeSystemVersion: typeof TYPE_SYSTEM_VERSION;
    resultTypeCode: PersonalityTypeCode;
  }>;
}>;

type AnalyticsEventBase<TName extends AnalyticsEventName> = Readonly<{
  eventId: string;
  eventName: TName;
  eventVersion: typeof ANALYTICS_EVENT_CONTRACT_VERSION;
  occurredAt: IsoUtcTimestamp;
  platform: Platform;
  locale: Locale;
}>;

export type AnalyticsEventEnvelope<
  TName extends AnalyticsEventName = AnalyticsEventName,
> = TName extends AnalyticsEventName
  ? AnalyticsEventPropertiesByName[TName] extends undefined
    ? AnalyticsEventBase<TName> & Readonly<{ properties?: never }>
    : AnalyticsEventBase<TName> &
        Readonly<{ properties: AnalyticsEventPropertiesByName[TName] }>
  : never;

export function isAnalyticsEventName(
  value: unknown,
): value is AnalyticsEventName {
  return (
    typeof value === "string" &&
    APPROVED_BETA_ANALYTICS_EVENTS.some((eventName) => eventName === value)
  );
}
