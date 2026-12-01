import { expect, test } from "bun:test";
import { blogCollectionItems, buildBlogCollectionSchema } from "../../src/lib/blogCollectionSchema";

const posts = [
  { slug: "indoor-playground-shipping-documents", title: "Shipping documents", cover_image: null, published_at: "2026-10-23T00:00:00Z", excerpt: null },
  { slug: "mall-indoor-playground", title: "Mall playground", cover_image: null, published_at: "2026-10-15T00:00:00Z", excerpt: null },
];

test("all six blog collections and listed articles keep their own language destinations", () => {
  for (const language of ["en", "ar", "de", "es", "pt", "fr"]) {
    const prefix = language === "en" ? "" : `/${language}`;
    const schema = buildBlogCollectionSchema({ name: "Blog", description: "Planning", url: `https://indoorplaygroundsolution.com${prefix}/blog`, inLanguage: language, blogPosts: blogCollectionItems(posts, path => `${prefix}${path}`) });
    expect(schema.url).toBe(`https://indoorplaygroundsolution.com${prefix}/blog`);
    expect(schema.inLanguage).toBe(language);
    expect(schema.blogPost[0]?.url).toBe(`https://indoorplaygroundsolution.com${prefix}/blog/indoor-playground-shipping-documents`);
    expect(schema.blogPost[0]?.inLanguage).toBe(language);
  }
});

test("the collection credits Gerry for the approved shipping article just like its detail page", () => {
  const schema = buildBlogCollectionSchema({ name: "Blog", description: "Planning", url: "https://indoorplaygroundsolution.com/blog", blogPosts: blogCollectionItems(posts, path => path) });
  expect(schema.blogPost[0]?.author).toEqual({ "@type": "Person", name: "Gerry" });
});

test("a legacy article without an approved person credit retains editorial organization identity", () => {
  const schema = buildBlogCollectionSchema({ name: "Blog", description: "Planning", url: "https://indoorplaygroundsolution.com/blog", blogPosts: blogCollectionItems(posts, path => path) });
  expect(schema.blogPost[1]?.author).toEqual({ "@type": "Organization", name: "NinescapeLand Team" });
});