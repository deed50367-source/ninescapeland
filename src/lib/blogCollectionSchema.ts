import { creditedBlogAuthor } from "@/config/creditedBlogAuthor";

const SITE_URL = "https://indoorplaygroundsolution.com";

export interface BlogCollectionItem {
  position: number;
  title: string;
  url: string;
  image?: string;
  datePublished?: string;
  description?: string;
  author?: string;
  authorType?: "Person" | "Organization";
}

interface PublishedBlogSummary {
  slug: string;
  title: string;
  cover_image: string | null;
  published_at: string | null;
  excerpt: string | null;
}

export function blogCollectionItems(posts: PublishedBlogSummary[], localizedPath: (path: string) => string): BlogCollectionItem[] {
  return posts.slice(0, 10).map((post, index) => {
    const author = creditedBlogAuthor(post.slug);
    return {
      position: index + 1,
      title: post.title,
      url: `${SITE_URL}${localizedPath(`/blog/${post.slug}`)}`,
      image: post.cover_image || undefined,
      datePublished: post.published_at || undefined,
      description: post.excerpt || undefined,
      author: author ?? "NinescapeLand Team",
      authorType: author ? "Person" : "Organization",
    };
  });
}

export function buildBlogCollectionSchema({ name, description, url, blogPosts, inLanguage = "en" }: {
  name: string;
  description: string;
  url: string;
  blogPosts: BlogCollectionItem[];
  inLanguage?: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Blog",
    name, description, url, inLanguage,
    publisher: { "@type": "Organization", name: "NinescapeLand", url: SITE_URL, logo: { "@type": "ImageObject", url: `${SITE_URL}/favicon.png` } },
    blogPost: blogPosts.map(post => ({
      "@type": "BlogPosting",
      position: post.position,
      headline: post.title,
      url: post.url,
      image: post.image,
      datePublished: post.datePublished,
      description: post.description,
      inLanguage,
      author: { "@type": post.authorType ?? "Organization", name: post.author ?? "NinescapeLand Team" },
    })),
  };
}