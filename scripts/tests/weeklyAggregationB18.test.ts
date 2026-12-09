import { describe, expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';
import { b18Slugs, b18Content, b18Path, b18Language, b18Metadata, b18InboundLinks, b18Intents, B18_LANGUAGES, B18_DATE, b18PublishedDates } from '../../src/config/weeklyAggregationB18Registry';
import { getContentDate } from '../../src/config/contentDates';

const expected = [
  'toddler-soft-play-area-design',
  'hygienic-indoor-playground-for-infants',
  'safe-indoor-playground-equipment-for-small-spaces',
  'restaurant-indoor-playground-layout-design',
  'indoor-playground-cafe-business-model',
];
const originalDates = {
  'toddler-soft-play-area-design': '2026-10-15',
  'hygienic-indoor-playground-for-infants': '2026-08-14',
  'safe-indoor-playground-equipment-for-small-spaces': '2026-08-14',
  'restaurant-indoor-playground-layout-design': '2026-10-15',
  'indoor-playground-cafe-business-model': '2026-10-15',
};

describe('December 9 existing-topic refresh', () => {
  test('updates exactly five existing destinations with separate intents', () => {
    expect([...b18Slugs].sort()).toEqual([...expected].sort());
    expect(new Set(Object.values(b18Intents)).size).toBe(5);
  });
  test('retains original dates while recording the December 9 revision', () => {
    expect(b18PublishedDates).toEqual(originalDates);
    expect(B18_DATE).toBe('2026-12-09');
    for (const lang of B18_LANGUAGES) {
      const content = b18Content(b18Path(expected[0], lang));
      for (const slug of b18Slugs) {
        expect(content[slug].publishedDate).toBe(originalDates[slug]);
        expect(getContentDate(b18Path(slug, lang))).toBe('2026-12-09');
      }
    }
  });
  test('resolves all six languages without nested prefixes or English fallback', () => {
    expect([...B18_LANGUAGES].sort()).toEqual(['ar', 'de', 'en', 'es', 'fr', 'pt']);
    for (const lang of B18_LANGUAGES) {
      for (const slug of b18Slugs) {
        const path = b18Path(slug, lang);
        expect(path).toBe(`${lang === 'en' ? '' : `/${lang}`}/${slug}`);
        expect(b18Language(path)).toBe(lang);
        expect(Object.keys(b18Content(path)).sort()).toEqual([...expected].sort());
      }
    }
  });
  test('keeps brand-inclusive titles below 60 and descriptions below 160 characters', () => {
    for (const lang of B18_LANGUAGES) {
      const content = b18Content(b18Path(expected[0], lang));
      const titles = b18Slugs.map(slug => {
        const metadata = b18Metadata(content[slug].metaTitle, content[slug].metaDescription);
        expect(metadata.title.length).toBeLessThan(60);
        expect(metadata.description.length).toBeLessThan(160);
        expect(metadata.title).toBe(metadata.title.trim());
        expect(metadata.description).toBe(metadata.description.trim());
        return metadata.title;
      });
      expect(new Set(titles).size).toBe(5);
    }
  });
  test('keeps every translated destination in sitemap and existing prerender inventory', () => {
    const sitemap = readFileSync('public/sitemap.xml', 'utf8');
    const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1]);
    const prerender = readFileSync('scripts/prerender.mjs', 'utf8');
    for (const slug of b18Slugs) {
      expect(prerender).toContain(`"/${slug}"`);
      for (const lang of B18_LANGUAGES) expect(urls.filter(url => url === `https://indoorplaygroundsolution.com${b18Path(slug, lang)}`).length).toBe(1);
    }
  });
  test('provides reciprocal, deduplicated parent destinations in each language', () => {
    for (const lang of B18_LANGUAGES) {
      const content = b18Content(b18Path(expected[0], lang));
      for (const slug of b18Slugs) {
        expect(content[slug].parents.length).toBeGreaterThanOrEqual(2);
        for (const parent of content[slug].parents) {
          const links = b18InboundLinks(parent.slug, b18Path(parent.slug, lang));
          expect(links.filter(link => link.slug === slug).length).toBe(1);
          expect(new Set(links.map(link => link.slug)).size).toBe(links.length);
        }
      }
    }
  });
});
