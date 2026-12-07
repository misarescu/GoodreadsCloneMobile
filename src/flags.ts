import { OpenFeature } from "@openfeature/web-sdk";

/** Evaluates a boolean flag by key; off (false) unless a provider enables it. */
export function isEnabled(key: string): boolean {
  return OpenFeature.getClient().getBooleanValue(key, false);
}

export const MOBILE_REVIEW_COUNT = "mobile-review-count";
