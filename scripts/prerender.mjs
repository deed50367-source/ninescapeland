#!/usr/bin/env node
/**
 * Static HTML Prerender Script for SEO
 * 
 * Generates static HTML files for all routes so search engine crawlers
 * can index full page content instead of an empty SPA shell.
 * 
 * Usage:
 *   1. npm run build          (normal Vite build)
 *   2. npm run prerender      (generate static HTML in dist/)
 *   Or combined:
 *   npm run build:static      (build + prerender)
 * 
 * Requirements:
 *   npm install -D puppeteer
 */

import { launch } from "puppeteer";
import { createServer } from "http";
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "fs";
import { join, extname, dirname } from "path";
import { fileURLToPath } from "url";
import { routeHeadReady, metadataCollisions } from "./lib/prerenderHead.mjs";
import { browserRouteReady } from "./lib/prerenderReady.mjs";
import { normalizePrerenderDocument } from "./lib/prerenderDocument.mjs";
import { cmsPublicRoutes, productionFallbackRules } from "./lib/productionRouting.mjs";
import { releaseRouteInventory, retiredRouteRules, releaseSitemap } from "./lib/cmsReleaseInventory.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const DIST_DIR = join(__dirname, "..", "dist");
// CSS that Vite injects as inline <style> for async chunks. Collected across all routes
// and written once to dist/assets/prerender-styles.css so each static HTML stays small.
const EXTRACTED_CSS = new Set();
const FAILED_ROUTES = [];
const CAPTURED_METADATA = new Map();
const PORT = 4173;
const BASE_URL = `http://localhost:${PORT}`;

