import { supabase } from "@/integrations/supabase/client";

/** First-touch attribution for the current browser tab, kept in sessionStorage. */
export interface VisitAttribution {
  visitId: string;
  landingPage: string;
  referrer: string | null;
  utmSource: string | null;
  utmMedium: string | null;
  utmCampaign: string | null;
}

const KEY = "__ns_visit_attr_v1";
const clip = (v: string | null | undefined, n: number) => (v ? v.slice(0, n) : null);

export const referrerHost = (referrer: string | null | undefined, ownHost: string): string | null => {
  if (!referrer) return null;
  try {
    const host = new URL(referrer).hostname.replace(/^www\./, "");
    return host && host !== ownHost.replace(/^www\./, "") ? host.slice(0, 255) : null;
  } catch {
    return null;
  }
};

export const parseAttribution = (href: string, referrer: string, visitId: string): VisitAttribution => {
  const url = new URL(href);
  const p = url.searchParams;
  return {
    visitId,
    landingPage: url.pathname.slice(0, 300),
    referrer: referrerHost(referrer, url.hostname),
    utmSource: clip(p.get("utm_source") || (p.get("gclid") ? "google" : null), 100),
    utmMedium: clip(p.get("utm_medium") || (p.get("gclid") ? "cpc" : null), 100),
    utmCampaign: clip(p.get("utm_campaign"), 150),
  };
};

export const getVisitAttribution = (): VisitAttribution | null => {
  if (typeof window === "undefined") return null;
  try {
    const saved = sessionStorage.getItem(KEY);
    if (saved) return JSON.parse(saved) as VisitAttribution;
    const id = crypto.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2, 12)}`;
    const attr = parseAttribution(window.location.href, document.referrer, id);
    sessionStorage.setItem(KEY, JSON.stringify(attr));
    return attr;
  } catch {
    return null;
  }
};

/** Fields to attach to an inquiry insert. */
export const leadAttributionFields = (leadSource: string) => {
  const a = getVisitAttribution();
  return {
    lead_source: leadSource.slice(0, 100),
    source_page: typeof window !== "undefined" ? window.location.pathname.slice(0, 300) : null,
    landing_page: a?.landingPage ?? null,
    referrer: a?.referrer ?? null,
    utm_source: a?.utmSource ?? null,
    utm_medium: a?.utmMedium ?? null,
    utm_campaign: a?.utmCampaign ?? null,
  };
};

const shouldRecord = () => {
  if (typeof window === "undefined" || navigator.webdriver) return false;
  const h = window.location.hostname;
  return h !== "localhost" && h !== "127.0.0.1" && !h.startsWith("id-preview--") && !h.includes("lovableproject.com");
};

export const recordPageView = (path: string) => {
  if (!shouldRecord() || path.startsWith("/admin")) return;
  const a = getVisitAttribution();
  if (!a) return;
  const lang = path.match(/^\/(ar|de|es|pt|fr)(\/|$)/)?.[1] ?? "en";
  const device = /Mobi|Android/i.test(navigator.userAgent) ? "mobile" : /iPad|Tablet/i.test(navigator.userAgent) ? "tablet" : "desktop";
  void supabase.from("site_page_views").insert({
    visit_id: a.visitId.slice(0, 64),
    path: path.slice(0, 300),
    language: lang,
    referrer_host: a.referrer,
    utm_source: a.utmSource,
    utm_medium: a.utmMedium,
    utm_campaign: a.utmCampaign,
    device,
  }).then(() => undefined, () => undefined);
};
