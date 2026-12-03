import { expect, test } from "bun:test";
import { getRegionalInvestmentPage, REGIONAL_INVESTMENT_PAGES, type RegionalKey } from "../../src/config/regionalInvestmentContent";
import { getContentDate } from "../../src/config/contentDates";

const keys = Object.keys(REGIONAL_INVESTMENT_PAGES) as RegionalKey[];
const langs = ["en", "ar", "de", "es", "pt", "fr"];

test("regional investment pages publish no payback, margin or market-size figures", () => {
  for (const key of keys) for (const lang of langs) {
    const page = getRegionalInvestmentPage(key, lang);
    const text = JSON.stringify([page.title, page.description, page.metrics, page.framework, page.equipment, page.faq, page.specTable]);
    expect(text).not.toMatch(/\d+\s*[-–]\s*\d+\s*(mo|months?|%)|\$\s?\d|US\$|AU\$|NZ\$|£\d|\d+\s?%/);
  }
});

test("regional pages keep original publication dates and the December 1 revision date", () => {
  for (const key of keys) for (const lang of langs) {
    const { path, published } = REGIONAL_INVESTMENT_PAGES[key];
    expect(getRegionalInvestmentPage(key, lang).publishedAt).toBe(published);
    expect(getContentDate(`${lang === "en" ? "" : `/${lang}`}${path}`)).toBe("2026-12-01");
  }
  expect(REGIONAL_INVESTMENT_PAGES.uk.published).toBe("2026-02-25");
  expect(REGIONAL_INVESTMENT_PAGES.australia.published).toBe("2026-04-29");
});

test("every regional page has a distinct localized title", () => {
  for (const lang of langs) expect(new Set(keys.map(k => getRegionalInvestmentPage(k, lang).title)).size).toBe(keys.length);
});

test("search titles keep the country so regional pages do not share a title", () => {
  for (const lang of langs) expect(new Set(keys.map(k => getRegionalInvestmentPage(k, lang).metaTitle)).size).toBe(keys.length);
});