// All core routes to prerender
const CORE_ROUTES = [
  "/commercial-indoor-jungle-gym-equipment",
  "/pirate-ship-themed-indoor-playground-equipment",
  "/space-themed-indoor-playground-equipment",
  "/commercial-role-play-town-equipment",
  "/2000-sqm-indoor-playground-equipment-configuration",
  "/blog/indoor-playground-air-quality",
  "/blog/soft-play-disinfectant-compatibility",
  "/blog/indoor-playground-quiet-hours",
  "/blog/playground-supervision-checklist",
  "/blog/church-playground-volunteer-training",
  "/blog/indoor-playground-fire-safety",
  "/blog/playground-equipment-drawing-revision-control",
  "/blog/playground-equipment-unloading",
  "/blog/playground-theme-licensing",
  "/blog/role-play-equipment-storage",
  "/blog/toddler-soft-play-equipment",
  "/blog/infant-indoor-play-area",
  "/blog/small-indoor-playground-equipment",
  "/blog/restaurant-playground-equipment",
  "/blog/indoor-playground-cafe-equipment",
  "/blog/indoor-playground-party-guest-count",
  "/blog/indoor-playground-outside-food-policy",
  "/blog/indoor-playground-party-decoration-rules",
  "/blog/indoor-playground-party-cancellation-policy",
  "/blog/indoor-playground-lost-property-policy",
  "/blog/indoor-playground-rules",
  "/blog/indoor-playground-membership",
  "/blog/indoor-playground-waiver",
  "/blog/soft-play-booking",
  "/blog/used-indoor-playground-equipment",
  "/blog/airport-play-area-design",
  "/blog/apartment-indoor-playroom-equipment",
  "/blog/gym-kids-club-equipment-planning",

  "/ninja-warrior-course-for-kids-indoor-playground",
  "/complete-indoor-play-center-solutions",
  "/commercial-indoor-playground-slide-selection",
  "/commercial-indoor-playground-netting",
  "/indoor-playground-equipment-import-shipping-terms",
  "/indoor-playground-factory-acceptance-checklist",
  "/multi-site-indoor-playground-equipment-procurement",

  "/private-indoor-playground-party-room-design",
  "/first-birthday-soft-play-equipment-for-venues",
  "/commercial-indoor-playground-tunnels-and-tubes",
  "/vacant-mall-unit-indoor-playground-conversion",
  "/hotel-resort-indoor-play-amenity-design",
  "/",
  "/404",
  "/about-us",
  "/products",
  "/products/indoor-playground",
  "/products/trampoline-park",
  "/products/ninja-course",
  "/products/soft-play",
  "/process",
  "/projects",
  "/contact",
  "/faq",
  "/blog",
  // Weekly blog originals share a slug across all six language versions.
  "/blog/indoor-playground-party-room-turnover",
  "/blog/ninja-birthday-party",
  "/blog/indoor-playground-theme-design-brief",
  "/blog/loose-parts-play-equipment",
  "/blog/indoor-playground-project-scope",
  "/blog/indoor-playground-slide-clearance",
  "/blog/playground-netting-inspection",
  "/blog/indoor-playground-shipping-documents",
  "/blog/indoor-playground-pre-shipment-inspection",
  "/blog/indoor-playground-equipment-standardization",
  "/blog/indoor-playground-ceiling-height",
  "/blog/playground-replacement-parts",
  "/blog/indoor-playground-cleaning",
  "/blog/playground-inspection-checklist",
  "/blog/indoor-playground-insurance-cost",
  "/blog/indoor-play-area",
  "/blog/soft-play-equipment",
  "/blog/sensory-room-equipment",
  "/blog/indoor-playground-ideas",
  "/blog/social-skills-activities-for-kids",
  "/blog/toddler-indoor-playground",
  "/blog/autism-friendly-indoor-playground-equipment",
  "/blog/paid-indoor-playground-vs-free-indoor-playground",
  "/blog/indoor-playground-renovation",
  "/blog/mall-indoor-playground",
  "/case-studies",
  "/best-indoorplaygroundsolution-active-play-for-running-facilities",
  "/indoorplaygroundsolution-office-wellness-solutions",
  "/soft-play-equipment-shopping-mall-solutions",
  "/trampoline-park-fec-solutions",
  "/gamified-attractions-manufacturer",
  "/custom-indoor-playground-cost-free-3d-design",
  "/themed-indoor-playground-design",
  "/sensory-inclusive-play-equipment",
  "/iaapa-asia-2026-hong-kong",
  "/taape-2026-bangkok",
  "/indoor-playground-roi-analysis-uk",
  "/indoor-playground-roi-canada",
  "/indoor-pe-equipment-for-schools",
  "/montessori-indoor-playground-design",
  "/homeschool-coop-indoor-play-solutions",
  "/indoor-summer-camp-playground-ideas",
  "/hygienic-indoor-playground-for-infants",
  "/home-playroom-design-for-toddlers",
  "/safe-indoor-playground-equipment-for-small-spaces",
  "/accessible-indoor-playground-design-for-disabilities",
  "/commercial-indoor-playground-flooring-and-mats",
  "/indoor-playground-business-plan",
  "/family-entertainment-center-business-plan",
  "/inclusive-play-center-design-for-children",
  "/preschool-playground-equipment-and-soft-play-design",
  "/turnkey-indoor-playground-installation-services",
  "/soft-play-equipment-supplier-cost-breakdown",
  "/tuv-certified-playground-equipment-supplier",
  "/safe-indoor-play-areas-for-6-year-olds",
  "/how-to-design-an-educational-indoor-play-area",
  "/indoor-playground-equipment-for-early-childhood-centers",
  "/interactive-play-equipment-for-learning-centers",
  "/modular-reconfigurable-indoor-play-equipment",
  // Weekly aggregation pages (batch 6)
  "/after-school-program-indoor-play-equipment",
  "/daycare-indoor-playground-equipment",
  "/church-indoor-playground-equipment",
  "/screen-free-play-alternatives-for-kids",
  "/indoor-playground-total-cost-of-ownership",
  // Investment / ROI hub + per-country guides
  "/investment-opportunity",
  "/investment-opportunity/indoor-playground-investment-australia",
  "/investment-opportunity/indoor-playground-investment-new-zealand",
  "/investment-opportunity/indoor-playground-investment-uae",
  "/investment-opportunity/indoor-playground-investment-saudi-arabia",
  "/investment-opportunity/indoor-playground-investment-mexico",
  "/investment-opportunity/indoor-playground-investment-brazil",
  // Trust hub pages
  "/safety-certifications",
  "/customer-testimonials",
  "/maintenance-warranty",
  // Location pages
  "/locations/indoor-playground-equipment-usa",
  "/locations/indoor-playground-equipment-uk",
  "/locations/indoor-playground-equipment-uae",
  "/locations/indoor-playground-equipment-saudi-arabia",
  "/locations/indoor-playground-equipment-australia",
  "/locations/indoor-playground-equipment-canada",
  "/locations/indoor-playground-equipment-germany",
  "/locations/indoor-playground-equipment-india",
  "/locations/indoor-playground-equipment-mexico",
  "/locations/indoor-playground-equipment-brazil",
  // Industry/market landing pages
  "/market/best-indoor-playground-solution-for-real-estate",
  "/market/pediatric-indoor-playground-solution-for-healthcare",
  "/market/educational-indoor-playground-solution-for-schools",
  "/market/ecommerce-retailtainment-indoor-playground-solution",
  "/market/finance-sector-indoor-playground-solution",
  "/market/best-indoor-playground-solution-for-legal-offices",
  "/market/experiential-marketing-indoor-playground-solutions",
  "/market/hr-workplace-wellness-indoor-playground",
  "/market/logistics-hub-indoor-playground-solutions",
  "/market/manufacturing-facility-indoor-playground-safety",
  // Trust pages
  "/privacy",
  "/terms",
];

