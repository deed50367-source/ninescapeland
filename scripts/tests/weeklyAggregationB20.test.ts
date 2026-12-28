import { describe, expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';
import { b20Slugs, b20Content, b20Path, b20Metadata, b20InboundLinks, B20_DATE, B20_LANGUAGES, b20Intents } from '../../src/config/weeklyAggregationB20Registry';
import { getContentDate } from '../../src/config/contentDates';
const originals = ['2026-08-28','2026-08-28','2026-07-16','2026-10-30','2026-08-28'];
describe('December 22 existing-topic update rules', () => {
  test('limits the refresh to five existing URLs with separate intents', () => {
    expect(b20Slugs.length).toBe(5);
    expect(new Set(Object.values(b20Intents)).size).toBe(5);
    const prerender = readFileSync('scripts/prerender.mjs','utf8');
    for (const slug of b20Slugs) expect(prerender.includes(`"/${slug}"`)).toBe(true);
  });
  test('preserves publication dates and changes only modification dates', () => {
    expect(B20_DATE).toBe('2026-12-22');
    for (const lang of B20_LANGUAGES) {
      const content = b20Content(b20Path(b20Slugs[0],lang));
      for (const [i,slug] of b20Slugs.entries()) {
        expect(content[slug].publishedDate).toBe(originals[i]);
        expect(getContentDate(b20Path(slug,lang))).toBe(B20_DATE);
      }
    }
  });
  test('selects the registered locale and includes the brand in bounded metadata', () => {
    for (const lang of B20_LANGUAGES) {
      const content=b20Content(b20Path(b20Slugs[0],lang));
      expect(Object.keys(content)).toEqual(b20Slugs);
      const titles=[];
      for (const slug of b20Slugs) {
        expect(content[slug].metaDescription.length).toBeLessThan(160);
        const meta=b20Metadata(content[slug].metaTitle,content[slug].metaDescription);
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
    for (const lang of B20_LANGUAGES) {
      const content=b20Content(b20Path(b20Slugs[0],lang));
      for (const slug of b20Slugs) for (const parent of content[slug].parents) {
        const links=b20InboundLinks(parent.slug,b20Path(parent.slug,lang));
        expect(links.filter(link=>link.slug===slug).length).toBe(1);
        expect(links.some(link=>link.slug===parent.slug)).toBe(false);
      }
    }
  });
  test('includes every language URL exactly once with the revised sitemap date', () => {
    const sitemap=readFileSync('public/sitemap.xml','utf8');
    const entries=[...sitemap.matchAll(/<url>([\s\S]*?)<\/url>/g)].map(m=>m[1]);
    for (const lang of B20_LANGUAGES) for (const slug of b20Slugs) {
      const loc=`<loc>https://indoorplaygroundsolution.com${b20Path(slug,lang)}</loc>`;
      const found=entries.filter(e=>e.includes(loc));
      expect(found.length).toBe(1);
      expect(found[0].includes(`<lastmod>${B20_DATE}</lastmod>`)).toBe(true);
    }
  });
  test('keeps identical source destinations and original dates across translations', () => {
    const en=b20Content('/');
    for (const lang of B20_LANGUAGES) {
      const content=b20Content(b20Path(b20Slugs[0],lang));
      for (const slug of b20Slugs) {
        expect(content[slug].sources.map(s=>s.url)).toEqual(en[slug].sources.map(s=>s.url));
        expect(content[slug].parents.map(p=>p.slug)).toEqual(en[slug].parents.map(p=>p.slug));
        expect(content[slug].rows.every(row=>row.length===content[slug].columns.length)).toBe(true);
      }
    }
  });
  test('removes unsupported figures and certification wording from the refreshed copy', () => {
    const banned = [/20\s*[-–]\s*30\s*%/, /18\s*[-–]\s*24/, /ISO\s?9001/i, /T[UÜ]V/i, /SGS/, /BS\s?5852/i, /1:8/, /89\s*[-–]\s*230/];
    for (const lang of B20_LANGUAGES) {
      const text = JSON.stringify(b20Content(b20Path(b20Slugs[0], lang)));
      for (const pattern of banned) expect(pattern.test(text)).toBe(false);
    }
  });
  test('routes every refreshed URL through the shared renderer only', () => {
    const app = readFileSync('src/App.tsx', 'utf8');
    for (const slug of b20Slugs) expect(app.includes(`path="${slug}"`)).toBe(false);
    expect(app.includes('b20Slugs.map')).toBe(true);
  });
});
