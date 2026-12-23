import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { december13BlogSlugs, december13BlogParents, december13BlogInbound, december13BlogDates } from "../../src/config/december13BlogMatrix";
import { creditedBlogAuthor } from "../../src/config/creditedBlogAuthor";

describe("December 13 approved blogs", () => {
  test("four articles are credited to Gerry", () => {
    expect(december13BlogSlugs).toHaveLength(4);
    for (const slug of december13BlogSlugs) expect(creditedBlogAuthor(slug)).toBe("Gerry");
  });
  test("approved display dates run one per day December 20–23", () => {
    expect(december13BlogSlugs.map(slug => december13BlogDates[slug])).toEqual(["2026-12-20", "2026-12-21", "2026-12-22", "2026-12-23"]);
  });
  test("six complete language records share cover, figures and SEO limits", () => {
    const english = JSON.parse(readFileSync("src/content/blog-2026-12-13/en.json", "utf8"));
    for (const language of ["en", "ar", "de", "es", "pt", "fr"]) {
      const articles = JSON.parse(readFileSync(`src/content/blog-2026-12-13/${language}.json`, "utf8"));
      expect(articles.map((a: { slug: string }) => a.slug)).toEqual([...december13BlogSlugs]);
      for (const [i, a] of articles.entries()) {
        expect(a.author).toBe("Gerry");
        expect(a.sections).toHaveLength(6);
        expect(a.faq).toHaveLength(3);
        expect(a.figures).toHaveLength(2);
        expect(a.cover).toBe(english[i].cover);
        expect(a.figures[0].src).toBe(a.cover);
        expect(a.figures[1].src).toBe(english[i].figures[1].src);
        expect(a.keywords).toHaveLength(4);
        expect(a.excerpt).toBe(a.seo_description);
        expect(a.seo_title.length).toBeLessThan(60);
        expect(a.seo_description.length).toBeLessThan(160);
        expect(a.parents).toEqual(december13BlogParents[a.slug]);
        if (language !== "en") expect(a.title).not.toBe(english[i].title);
      }
    }
  });
  test("each article links back to an existing topic page and all routes are registered", () => {
    const sitemap = readFileSync("public/sitemap.xml", "utf8");
    const prerender = readFileSync("scripts/prerender.mjs", "utf8");
    for (const slug of december13BlogSlugs) {
      expect(december13BlogInbound(december13BlogParents[slug][0])).toContain(slug);
      expect(prerender.includes(`"/blog/${slug}"`)).toBe(true);
      for (const l of ["en", "ar", "de", "es", "pt", "fr"]) {
        const url = `https://indoorplaygroundsolution.com${l === "en" ? "" : `/${l}`}/blog/${slug}`;
        expect(sitemap.split(`<loc>${url}</loc>`)).toHaveLength(2);
      }
    }
  });
  test("the four new articles cross-link and the refreshed quiet-hours article links to its new parent", () => {
    const english = JSON.parse(readFileSync("src/content/blog-2026-12-13/en.json", "utf8"));
    const html = (slug: string) => english.find((a: { slug: string }) => a.slug === slug).sections.map((s: { html: string }) => s.html).join("");
    expect(html("indoor-playground-rules")).toContain('href="/blog/indoor-playground-waiver"');
    expect(html("indoor-playground-membership")).toContain('href="/blog/soft-play-booking"');
    expect(html("indoor-playground-waiver")).toContain('href="/blog/indoor-playground-rules"');
    expect(html("soft-play-booking")).toContain('href="/blog/indoor-playground-membership"');
    for (const language of ["en", "ar", "de", "es", "pt", "fr"]) {
      const quiet = JSON.parse(readFileSync(`src/content/blog-2026-11-18/${language}.json`, "utf8")).find((a: { slug: string }) => a.slug === "indoor-playground-quiet-hours");
      expect(quiet.sections.map((s: { id: string }) => s.id)).toContain("pre-visit-sheet");
      expect(quiet.parents).toContain("inclusive-play-center-design-for-children");
      expect(quiet.relatedLabels).toHaveLength(2);
      expect(quiet.sections.at(-1).html).toContain('href="/blog/soft-play-booking"');
    }
  });
  test("policy articles state no certification, pricing or legal-effect promises", () => {
    const text = readFileSync("src/content/blog-2026-12-13/en.json", "utf8");
    for (const banned of [/ISO 9001/, /T[UÜ]V/, /certified/i, /guarantee/i, /\$\d/, /legally binding/i]) expect(banned.test(text)).toBe(false);
  });
});
