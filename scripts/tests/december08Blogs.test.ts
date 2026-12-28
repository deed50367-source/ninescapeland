import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { december08BlogSlugs, december08BlogParents, december08BlogInbound, december08BlogDates } from "../../src/config/december08BlogMatrix";
import { creditedBlogAuthor } from "../../src/config/creditedBlogAuthor";

describe("December 8 approved blogs", () => {
  test("five articles are credited to Gerry", () => {
    expect(december08BlogSlugs).toHaveLength(5);
    for (const slug of december08BlogSlugs) expect(creditedBlogAuthor(slug)).toBe("Gerry");
  });
  test("publication dates run one per day from December 8", () => {
    expect(december08BlogSlugs.map(slug => december08BlogDates[slug])).toEqual(["2026-12-08", "2026-12-09", "2026-12-10", "2026-12-11", "2026-12-12"]);
  });
  test("six complete language records share cover, figures and SEO limits", () => {
    const english = JSON.parse(readFileSync("src/content/blog-2026-12-08/en.json", "utf8"));
    for (const language of ["en", "ar", "de", "es", "pt", "fr"]) {
      const articles = JSON.parse(readFileSync(`src/content/blog-2026-12-08/${language}.json`, "utf8"));
      expect(articles.map((a: { slug: string }) => a.slug)).toEqual([...december08BlogSlugs]);
      for (const [i, a] of articles.entries()) {
        expect(a.author).toBe("Gerry");
        expect(a.sections).toHaveLength(6);
        expect(a.faq).toHaveLength(3);
        expect(a.figures).toHaveLength(2);
        expect(a.cover).toBe(english[i].cover);
        expect(a.seo_title.length).toBeLessThan(60);
        expect(a.seo_description.length).toBeLessThan(160);
        expect(a.parents).toEqual(december08BlogParents[a.slug]);
        if (language !== "en") expect(a.title).not.toBe(english[i].title);
      }
    }
  });
  test("each article links back to an existing topic page and all routes are registered", () => {
    const sitemap = readFileSync("public/sitemap.xml", "utf8");
    const prerender = readFileSync("scripts/prerender.mjs", "utf8");
    for (const slug of december08BlogSlugs) {
      expect(december08BlogInbound(december08BlogParents[slug][0])).toContain(slug);
      expect(prerender.includes(`"/blog/${slug}"`)).toBe(true);
      for (const l of ["en", "ar", "de", "es", "pt", "fr"]) {
        const url = `https://indoorplaygroundsolution.com${l === "en" ? "" : `/${l}`}/blog/${slug}`;
        expect(sitemap.split(`<loc>${url}</loc>`)).toHaveLength(2);
      }
    }
  });
});