const LANGUAGES = ["es", "pt", "de", "fr", "ar"];

// Google Ads landing pages — English only (no language variants)
const ENGLISH_ONLY_ROUTES = [
  "/lp/indoor-playground-equipment",
  "/lp/trampoline-park-equipment",
  "/lp/privacy",
  // Weekly education/solution aggregation pages (English only)
  "/educational-benefits-of-indoor-play-centers",
  "/safety-standards-for-trampoline-park-equipment",
  "/custom-soft-play-equipment-manufacturer-for-schools",
  "/indoor-play-center-educational-activities-by-age",
  "/how-to-create-active-learning-environment",
  "/kinesthetic-learning-equipment-benefits",
  "/designing-sensory-play-areas-for-education",
  "/indoor-trampoline-park-business-for-schools",
  // Weekly aggregation pages (batch 7, English originals)
  "/how-to-fund-school-playground-equipment",
  "/inclusive-indoor-play-equipment-special-education",
  "/free-3d-design-for-indoor-play-center",
  "/durable-soft-play-equipment-title-1-schools",
  "/astm-certified-commercial-trampoline-park-supplier",
  "/ninja-course-equipment-indoor-education-centers",
  // Weekly aggregation pages (batch 8, English originals)
  "/indoor-playground-equipment-factory-direct-price",
  "/commercial-indoor-playground-profit-margin",
  "/kids-education-combo-play-center-layout-ideas",
  "/gross-motor-play-equipment-for-preschoolers",
  "/indoor-playground-maintenance-and-cleaning-guide",
  "/indoor-trampoline-park-layout-design",
  "/indoor-playground-cafe-business-model",
  "/restaurant-indoor-playground-layout-design",
  "/commercial-indoor-playground-equipment-for-sale",
  "/indoor-playground-franchise-vs-independent",
  "/toddler-soft-play-area-design",
  "/cooperative-play-equipment-for-schools",
  "/how-indoor-playgrounds-improve-child-coordination",
  "/small-indoor-playground-business-on-a-budget",
  "/soft-play-foam-and-material-specifications",
  "/indoor-playground-equipment-indonesia",
  "/how-to-start-an-indoor-playground-business-2026",
  "/homeschool-gym-indoor-play-facility",
  "/sensory-playground-equipment-by-sensory-system",
  "/active-play-curriculum-for-indoor-play-centers",
  "/trampoline-park-and-ninja-course-builder",
  "/custom-playground-manufacturer-certification-checklist",
  "/astm-certified-indoor-playground-structures",
];

// Generate all routes (English + other languages)
function generateAllRoutes() {
  const routes = [...CORE_ROUTES];
  for (const lang of LANGUAGES) {
    for (const route of CORE_ROUTES) {
      routes.push(route === "/" ? `/${lang}` : `/${lang}${route}`);
    }
  }
  routes.push(...ENGLISH_ONLY_ROUTES);
  // PRERENDER_ONLY="/,/faq" renders just those routes (local smoke test).
  if (process.env.PRERENDER_ONLY) {
    const only = process.env.PRERENDER_ONLY.split(",").map((r) => r.trim());
    return routes.filter((r) => only.includes(r));
  }
  return [...new Set(routes)];
}

