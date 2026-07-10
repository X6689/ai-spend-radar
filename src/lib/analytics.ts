export const analyticsEvents = [
  "landing_viewed",
  "calculator_opened",
  "example_stack_loaded",
  "subscription_added",
  "subscription_removed",
  "overlap_detected",
  "cut_list_viewed",
  "csv_exported",
  "summary_copied",
  "audit_started",
  "audit_submitted",
] as const;

export type AnalyticsEventName = (typeof analyticsEvents)[number];
export type AnalyticsProperties = Record<
  string,
  string | number | boolean | null | undefined
>;

export function trackEvent(
  name: AnalyticsEventName,
  properties: AnalyticsProperties = {},
) {
  if (process.env.NODE_ENV === "development") {
    console.info("[AI Spend Radar analytics]", { name, properties });
  }

  // Future analytics adapters should be connected here without changing callers.
}
