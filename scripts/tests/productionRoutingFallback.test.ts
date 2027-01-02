import { describe, expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';
import { productionFallbackRules } from '../lib/productionRouting.mjs';
import { retiredRouteRules } from '../lib/cmsReleaseInventory.mjs';

const template = readFileSync(new URL('../../public/.htaccess', import.meta.url), 'utf8');
const rules = template
  .replace(/  # BEGIN GENERATED PUBLIC ROUTES[\s\S]*?  # END GENERATED PUBLIC ROUTES/, productionFallbackRules(['/faq', '/es/daycare-playground-equipment']))
  .replace(/  # BEGIN GENERATED RETIRED ROUTES[\s\S]*?  # END GENERATED RETIRED ROUTES/, retiredRouteRules(['/blog/retired-post', '/fr/products/retired-product']));

// Evaluate ordered RewriteRule patterns for absent files. Static-file handling is
// checked separately by the Apache integration check, including stale retired HTML.
function route(path: string) {
  for (const match of rules.matchAll(/^  RewriteRule (\S+) (\S+) \[([^\]]+)\]/gm)) {
    if (match[1] === '^' && match[2] === '-' && match[3] === 'L') continue; // internal REDIRECT_STATUS guard
    if (match[3].includes('301') || match[2].includes('$1')) continue;
    if (new RegExp(match[1]).test(path.replace(/^\//, ''))) {
      return match[3].includes('R=404') ? 404 : 200;
    }
  }
  throw new Error(`No final routing decision for ${path}`);
}

describe('Approved CMS-only production fallback', () => {
  test('registered topic and utility pages remain reachable', () => {
    for (const path of ['/faq', '/es/daycare-playground-equipment', '/admin/login']) expect(route(path)).toBe(200);
  });
  test('new blog and product details retain fallback in all six languages', () => {
    for (const prefix of ['', '/ar', '/de', '/es', '/pt', '/fr']) {
      for (const kind of ['blog', 'products']) {
        expect(route(`${prefix}/${kind}/new-cms-page`)).toBe(200);
        expect(route(`${prefix}/${kind}/new-cms-page/`)).toBe(200);
      }
    }
  });
  test('unknown non-CMS pages return 404 in all six languages', () => {
    for (const prefix of ['', '/ar', '/de', '/es', '/pt', '/fr']) expect(route(`${prefix}/not-a-real-page`)).toBe(404);
  });
  test('retired CMS pages take precedence over the CMS fallback', () => {
    for (const path of ['/blog/retired-post', '/blog/retired-post/index.html', '/fr/products/retired-product/']) expect(route(path)).toBe(404);
  });
  test('missing files, unsupported languages and nested CMS paths are not granted fallback', () => {
    for (const path of ['/assets/missing.png', '/blog/missing.jpg', '/it/blog/article', '/blog/article/extra', '/products/article/extra']) expect(route(path)).toBe(404);
  });
});