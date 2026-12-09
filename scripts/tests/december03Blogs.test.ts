import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { december03BlogSlugs, december03BlogParents, december03BlogInbound, december03BlogDates } from "../../src/config/december03BlogMatrix";
import { creditedBlogAuthor } from "../../src/config/creditedBlogAuthor";

describe("December 3 approved blogs", () => {
  test("five articles are credited to Gerry", () => {
    expect(december03BlogSlugs).toHaveLength(5);
    for (const slug of december03BlogSlugs) expect(creditedBlogAuthor(slug)).toBe("Gerry");
  });
  test("publication dates run one per day from December 3", () => {
    expect(december03BlogSlugs.map(slug => december03BlogDates[slug])).toEqual(["2026-12-03", "2026-12-04", "2026-12-05", "2026-12-06", "2026-12-07"]);
  });
  test("six complete language records share cover, figures and SEO limits", () => {
    const english = JSON.parse(readFileSync("src/content/blog-2026-12-03/en.json", "utf8"));
    for (const language of ["en", "ar", "de", "es", "pt", "fr"]) {
      const articles = JSON.parse(readFileSync(`src/content/blog-2026-12-03/${language}.json`, "utf8"));
      expect(articles.map((a: { slug: string }) => a.slug)).toEqual([...december03BlogSlugs]);
      for (const [i, a] of articles.entries()) {
        expect(a.author).toBe("Gerry");
        expect(a.sections).toHaveLength(6);
        expect(a.faq).toHaveLength(3);
        expect(a.figures).toHaveLength(2);
        expect(a.cover).toBe(english[i].cover);
        expect(a.seo_title.length).toBeLessThan(60);
        expect(a.seo_description.length).toBeLessThan(160);
        expect(a.parents).toEqual(december03BlogParents[a.slug]);
        if (language !== "en") expect(a.title).not.toBe(english[i].title);
      }
    }
  });
  test("each article links back to one existing topic page and all routes are registered", () => {
    const sitemap = readFileSync("public/sitemap.xml", "utf8");
    const prerender = readFileSync("scripts/prerender.mjs", "utf8");
    for (const slug of december03BlogSlugs) {
      expect(december03BlogInbound(december03BlogParents[slug][0])).toEqual([slug]);
      expect(prerender.includes(`"/blog/${slug}"`)).toBe(true);
      for (const l of ["en", "ar", "de", "es", "pt", "fr"]) {
        const url = `https://indoorplaygroundsolution.com${l === "en" ? "" : `/${l}`}/blog/${slug}`;
        expect(sitemap.split(`<loc>${url}</loc>`)).toHaveLength(2);
      }
    }
  });
});
