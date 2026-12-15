import { describe, expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';
import { b19Slugs, b19Content, b19Path, b19Metadata, b19InboundLinks, B19_DATE, B19_LANGUAGES, b19Intents } from '../../src/config/weeklyAggregationB19Registry';
import { getContentDate } from '../../src/config/contentDates';
const originals = ['2026-10-30','2026-10-30','2026-10-08','2026-10-22','2026-08-20'];
describe('December 15 existing-topic update rules', () => {
  test('limits the refresh to five existing URLs with separate intents', () => {
    expect(b19Slugs.length).toBe(5);
    expect(new Set(Object.values(b19Intents)).size).toBe(5);
    const prerender = readFileSync('scripts/prerender.mjs','utf8');
    for (const slug of b19Slugs) expect(prerender.includes(`"/${slug}"`)).toBe(true);
  });
  test('preserves publication dates and changes only modification dates', () => {
    expect(B19_DATE).toBe('2026-12-15');
    for (const lang of B19_LANGUAGES) {
      const content = b19Content(b19Path(b19Slugs[0],lang));
      for (const [i,slug] of b19Slugs.entries()) {
        expect(content[slug].publishedDate).toBe(originals[i]);
        expect(getContentDate(b19Path(slug,lang))).toBe(B19_DATE);
      }
    }
  });
  test('selects the registered locale and includes the brand in bounded metadata', () => {
    for (const lang of B19_LANGUAGES) {
      const content=b19Content(b19Path(b19Slugs[0],lang));
      expect(Object.keys(content)).toEqual(b19Slugs);
      const titles=[];
      for (const slug of b19Slugs) {
        expect(content[slug].metaDescription.length).toBeLessThan(160);
        const meta=b19Metadata(content[slug].metaTitle,content[slug].metaDescription);
        expect(meta.title.length).toBeLessThan(60);
        expect(meta.description.length).toBeLessThan(160);
        expect(meta.title.endsWith(' | NinescapeLand')).toBe(true);
        expect(meta.description).toBe(meta.description.trim());
        titles.push(meta.title);
      }
      expect(new Set(titles).size).toBe(5);
    }
  });
  test('returns one reciprocal destination per parent without self-links', () => {
    for (const lang of B19_LANGUAGES) {
      const content=b19Content(b19Path(b19Slugs[0],lang));
      for (const slug of b19Slugs) for (const parent of content[slug].parents) {
        const links=b19InboundLinks(parent.slug,b19Path(parent.slug,lang));
        expect(links.filter(link=>link.slug===slug).length).toBe(1);
        expect(links.some(link=>link.slug===parent.slug)).toBe(false);
      }
    }
  });
  test('includes every language URL exactly once with the revised sitemap date', () => {
    const sitemap=readFileSync('public/sitemap.xml','utf8');
    const entries=[...sitemap.matchAll(/<url>([\s\S]*?)<\/url>/g)].map(m=>m[1]);
    for (const lang of B19_LANGUAGES) for (const slug of b19Slugs) {
      const loc=`<loc>https://indoorplaygroundsolution.com${b19Path(slug,lang)}</loc>`;
      const found=entries.filter(e=>e.includes(loc));
      expect(found.length).toBe(1);
      expect(found[0].includes(`<lastmod>${B19_DATE}</lastmod>`)).toBe(true);
    }
  });
  test('keeps identical source destinations and original dates across translations', () => {
    const en=b19Content('/');
    for (const lang of B19_LANGUAGES) {
      const content=b19Content(b19Path(b19Slugs[0],lang));
      for (const slug of b19Slugs) {
        expect(content[slug].sources.map(s=>s.url)).toEqual(en[slug].sources.map(s=>s.url));
        expect(content[slug].parents.map(p=>p.slug)).toEqual(en[slug].parents.map(p=>p.slug));
        expect(content[slug].rows.every(row=>row.length===content[slug].columns.length)).toBe(true);
      }
    }
  });
});
