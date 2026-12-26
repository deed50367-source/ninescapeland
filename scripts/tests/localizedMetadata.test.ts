import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { locationPages } from "../../src/config/locationPages";
import { locationMetadata } from "../../src/config/locationMetadata";
import { boundedSiteMetadata } from "../../src/lib/seoMetadata";

const languages = ["en", "es", "pt", "de", "fr", "ar"];
const keys = ["activePlayRunning", "officeWellness", "trampolineParkFEC", "gamifiedAttractions", "maintenanceWarranty", "customerTestimonials", "terms", "privacy"];

test("country page identity survives shortening in all six languages", () => {
  const rows = languages.flatMap(lang => locationPages.flatMap(location => {
    const meta = locationMetadata(location, lang);
    return meta ? [boundedSiteMetadata(meta.title, meta.description)] : [];
  }));
  expect(rows.length).toBe(60);
  expect(new Set(rows.map(row => row.title)).size).toBe(60);
  expect(new Set(rows.map(row => row.description)).size).toBe(60);
  for (const row of rows) {
    expect(row.title.length).toBeLessThan(60);
    expect(row.description.length).toBeLessThan(160);
  }
  expect(locationMetadata(locationPages.find(page => page.slug === "indoorplaygroundsolution-uk-supplier-review")!, "fr")).toBeUndefined();
});

test("served SEO keys stay unique after shortening across six languages", () => {
  const rows = languages.flatMap(lang => {
    const source = JSON.parse(readFileSync(`src/i18n/locales/${lang}.json`, "utf8"));
    const served = lang === "en" ? source : JSON.parse(readFileSync(`public/locales/${lang}.json`, "utf8"));
    return keys.map(key => {
      return boundedSiteMetadata(served.seo[key].title, served.seo[key].description);
    });
  });
  expect(new Set(rows.map(row => row.title)).size).toBe(rows.length);
  expect(new Set(rows.map(row => row.description)).size).toBe(rows.length);
});

test("industry-specific intent remains visible in the emitted short titles", () => {
  for (const lang of languages) {
    const source = JSON.parse(readFileSync(`src/i18n/locales/${lang}.json`, "utf8"));
    const served = lang === "en" ? source : JSON.parse(readFileSync(`public/locales/${lang}.json`, "utf8"));
    const titles = ["realEstate", "legal", "education"].map(key => {
      return boundedSiteMetadata(served.industryPages[key].seo.title, "Description").title;
    });
    expect(new Set(titles).size).toBe(3);
  }
});

test("legacy topic and exhibition metadata has six distinct localized outputs", () => {
  const topics = ["accessible-indoor-playground-design-for-disabilities", "after-school-program-indoor-play-equipment", "home-playroom-design-for-toddlers", "homeschool-coop-indoor-play-solutions", "how-to-design-an-educational-indoor-play-area", "indoor-pe-equipment-for-schools", "indoor-playground-business-plan", "indoor-playground-equipment-for-early-childhood-centers", "indoor-playground-total-cost-of-ownership", "indoor-summer-camp-playground-ideas", "interactive-play-equipment-for-learning-centers", "montessori-indoor-playground-design", "screen-free-play-alternatives-for-kids", "tuv-certified-playground-equipment-supplier"];
  const rows = languages.flatMap(lang => {
    const file = lang === "en" ? "src/i18n/locales/en.json" : `public/locales/${lang}.json`;
    const locale = JSON.parse(readFileSync(file, "utf8"));
    return [
      ...topics.map(key => boundedSiteMetadata(locale.seo[key].title, locale.seo[key].description)),
      ...["iaapa", "taape"].map(key => boundedSiteMetadata(locale[key].metaTitle, locale[key].metaDesc)),
    ];
  });
  expect(rows.length).toBe(96);
  expect(new Set(rows.map(row => row.title)).size).toBe(96);
  expect(new Set(rows.map(row => row.description)).size).toBe(96);
  for (const row of rows) {
    expect(row.title.length).toBeLessThan(60);
    expect(row.description.length).toBeLessThan(160);
  }
});