async function prepareProductionRouting() {
  // Deployment provides publishable values; local checks can read the same generated env file.
  const envFile = join(__dirname, '..', '.env');
  const fileEnv = existsSync(envFile) ? Object.fromEntries(readFileSync(envFile, 'utf8').split('\n').filter(line => /^VITE_SUPABASE_\w+=/.test(line)).map(line => {
    const equals = line.indexOf('=');
    return [line.slice(0, equals), line.slice(equals + 1).trim().replace(/^["']|["']$/g, '')];
  })) : {};
  const endpoint = process.env.VITE_SUPABASE_URL || fileEnv.VITE_SUPABASE_URL;
  const key = process.env.VITE_SUPABASE_PUBLISHABLE_KEY || fileEnv.VITE_SUPABASE_PUBLISHABLE_KEY;
  if (!endpoint || !key) throw new Error('Public CMS configuration unavailable; refusing incomplete route allowlist.');
  async function readRows(table, query) {
    const rows = [];
    for (let offset = 0; ; offset += 1000) {
      const response = await fetch(`${endpoint}/rest/v1/${table}?${query}&order=id&offset=${offset}&limit=1000`, {
        headers: { apikey: key, Authorization: `Bearer ${key}` }, signal: AbortSignal.timeout(30000),
      });
      if (!response.ok) throw new Error(`Public route inventory request failed: ${table} HTTP ${response.status}`);
      const batch = await response.json();
      rows.push(...batch);
      if (batch.length < 1000) return rows;
    }
  }
  const [posts, products] = await Promise.all([
    readRows('blog_posts', 'select=slug,language,status&status=eq.published'),
    readRows('products', 'select=slug,is_active&is_active=eq.true'),
  ]);
  // CMS pages the live site listed last release; any no longer published become retired
  // 404 rules, because FTPS never deletes HTML an older release uploaded.
  let previousPaths = [];
  try {
    const live = await fetch(`https://indoorplaygroundsolution.com/sitemap.xml?build=${Date.now()}`, { signal: AbortSignal.timeout(30000) });
    if (live.ok) previousPaths = [...(await live.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => new URL(m[1]).pathname);
  } catch (error) { console.warn('Live sitemap unavailable; retired CMS paths limited to the repository sitemap', error.message); }
  // Ignore the local PRERENDER_ONLY smoke-test filter when preserving production routes.
  const sitemap = readFileSync(join(__dirname, '..', 'public', 'sitemap.xml'), 'utf8');
  const sitemapPaths = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => new URL(match[1]).pathname);
  const registered = [...CORE_ROUTES, ...LANGUAGES.flatMap(lang => CORE_ROUTES.map(route => route === '/' ? `/${lang}` : `/${lang}${route}`)), ...ENGLISH_ONLY_ROUTES, ...sitemapPaths];
  const inventory = releaseRouteInventory(registered, { posts, products, previousPaths });
  const rules = productionFallbackRules(inventory.allowed);
  const template = readFileSync(join(__dirname, '..', 'public', '.htaccess'), 'utf8');
  writeFileSync(join(DIST_DIR, '.htaccess'), template
    .replace(/  # BEGIN GENERATED PUBLIC ROUTES[\s\S]*?  # END GENERATED PUBLIC ROUTES/, `  # BEGIN GENERATED PUBLIC ROUTES\n${rules}\n  # END GENERATED PUBLIC ROUTES`)
    .replace(/  # BEGIN GENERATED RETIRED ROUTES[\s\S]*?  # END GENERATED RETIRED ROUTES/, `  # BEGIN GENERATED RETIRED ROUTES\n${retiredRouteRules(inventory.blocked)}\n  # END GENERATED RETIRED ROUTES`));
  writeFileSync(join(DIST_DIR,'sitemap.xml'), releaseSitemap(sitemap,inventory.allowed,inventory.blocked,new Date().toISOString().slice(0,10)));
  writeFileSync(join(DIST_DIR,'cms-retired-routes.json'),JSON.stringify(inventory.blocked));
  console.log(`Exact public routing inventory: ${inventory.allowed.length} paths; ${inventory.blocked.length} retired paths`);
  return { ...inventory, cmsRoutes: cmsPublicRoutes(posts,products) };
}

// Simple static file server for dist/
function startServer() {
  const mimeTypes = {
    ".html": "text/html",
    ".js": "application/javascript",
    ".css": "text/css",
    ".json": "application/json",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".svg": "image/svg+xml",
    ".webp": "image/webp",
    ".ico": "image/x-icon",
    ".woff2": "font/woff2",
    ".woff": "font/woff",
    ".webmanifest": "application/manifest+json",
  };

  // Snapshot the ORIGINAL Vite shell before any route is written.
  // Prerendering "/" overwrites dist/index.html; if later routes were served that
  // already-prerendered homepage as their SPA shell, the homepage markup got restored
  // by the in-page failsafe and every remaining route was saved with the HOMEPAGE
  // body and an unflushed <head>.
  const ORIGINAL_SHELL = readFileSync(join(DIST_DIR, "index.html"));

  const server = createServer((req, res) => {
    const urlPath = (req.url || "/").split("?")[0];
    let filePath = join(DIST_DIR, urlPath === "/" ? "index.html" : urlPath);

    // SPA fallback: always hand back the pristine shell, never a prerendered page
    if (urlPath === "/" || !existsSync(filePath) || !extname(filePath)) {
      res.writeHead(200, { "Content-Type": "text/html" });
      res.end(ORIGINAL_SHELL);
      return;
    }

    try {
      const content = readFileSync(filePath);
      const ext = extname(filePath);
      res.writeHead(200, { "Content-Type": mimeTypes[ext] || "application/octet-stream" });
      res.end(content);
    } catch {
      res.writeHead(404);
      res.end("Not found");
    }
  });

  return new Promise((resolve) => {
    server.listen(PORT, () => {
      console.log(`📦 Static server running at ${BASE_URL}`);
      resolve(server);
    });
  });
}

async function prerenderRoute(browser, route, attempt = 1) {
  const started = Date.now();
  const page = await browser.newPage();
  page.on('pageerror', error => console.error(`Runtime error on ${route}: ${error.message}`));

  // Block unnecessary resources to speed up rendering
  await page.setRequestInterception(true);
  page.on("request", (req) => {
    const type = req.resourceType();
    if (["image", "font", "media"].includes(type)) {
      req.abort();
    } else {
      req.continue();
    }
  });

  const url = `${BASE_URL}${route}`;

  try {
    await page.goto(url, {
      waitUntil: "domcontentloaded",
      timeout: 30000,
    });

    // ── Wait for react-helmet-async to flush <head> ──
    // Helmet applies its tags through requestAnimationFrame. Chrome throttles rAF in
    // pages that are not the foreground tab, so with parallel prerendering the head of
    // most routes was saved WITHOUT title / description / canonical / JSON-LD.
    // That single bug made the GEO audit report "no BreadcrumbList / no dateModified /
    // no FAQPage / no author" on pages whose code does emit them.
    const expectedCanonical = `https://indoorplaygroundsolution.com${route.replace(/\/$/, "") || "/"}`;
    const expectedLanguage = route.match(/^\/(ar|de|es|pt|fr)(?:\/|$)/)?.[1] || 'en';
    const helmetReady = () =>
      page.waitForFunction(
        browserRouteReady,
        { timeout: 12000 },
        expectedCanonical,
        expectedLanguage
      );
    let helmetOk = await helmetReady().then(() => true).catch(() => false);
    if (!helmetOk) {
      // Bring the page to the foreground so rAF resumes, then retry once.
      await page.bringToFront().catch(() => {});
      await new Promise((r) => setTimeout(r, 500));
      helmetOk = await helmetReady().then(() => true).catch(() => false);
    }
    if (!helmetOk) {
      console.error(`Readiness evidence for ${route}:`, await page.evaluate(() => ({
        title: document.title,
        canonical: document.querySelector('link[rel="canonical"]')?.getAttribute('href'),
        language: document.documentElement.lang,
        h1: document.querySelector('h1')?.textContent,
      })));
      throw new Error(`Route-specific head did not flush: ${route}`);
    }
    // Allow already-visible lazy content and JSON-LD effects to settle; analytics
    // and chat connections must not control whether a page can be captured.
    // Wait for structured data when the route emits it, then a short settle; a fixed
    // 2s sleep per page alone cost ~9 minutes across the full six-language site.
    await page
      .waitForFunction(() => document.querySelector('script[type="application/ld+json"]'), { timeout: 2000 })
      .catch(() => {});
    await new Promise(r => setTimeout(r, 400));
    const head = await page.evaluate(() => ({
      canonical: document.querySelector('link[rel="canonical"]')?.getAttribute("href") || "",
      title: document.title,
      description: document.querySelector('meta[name="description"]')?.getAttribute("content") || "",
      language: document.documentElement.lang,
      robots: document.querySelector('meta[name="robots"]')?.getAttribute("content") || "",
    }));
    if (!routeHeadReady(head, route)) throw new Error(`Wrong route/language metadata: ${route}`);

    // Get the full rendered HTML
    let html = normalizePrerenderDocument(await page.content());

    // Hostinger can rate-limit pages that fan out dozens of concurrent chunk requests.
    // During prerender, Vite injects <link rel="modulepreload"> tags for every lazy chunk
    // touched by the route; saving those tags makes later visitors request all chunks at once
    // and can produce HTTP 429 blank pages. Keep the rendered HTML, but let the browser load
    // chunks naturally from the module graph instead of preloading them all in parallel.
    html = html.replace(/\s*<link\b[^>]*\brel=["']modulepreload["'][^>]*>/gi, "");
    html = html.replace(/\s*<link\b[^>]*\brel=["'][^"']*\bmodulepreload\b[^"']*["'][^>]*>/gi, "");

    // ── Move JS-injected chunk CSS out of the static HTML ──
    // Vite injects the CSS of every async chunk as an inline <style> block during prerender
    // (~15KB per page), which pushes the static HTML past the 125KB crawl budget flagged by
    // the SEO audit. Extract those blocks into one shared stylesheet and link it instead.
    // The small critical-CSS block from index.html (<2KB) stays inline for FCP.
    html = html.replace(/<style\b[^>]*>([\s\S]*?)<\/style>/gi, (match, css) => {
      if (css.trim().length < 2000) return match;
      EXTRACTED_CSS.add(css.trim());
      return "";
    });
    if (EXTRACTED_CSS.size > 0) {
      const cssPath = join(DIST_DIR, "assets", "prerender-styles.css");
      mkdirSync(dirname(cssPath), { recursive: true });
      writeFileSync(cssPath, [...EXTRACTED_CSS].join("\n"), "utf-8");
      if (!/prerender-styles\.css/.test(html)) {
        html = html.replace(
          /<\/head>/i,
          '  <link rel="stylesheet" href="/assets/prerender-styles.css" />\n  </head>'
        );
      }
    }

    // ── Strip Framer Motion's initial inline styles ──
    // Prerender captures the pre-animation state (opacity:0, transform:translateY/X/scale)
    // which SEO scanners flag as "hidden text" (Google Spam Policy #5). After hydration
    // these animate normally on the client, so removing the inline style is safe.
    html = html.replace(/\s*style="([^"]*)"/gi, (match, styleStr) => {
      // Remove opacity:0 / visibility:hidden / font-size:0 / text-indent:-9999 / transform:* declarations
      const cleaned = styleStr
        .split(";")
        .map((d) => d.trim())
        .filter((d) => {
          if (!d) return false;
          const lower = d.toLowerCase().replace(/\s+/g, "");
          if (/^opacity:0(\.0+)?$/.test(lower)) return false;
          if (/^visibility:hidden$/.test(lower)) return false;
          if (/^font-size:0(px|em|rem)?$/.test(lower)) return false;
          if (/^text-indent:-?\d{4,}/.test(lower)) return false;
          if (/^transform:translate/.test(lower)) return false;
          return true;
        })
        .join("; ");
      return cleaned ? ` style="${cleaned}"` : "";
    });


    // ── Detailed SEO element audit for each route ──
    const h1Matches = html.match(/<h1[\s>]/gi) || [];
    const h2Matches = html.match(/<h2[\s>]/gi) || [];
    const hasMetaDesc = /<meta[^>]+name=["']description["'][^>]+content=["'][^"']+["']/i.test(html);
    const hasJsonLd = /<script[^>]+type=["']application\/ld\+json["']/i.test(html);
    const hasHreflang = /<link[^>]+hreflang=/i.test(html);
    const hasModifiedTime = /article:modified_time/i.test(html);
    const imgTags = html.match(/<img[^>]*>/gi) || [];
    const imgsWithLazy = imgTags.filter(t => /loading=["']lazy["']/i.test(t)).length;
    const imgsWithoutLazy = imgTags.filter(t => !/loading=["']lazy["']/i.test(t) && !/fetchpriority=["']high["']/i.test(t));

    console.log(`  📄 ${route}:`);
    console.log(`     H1: ${h1Matches.length} tag(s) ${h1Matches.length === 1 ? '✅' : '⚠️'}  |  H2: ${h2Matches.length} tag(s)`);
    console.log(`     Meta desc: ${hasMetaDesc ? '✅' : '❌'}  |  JSON-LD: ${hasJsonLd ? '✅' : '❌'}  |  Hreflang: ${hasHreflang ? '✅' : '❌'}  |  Modified time: ${hasModifiedTime ? '✅' : '❌'}`);
    console.log(`     Images: ${imgTags.length} total, ${imgsWithLazy} lazy, ${imgTags.length - imgsWithLazy} eager/none`);
    if (imgsWithoutLazy.length > 0) {
      console.log(`     ⚠️  Non-lazy non-hero images:`);
      imgsWithoutLazy.forEach(t => {
        const srcMatch = t.match(/src=["']([^"']+)["']/);
        console.log(`        - ${srcMatch ? srcMatch[1].substring(0, 80) : '(no src)'}`);
      });
    }

    // Extract first H1 content for verification
    if (h1Matches.length > 0) {
      const h1Content = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
      if (h1Content) {
        const text = h1Content[1].replace(/<[^>]+>/g, '').trim().substring(0, 80);
        console.log(`     H1 content: "${text}"`);
      }
    }

    // Ensure doctype
    if (!html.startsWith("<!")) {
      html = `<!DOCTYPE html>\n${html}`;
    }

    // Enforce the project's homepage crawl budget without discarding the eagerly
    // rendered answer block, sources or the core product links.
    if (/^\/(ar|de|es|pt|fr)?$/.test(route) && Buffer.byteLength(html, 'utf8') > 125 * 1024) {
      throw new Error(`Homepage HTML exceeds 125KB budget: ${route}`);
    }

    // Determine output path
    CAPTURED_METADATA.set(route, { route, ...head });
    const outputPath =
      route === "/"
        ? join(DIST_DIR, "index.html")
        : join(DIST_DIR, route, "index.html");

    // Create directory if needed
    const outputDir = dirname(outputPath);
    if (!existsSync(outputDir)) {
      mkdirSync(outputDir, { recursive: true });
    }

    writeFileSync(outputPath, html, "utf-8");
    console.log(`     ✅ Saved → ${outputPath.replace(DIST_DIR, "dist")} (${Date.now() - started}ms)`);
    console.log('');
  } catch (err) {
    console.error(`  ❌ ${route} (attempt ${attempt}) — ${err.message}`);
    await page.close().catch(() => {});
    // A loaded CI runner occasionally misses the readiness window on one page; retry
    // with a fresh tab before failing the whole release. Real route bugs fail all attempts.
    if (attempt < 3) return prerenderRoute(browser, route, attempt + 1);
    FAILED_ROUTES.push(route);
    return;
  }
  await page.close().catch(() => {});
}

async function main() {
  console.log("\n🚀 Starting prerender process...\n");

  // Check dist exists
  if (!existsSync(DIST_DIR)) {
    console.error("❌ dist/ folder not found. Run 'npm run build' first.");
    process.exit(1);
  }

  const inventory = await prepareProductionRouting();
  const allowed = new Set(inventory.allowed);
  const baseRoutes = generateAllRoutes().filter(route => route === '/' || allowed.has(route));
  const dynamicRoutes = inventory.cmsRoutes;
  const routes = [...new Set([...baseRoutes,...dynamicRoutes])].filter(route => !process.env.PRERENDER_ONLY || process.env.PRERENDER_ONLY.split(',').map(r=>r.trim()).includes(route));
  console.log(`📝 ${routes.length} routes to prerender\n`);

  // Start local server
  const server = await startServer();

  // Launch browser.
  // The backgrounding/throttling flags are REQUIRED: without them Chrome pauses
  // requestAnimationFrame in non-foreground pages, and react-helmet-async never
  // writes <title>, canonical, hreflang or JSON-LD into the saved HTML.
  const browser = await launch({
    headless: "new",
    executablePath: process.env.PUPPETEER_EXECUTABLE_PATH || undefined,
    args: [
      "--no-sandbox",
      "--disable-setuid-sandbox",
      "--disable-gpu",
      "--disable-background-timer-throttling",
      "--disable-backgrounding-occluded-windows",
      "--disable-renderer-backgrounding",
      "--disable-features=CalculateNativeWinOcclusion",
      "--window-size=1280,1024",
    ],
  });

  // Worker pool: keep N pages in flight instead of waiting for the slowest page of
  // each batch, which left most workers idle on the 2,000+ route CMS site.
  const BATCH_SIZE = Math.max(1, Number(process.env.PRERENDER_CONCURRENCY) || 8);
  try {
    let next = 0;
    let done = 0;
    const worker = async () => {
      while (next < routes.length && FAILED_ROUTES.length === 0) {
        const route = routes[next++];
        await prerenderRoute(browser, route);
        done++;
        if (done % 25 === 0 || done === routes.length) console.log(`Progress: ${done}/${routes.length}`);
      }
    };
    await Promise.all(Array.from({ length: BATCH_SIZE }, worker));
    // Do not spend the job timeout repeating a shared failure over hundreds of pages.
    if (FAILED_ROUTES.length > 0) {
      throw new Error(`Prerender failed: ${FAILED_ROUTES.join(', ')}; refusing production upload.`);
    }
  } finally {
    await browser.close();
    server.close();
  }
  if (FAILED_ROUTES.length > 0) {
    throw new Error(`Prerender failed for ${FAILED_ROUTES.length} routes; refusing production upload.`);
  }

  const collisions = metadataCollisions([...CAPTURED_METADATA.values()]);
  if (collisions.length) {
    for (const issue of collisions) console.error(`Duplicate ${issue.field}: ${issue.routes.join(", ")} — ${issue.value}`);
    throw new Error(`Duplicate metadata in ${collisions.length} groups; refusing production upload.`);
  }

  console.log(`\n✨ Prerendering complete! ${routes.length} static HTML files generated.`);

  // ── Post-build verification ──
  console.log("\n🔍 Verifying prerendered HTML quality...\n");
  let passCount = 0;
  let failCount = 0;
  const checks = [
    { label: "Has <h1>", regex: /<h1[\s>]/i },
    { label: "Has meta description", regex: /<meta[^>]+name=["']description["'][^>]+content=["'][^"']+["']/i },
    { label: "Has JSON-LD", regex: /<script[^>]+type=["']application\/ld\+json["']/i },
    { label: "Has hreflang", regex: /<link[^>]+hreflang=/i },
    { label: "Has <img alt=", regex: /<img[^>]+alt=["'][^"']+["']/i },
    { label: "Head flushed", regex: /data-rh=/i },
    { label: "dateModified", regex: /dateModified/i },
  ];

  // Sample the head-flush check across every generated file so a regression
  // (head saved without Helmet tags) can never ship silently again.
  let headMissing = 0;
  for (const route of routes) {
    const fp = route === "/" ? join(DIST_DIR, "index.html") : join(DIST_DIR, route, "index.html");
    if (!existsSync(fp)) continue;
    if (!/data-rh=/i.test(readFileSync(fp, "utf-8"))) {
      headMissing++;
      console.log(`  ❌ head tags missing → ${route}`);
    }
  }
  console.log(`\n  Head-tag flush: ${routes.length - headMissing}/${routes.length} files OK\n`);

  for (const route of CORE_ROUTES.slice(0, 5)) {
    const filePath = route === "/"
      ? join(DIST_DIR, "index.html")
      : join(DIST_DIR, route, "index.html");
    if (!existsSync(filePath)) {
      console.log(`  ⚠️  ${route} — file missing`);
      failCount++;
      continue;
    }
    const html = readFileSync(filePath, "utf-8");
    const results = checks.map((c) => c.regex.test(html) ? "✅" : "❌");
    const allPass = results.every((r) => r === "✅");
    if (allPass) passCount++; else failCount++;
    console.log(`  ${allPass ? "✅" : "⚠️"} ${route}  ${checks.map((c, i) => `${results[i]} ${c.label}`).join("  ")}`);
  }

  console.log(`\n📊 Verification: ${passCount} passed, ${failCount} need review`);
  console.log("📁 Upload the dist/ folder to your hosting provider.\n");
}

main().catch((err) => {
  console.error("Fatal error:", err);
  process.exit(1);
});
