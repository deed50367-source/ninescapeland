import { describe, expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';
import { b21Slugs, b21Content, b21Path, b21Metadata, b21InboundLinks, B21_DATE, B21_LANGUAGES, b21Intents } from '../../src/config/weeklyAggregationB21Registry';
import { getContentDate } from '../../src/config/contentDates';
const originals = ['2026-09-10','2026-09-10','2026-10-08','2026-10-08','2026-09-23'];
describe('January 2 existing-topic update rules', () => {
  test('limits the refresh to five existing URLs with separate intents', () => {
    expect(b21Slugs.length).toBe(5);
    expect(new Set(Object.values(b21Intents)).size).toBe(5);
    const prerender = readFileSync('scripts/prerender.mjs','utf8');
    for (const slug of b21Slugs) expect(prerender.includes(`"/${slug}"`)).toBe(true);
  });
  test('preserves publication dates and changes only modification dates', () => {
    expect(B21_DATE).toBe('2027-01-02');
    for (const lang of B21_LANGUAGES) {
      const content = b21Content(b21Path(b21Slugs[0],lang));
      for (const [i,slug] of b21Slugs.entries()) {
        expect(content[slug].publishedDate).toBe(originals[i]);
        expect(getContentDate(b21Path(slug,lang))).toBe(B21_DATE);
      }
    }
  });
  test('selects the registered locale and includes the brand in bounded metadata', () => {
    for (const lang of B21_LANGUAGES) {
      const content=b21Content(b21Path(b21Slugs[0],lang));
      expect(Object.keys(content)).toEqual(b21Slugs);
      const titles=[];
      for (const slug of b21Slugs) {
        expect(content[slug].metaDescription.length).toBeLessThan(160);
        const meta=b21Metadata(content[slug].metaTitle,content[slug].metaDescription);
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
    for (const lang of B21_LANGUAGES) {
      const content=b21Content(b21Path(b21Slugs[0],lang));
      for (const slug of b21Slugs) for (const parent of content[slug].parents) {
        const links=b21InboundLinks(parent.slug,b21Path(parent.slug,lang));
        expect(links.filter(link=>link.slug===slug).length).toBe(1);
        expect(links.some(link=>link.slug===parent.slug)).toBe(false);
      }
    }
  });
  test('includes every language URL exactly once with the revised sitemap date', () => {
    const sitemap=readFileSync('public/sitemap.xml','utf8');
    const entries=[...sitemap.matchAll(/<url>([\s\S]*?)<\/url>/g)].map(m=>m[1]);
    for (const lang of B21_LANGUAGES) for (const slug of b21Slugs) {
      const loc=`<loc>https://indoorplaygroundsolution.com${b21Path(slug,lang)}</loc>`;
      const found=entries.filter(e=>e.includes(loc));
      expect(found.length).toBe(1);
      expect(found[0].includes(`<lastmod>${B21_DATE}</lastmod>`)).toBe(true);
    }
  });
  test('keeps identical source destinations and original dates across translations', () => {
    const en=b21Content('/');
    for (const lang of B21_LANGUAGES) {
      const content=b21Content(b21Path(b21Slugs[0],lang));
      for (const slug of b21Slugs) {
        expect(content[slug].sources.map(s=>s.url)).toEqual(en[slug].sources.map(s=>s.url));
        expect(content[slug].parents.map(p=>p.slug)).toEqual(en[slug].parents.map(p=>p.slug));
        expect(content[slug].rows.every(row=>row.length===content[slug].columns.length)).toBe(true);
      }
    }
  });
  test('removes unsupported figures and certification wording from the refreshed copy', () => {
    const banned = [/7\s*[-–]\s*21/, /4[.,]5\s*m/, /600\s*mm/, /1[.,]?500\s*mm/, /1:\d/, /ISO\s?9001/i, /T[UÜ]V/i, /SGS/, /[$€£]\s?\d/, /\d\s?%/];
    for (const lang of B21_LANGUAGES) {
      const text = JSON.stringify(b21Content(b21Path(b21Slugs[0], lang)));
      for (const pattern of banned) expect(pattern.test(text)).toBe(false);
    }
  });
  test('routes every refreshed URL through the shared renderer only', () => {
    const app = readFileSync('src/App.tsx', 'utf8');
    for (const slug of b21Slugs) expect(app.includes(`path="${slug}"`)).toBe(false);
    expect(app.includes('b21Slugs.map')).toBe(true);
  });
});
