export interface LeadSourceFields {
  lead_source?: string | null;
  referrer?: string | null;
  utm_source?: string | null;
  utm_medium?: string | null;
}

const FORM_LABELS: Record<string, string> = {
  contact_form: "Contact form",
  product_inquiry: "Product page form",
};

/** Which form produced the lead. */
export const formLabel = (leadSource?: string | null): string => {
  if (!leadSource) return "Not recorded";
  if (leadSource.startsWith("ads_lp_")) return "Ads landing page";
  return FORM_LABELS[leadSource] ?? leadSource;
};

const SEARCH = /(^|\.)(google|bing|yahoo|duckduckgo|yandex|baidu|ecosia)\./;
const SOCIAL = /(facebook|instagram|linkedin|youtube|tiktok|pinterest|twitter|x\.com|t\.co|whatsapp)/;
const AI = /(chatgpt|openai|perplexity|claude|gemini|copilot)/;

/** Traffic channel for a visit or lead: Paid, Campaign, AI, Search, Social, Referral or Direct. */
export const channelOf = (f: LeadSourceFields): string => {
  const medium = (f.utm_medium ?? "").toLowerCase();
  if (/cpc|ppc|paid/.test(medium)) return "Paid ads";
  if (f.utm_source) return "Campaign";
  const ref = (f.referrer ?? "").toLowerCase();
  if (!ref) return "Direct";
  if (AI.test(ref)) return "AI assistant";
  if (SEARCH.test(ref)) return "Organic search";
  if (SOCIAL.test(ref)) return "Social";
  return "Referral";
};

export const INTENT_LABELS: Record<string, string> = { hot: "Hot", warm: "Warm", cold: "Cold" };
