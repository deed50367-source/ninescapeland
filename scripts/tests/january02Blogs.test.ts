import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { january02BlogSlugs, january02BlogParents, january02BlogInbound, january02BlogDates } from "../../src/config/january02BlogMatrix";
import { creditedBlogAuthor } from "../../src/config/creditedBlogAuthor";

describe("January 2 blogs", () => {
  test("four articles are credited to Gerry", () => {
    expect(january02BlogSlugs).toHaveLength(4);
    for (const slug of january02BlogSlugs) expect(creditedBlogAuthor(slug)).toBe("Gerry");
  });
  test("display dates run one per day December 30 – January 2", () => {
    expect(january02BlogSlugs.map(slug => january02BlogDates[slug])).toEqual(["2026-12-30", "2026-12-31", "2027-01-01", "2027-01-02"]);
  });
  test("six complete language records share cover, figures and SEO limits", () => {
    const english = JSON.parse(readFileSync("src/content/blog-2027-01-02/en.json", "utf8"));
    for (const language of ["en", "ar", "de", "es", "pt", "fr"]) {
      const articles = JSON.parse(readFileSync(`src/content/blog-2027-01-02/${language}.json`, "utf8"));
      expect(articles.map((a: { slug: string }) => a.slug)).toEqual([...january02BlogSlugs]);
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
        expect(a.parents).toEqual(january02BlogParents[a.slug]);
        if (language !== "en") expect(a.title).not.toBe(english[i].title);
      }
    }
  });
  test("each article links back to an existing topic page and all routes are registered", () => {
    const sitemap = readFileSync("public/sitemap.xml", "utf8");
    const prerender = readFileSync("scripts/prerender.mjs", "utf8");
    for (const slug of january02BlogSlugs) {
      expect(january02BlogInbound(january02BlogParents[slug][0])).toContain(slug);
      expect(prerender.includes(`"/blog/${slug}"`)).toBe(true);
      for (const l of ["en", "ar", "de", "es", "pt", "fr"]) {
        const url = `https://indoorplaygroundsolution.com${l === "en" ? "" : `/${l}`}/blog/${slug}`;
        expect(sitemap.split(`<loc>${url}</loc>`)).toHaveLength(2);
      }
    }
  });
  test("new articles link to existing guides and the refreshed parts article keeps its URL with warranty additions", () => {
    const english = JSON.parse(readFileSync("src/content/blog-2027-01-02/en.json", "utf8"));
    const html = (slug: string) => english.find((a: { slug: string }) => a.slug === slug).sections.map((s: { html: string }) => s.html).join("");
    expect(html("used-indoor-playground-equipment")).toContain('href="/blog/playground-replacement-parts"');
    expect(html("airport-play-area-design")).toContain('href="/turnkey-indoor-playground-installation-services"');
    expect(html("apartment-indoor-playroom-equipment")).toContain('href="/soft-play-equipment-supplier-cost-breakdown"');
    expect(html("gym-kids-club-equipment-planning")).toContain('href="/daycare-indoor-playground-equipment"');
    for (const language of ["en", "ar", "de", "es", "pt", "fr"]) {
      const parts = JSON.parse(readFileSync(`src/content/blog-2026-10-30/${language}.json`, "utf8")).find((a: { slug: string }) => a.slug === "playground-replacement-parts");
      expect(parts.sections.map((s: { id: string }) => s.id)).toContain("cost-split");
      expect(parts.faq).toHaveLength(5);
      expect(parts.sections.at(-1).html).toContain('href="/blog/used-indoor-playground-equipment"');
      expect(parts.figures[1].src).toContain("blog-2027-01-02%2Fparts-labelled-components.jpg");
    }
  });
  test("articles state no certification, pricing, warranty-period or project-record promises", () => {
    const text = readFileSync("src/content/blog-2027-01-02/en.json", "utf8");
    for (const banned of [/ISO 9001/, /T[UÜ]V/, /certified/i, /guarantee/i, /\$\d/, /legally binding/i, /\d+[- ]year/i]) expect(banned.test(text)).toBe(false);
  });
});
