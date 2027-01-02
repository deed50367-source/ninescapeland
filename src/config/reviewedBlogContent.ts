import octoberEnglish from "@/content/blog-2026-10-30/en.json";
import novemberEnglish from "@/content/blog-2026-11-03/en.json";

import november11English from "@/content/blog-2026-11-11/en.json";
import november18English from "@/content/blog-2026-11-18/en.json";
import november28English from "@/content/blog-2026-11-28/en.json";
import december03English from "@/content/blog-2026-12-03/en.json";
import december08English from "@/content/blog-2026-12-08/en.json";
import december13English from "@/content/blog-2026-12-13/en.json";
import january02English from "@/content/blog-2027-01-02/en.json";

export type ReviewedBlogArticle = typeof octoberEnglish[number];
const octoberBundles = import.meta.glob<{ default: ReviewedBlogArticle[] }>("../content/blog-2026-10-30/*.json", { eager: true });
const novemberBundles = import.meta.glob<{ default: ReviewedBlogArticle[] }>("../content/blog-2026-11-03/*.json", { eager: true });

const november11Bundles = import.meta.glob<{ default: ReviewedBlogArticle[] }>("../content/blog-2026-11-11/*.json", { eager: true });
const january02Bundles = import.meta.glob<{ default: ReviewedBlogArticle[] }>("../content/blog-2027-01-02/*.json", { eager: true });
const december13Bundles = import.meta.glob<{ default: ReviewedBlogArticle[] }>("../content/blog-2026-12-13/*.json", { eager: true });
const december08Bundles = import.meta.glob<{ default: ReviewedBlogArticle[] }>("../content/blog-2026-12-08/*.json", { eager: true });
const december03Bundles = import.meta.glob<{ default: ReviewedBlogArticle[] }>("../content/blog-2026-12-03/*.json", { eager: true });
const november28Bundles = import.meta.glob<{ default: ReviewedBlogArticle[] }>("../content/blog-2026-11-28/*.json", { eager: true });
const november18Bundles = import.meta.glob<{ default: ReviewedBlogArticle[] }>("../content/blog-2026-11-18/*.json", { eager: true });

export function reviewedBlogArticles(language: string): ReviewedBlogArticle[] {
  return [
    ...(january02Bundles[`../content/blog-2027-01-02/${language}.json`]?.default ?? january02English),
    ...(december13Bundles[`../content/blog-2026-12-13/${language}.json`]?.default ?? december13English),
    ...(december08Bundles[`../content/blog-2026-12-08/${language}.json`]?.default ?? december08English),
    ...(december03Bundles[`../content/blog-2026-12-03/${language}.json`]?.default ?? december03English),
    ...(november28Bundles[`../content/blog-2026-11-28/${language}.json`]?.default ?? november28English),
    ...(november18Bundles[`../content/blog-2026-11-18/${language}.json`]?.default ?? november18English),
    ...(november11Bundles[`../content/blog-2026-11-11/${language}.json`]?.default ?? november11English),
    ...(octoberBundles[`../content/blog-2026-10-30/${language}.json`]?.default ?? octoberEnglish),
    ...(novemberBundles[`../content/blog-2026-11-03/${language}.json`]?.default ?? novemberEnglish),
  ];
}