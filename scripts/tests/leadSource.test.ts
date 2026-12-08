import { expect, test } from "bun:test";
import { channelOf, formLabel } from "../../src/lib/leadSource";
import { parseAttribution, referrerHost } from "../../src/lib/visitAttribution";

test("lead channels", () => {
  expect(channelOf({ utm_medium: "cpc", utm_source: "google" })).toBe("Paid ads");
  expect(channelOf({ utm_source: "newsletter" })).toBe("Campaign");
  expect(channelOf({ referrer: "google.com" })).toBe("Organic search");
  expect(channelOf({ referrer: "chatgpt.com" })).toBe("AI assistant");
  expect(channelOf({ referrer: "linkedin.com" })).toBe("Social");
  expect(channelOf({ referrer: "example.org" })).toBe("Referral");
  expect(channelOf({})).toBe("Direct");
});

test("form labels", () => {
  expect(formLabel("ads_lp_mall")).toBe("Ads landing page");
  expect(formLabel("product_inquiry")).toBe("Product page form");
  expect(formLabel(null)).toBe("Not recorded");
});

test("attribution ignores own-site referrers and maps gclid to paid", () => {
  expect(referrerHost("https://www.indoorplaygroundsolution.com/a", "indoorplaygroundsolution.com")).toBeNull();
  const a = parseAttribution("https://indoorplaygroundsolution.com/es/contact?gclid=1", "https://www.google.com/", "v1234567");
  expect(a).toMatchObject({ landingPage: "/es/contact", referrer: "google.com", utmSource: "google", utmMedium: "cpc" });
});
