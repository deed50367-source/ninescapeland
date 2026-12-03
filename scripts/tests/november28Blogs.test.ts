import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { november28BlogSlugs, november28BlogParents, november28BlogInbound, november28BlogDates } from "../../src/config/november28BlogMatrix";
import { creditedBlogAuthor } from "../../src/config/creditedBlogAuthor";

describe("November 28 approved blogs", () => {
  test("five articles are credited to Gerry", () => {
    expect(november28BlogSlugs).toHaveLength(5);
    for (const slug of november28BlogSlugs) expect(creditedBlogAuthor(slug)).toBe("Gerry");
  });
  test("publication dates run one per day from November 28", () => {
    expect(november28BlogSlugs.map(slug => november28BlogDates[slug])).toEqual(["2026-11-28", "2026-11-29", "2026-11-30", "2026-12-01", "2026-12-02"]);
  });
  test("six complete language records share cover, figures and SEO limits", () => {
    const english = JSON.parse(readFileSync("src/content/blog-2026-11-28/en.json", "utf8"));
    for (const language of ["en", "ar", "de", "es", "pt", "fr"]) {
      const articles = JSON.parse(readFileSync(`src/content/blog-2026-11-28/${language}.json`, "utf8"));
      expect(articles.map((a: { slug: string }) => a.slug)).toEqual([...november28BlogSlugs]);
      for (const [i, a] of articles.entries()) {
        expect(a.author).toBe("Gerry");
        expect(a.sections).toHaveLength(6);
        expect(a.faq).toHaveLength(3);
        expect(a.figures).toHaveLength(2);
        expect(a.cover).toBe(english[i].cover);
        expect(a.seo_title.length).toBeLessThan(60);
        expect(a.seo_description.length).toBeLessThan(160);
        expect(a.parents).toEqual(november28BlogParents[a.slug]);
        if (language !== "en") expect(a.title).not.toBe(english[i].title);
      }
    }
  });
  test("each article links back to one existing topic page and all routes are registered", () => {
    const sitemap = readFileSync("public/sitemap.xml", "utf8");
    const prerender = readFileSync("scripts/prerender.mjs", "utf8");
    for (const slug of november28BlogSlugs) {
      expect(november28BlogInbound(november28BlogParents[slug][0])).toEqual([slug]);
      expect(prerender.includes(`"/blog/${slug}"`)).toBe(true);
      for (const l of ["en", "ar", "de", "es", "pt", "fr"]) {
        const url = `https://indoorplaygroundsolution.com${l === "en" ? "" : `/${l}`}/blog/${slug}`;
        expect(sitemap.split(`<loc>${url}</loc>`)).toHaveLength(2);
      }
    }
  });
});
