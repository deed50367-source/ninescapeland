import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { b17Slugs, b17Content, b17Metadata } from "../../src/config/weeklyAggregationB17Registry";
import { getContentDate } from "../../src/config/contentDates";

const planned = [
  "commercial-indoor-jungle-gym-equipment",
  "pirate-ship-themed-indoor-playground-equipment",
  "space-themed-indoor-playground-equipment",
  "commercial-role-play-town-equipment",
  "2000-sqm-indoor-playground-equipment-configuration",
];
const langs = ["en", "ar", "de", "es", "pt", "fr"];
describe("December 3 new topic pages", () => {
  test("exactly the five planned URLs", () => {
    expect([...b17Slugs].sort()).toEqual([...planned].sort());
  });
  test("every language has full content and bounded metadata", () => {
    for (const lang of langs) {
      const content = b17Content(lang === "en" ? "/" : `/${lang}/`);
      for (const slug of planned) {
        const page = content[slug as keyof typeof content];
        expect(page.faq.length).toBe(4);
        const meta = b17Metadata(page.metaTitle, page.metaDescription);
        expect(meta.title.length).toBeLessThanOrEqual(60);
        expect(meta.description.length).toBeLessThanOrEqual(160);
        if (lang !== "en") expect(page.title).not.toBe(b17Content("/")[slug as keyof typeof content].title);
      }
    }
  });
  test("no payback, margin or certification promises", () => {
    const text = langs.map(l => readFileSync(`src/content/weekly-2026-12-03/${l}.json`, "utf8")).join(" ");
    expect(text).not.toMatch(/certified|TÜV|TUV|ISO 9001|\d+\s?% (margin|ROI)/i);
  });
  test("registered in sitemap, prerender and content dates", () => {
    const sitemap = readFileSync("public/sitemap.xml", "utf8");
    const prerender = readFileSync("scripts/prerender.mjs", "utf8");
    for (const slug of planned) {
      expect(getContentDate(`/${slug}`)).toBe("2026-12-03");
      expect(prerender).toContain(`"/${slug}"`);
      for (const lang of langs) expect(sitemap).toContain(`<loc>https://indoorplaygroundsolution.com${lang === "en" ? "" : `/${lang}`}/${slug}</loc>`);
    }
  });
});
