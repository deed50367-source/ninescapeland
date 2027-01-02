import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Content-Type": "application/xml; charset=utf-8",
};

const DOMAIN = "https://indoorplaygroundsolution.com";
const LANGUAGES = ["", "es", "pt", "de", "fr", "ar"]; // "" = English (default, no prefix)

interface BlogPost {
  slug: string;
  language: string;
  published_at: string | null;
  updated_at: string;
}

interface Product {
  slug: string;
  updated_at: string;
}

// Helper to generate URL with language prefix
const getUrl = (path: string, lang: string = ""): string => {
  if (lang === "" || lang === "en") {
    return `${DOMAIN}${path}`;
  }
  return `${DOMAIN}/${lang}${path}`;
};

// Generate hreflang links for a given path
const generateHreflangLinks = (path: string): string => {
  const links = LANGUAGES.map((lang) => {
    const hreflang = lang === "" ? "en" : lang;
    const href = getUrl(path, lang);
    return `    <xhtml:link rel="alternate" hreflang="${hreflang}" href="${href}"/>`;
  });
  
  // Add x-default pointing to English
  links.push(`    <xhtml:link rel="alternate" hreflang="x-default" href="${getUrl(path, "")}"/>`);
  
  return links.join("\n");
};

// Generate a single URL entry
const lastmodTag = (lastmod?: string | null): string =>
  lastmod ? `\n    <lastmod>${lastmod}</lastmod>` : "";

const generateUrlEntry = (
  path: string,
  lastmod: string | null | undefined,
  changefreq: string,
  priority: string,
  includeHreflang: boolean = true
): string => {
  const hreflangLinks = includeHreflang ? `\n${generateHreflangLinks(path)}` : "";
  
  return `  <url>
    <loc>${getUrl(path, "")}</loc>${hreflangLinks}${lastmodTag(lastmod)}
    <changefreq>${changefreq}</changefreq>
    <priority>${priority}</priority>
  </url>`;
};

// Generate URL entries for all languages
const generateMultiLangUrls = (
  path: string,
  lastmod: string | null | undefined,
  changefreq: string,
  priority: string
): string => {
  // Main entry with hreflang
  const mainEntry = generateUrlEntry(path, lastmod, changefreq, priority, true);
  
  // Additional language entries (without hreflang to avoid duplication)
  const langEntries = LANGUAGES.filter(lang => lang !== "").map(lang => `  <url>
    <loc>${getUrl(path, lang)}</loc>${lastmodTag(lastmod)}
    <changefreq>${changefreq}</changefreq>
    <priority>${priority}</priority>
  </url>`);
  
  return [mainEntry, ...langEntries].join("\n");
};

Deno.serve(async (req) => {
  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Fetch published blog posts
    const { data: blogPosts, error: blogError } = await supabase
      .from("blog_posts")
      .select("slug, language, published_at, updated_at")
      .eq("status", "published")
      .order("published_at", { ascending: false });

    if (blogError) {
      console.error("Error fetching blog posts:", blogError);
    }

    // Fetch active products
    const { data: products, error: productsError } = await supabase
      .from("products")
      .select("slug, updated_at")
      .eq("is_active", true)
      .order("sort_order", { ascending: true });

    if (productsError) {
      console.error("Error fetching products:", productsError);
    }

    // ==================== STATIC PAGES ====================
    const staticPages = [
      // Existing topic refresh; retain the actual content revision, not request time.
      { path: "/daycare-indoor-playground-equipment", lastmod: "2027-01-02", changefreq: "weekly", priority: "0.8" },
      { path: "/church-indoor-playground-equipment", lastmod: "2027-01-02", changefreq: "weekly", priority: "0.8" },
      { path: "/ninja-warrior-course-for-kids-indoor-playground", lastmod: "2027-01-02", changefreq: "weekly", priority: "0.8" },
      { path: "/turnkey-indoor-playground-installation-services", lastmod: "2027-01-02", changefreq: "weekly", priority: "0.8" },
      { path: "/soft-play-equipment-supplier-cost-breakdown", lastmod: "2027-01-02", changefreq: "weekly", priority: "0.8" },
      { path: "/preschool-playground-equipment-and-soft-play-design", lastmod: "2026-12-22", changefreq: "weekly", priority: "0.8" },
      { path: "/safe-indoor-play-areas-for-6-year-olds", lastmod: "2026-12-22", changefreq: "weekly", priority: "0.8" },
      { path: "/soft-play-equipment-shopping-mall-solutions", lastmod: "2026-12-22", changefreq: "weekly", priority: "0.8" },
      { path: "/hotel-resort-indoor-play-amenity-design", lastmod: "2026-12-22", changefreq: "weekly", priority: "0.8" },
      { path: "/inclusive-play-center-design-for-children", lastmod: "2026-12-22", changefreq: "weekly", priority: "0.8" },
      { path: "/private-indoor-playground-party-room-design", lastmod: "2026-12-15", changefreq: "weekly", priority: "0.8" },
      { path: "/first-birthday-soft-play-equipment-for-venues", lastmod: "2026-12-15", changefreq: "weekly", priority: "0.8" },
      { path: "/indoor-playground-maintenance-and-cleaning-guide", lastmod: "2026-12-15", changefreq: "weekly", priority: "0.8" },
      { path: "/soft-play-foam-and-material-specifications", lastmod: "2026-12-15", changefreq: "weekly", priority: "0.8" },
      { path: "/commercial-indoor-playground-flooring-and-mats", lastmod: "2026-12-15", changefreq: "weekly", priority: "0.8" },

      { path: "/", changefreq: "weekly", priority: "1.0" },
      { path: "/products", changefreq: "weekly", priority: "0.9" },
      { path: "/products/indoor-playground", changefreq: "weekly", priority: "0.9" },
      { path: "/products/trampoline-park", changefreq: "weekly", priority: "0.9" },
      { path: "/products/ninja-course", changefreq: "weekly", priority: "0.9" },
      { path: "/products/soft-play", changefreq: "weekly", priority: "0.9" },
      { path: "/projects", changefreq: "weekly", priority: "0.8" },
      { path: "/process", changefreq: "monthly", priority: "0.7" },
      { path: "/about-us", changefreq: "monthly", priority: "0.7" },
      { path: "/contact", changefreq: "monthly", priority: "0.8" },
      { path: "/faq", changefreq: "monthly", priority: "0.6" },
      { path: "/blog", changefreq: "daily", priority: "0.8" },
      { path: "/case-studies", changefreq: "weekly", priority: "0.7" },
      // Industry niche landing pages
      { path: "/best-indoorplaygroundsolution-active-play-for-running-facilities", changefreq: "monthly", priority: "0.7" },
      { path: "/indoorplaygroundsolution-office-wellness-solutions", changefreq: "monthly", priority: "0.7" },
      { path: "/trampoline-park-fec-solutions", changefreq: "monthly", priority: "0.7" },
      // ROI analysis pages
      { path: "/indoor-playground-roi-analysis-uk", changefreq: "monthly", priority: "0.7" },
      { path: "/indoor-playground-roi-canada", changefreq: "monthly", priority: "0.7" },
      // Industry/market landing pages
      { path: "/market/best-indoor-playground-solution-for-real-estate", changefreq: "monthly", priority: "0.7" },
      { path: "/market/pediatric-indoor-playground-solution-for-healthcare", changefreq: "monthly", priority: "0.7" },
      { path: "/market/educational-indoor-playground-solution-for-schools", changefreq: "monthly", priority: "0.7" },
      { path: "/market/ecommerce-retailtainment-indoor-playground-solution", changefreq: "monthly", priority: "0.7" },
      { path: "/market/finance-sector-indoor-playground-solution", changefreq: "monthly", priority: "0.7" },
      { path: "/market/best-indoor-playground-solution-for-legal-offices", changefreq: "monthly", priority: "0.7" },
      { path: "/market/experiential-marketing-indoor-playground-solutions", changefreq: "monthly", priority: "0.7" },
      { path: "/market/hr-workplace-wellness-indoor-playground", changefreq: "monthly", priority: "0.7" },
      { path: "/market/logistics-hub-indoor-playground-solutions", changefreq: "monthly", priority: "0.7" },
      { path: "/market/manufacturing-facility-indoor-playground-safety", changefreq: "monthly", priority: "0.7" },
      // Location landing pages
      { path: "/locations/indoor-playground-equipment-usa", changefreq: "monthly", priority: "0.8" },
      { path: "/locations/indoor-playground-equipment-uk", changefreq: "monthly", priority: "0.8" },
      { path: "/locations/indoor-playground-equipment-uae", changefreq: "monthly", priority: "0.8" },
      { path: "/locations/indoor-playground-equipment-saudi-arabia", changefreq: "monthly", priority: "0.8" },
      { path: "/locations/indoor-playground-equipment-australia", changefreq: "monthly", priority: "0.8" },
      { path: "/locations/indoor-playground-equipment-canada", changefreq: "monthly", priority: "0.8" },
      { path: "/locations/indoor-playground-equipment-germany", changefreq: "monthly", priority: "0.8" },
      { path: "/locations/indoor-playground-equipment-india", changefreq: "monthly", priority: "0.8" },
      { path: "/locations/indoor-playground-equipment-mexico", changefreq: "monthly", priority: "0.8" },
      { path: "/locations/indoor-playground-equipment-brazil", changefreq: "monthly", priority: "0.8" },
    ];

    // English-only aggregation pages (no localized variants)
    const englishOnlyPages = [
      "/educational-benefits-of-indoor-play-centers",
      "/safety-standards-for-trampoline-park-equipment",
      "/custom-soft-play-equipment-manufacturer-for-schools",
      "/indoor-play-center-educational-activities-by-age",
      "/how-to-create-active-learning-environment",
      "/kinesthetic-learning-equipment-benefits",
      "/designing-sensory-play-areas-for-education",
      "/indoor-trampoline-park-business-for-schools",
    ];

    const englishOnlyUrlEntries = englishOnlyPages
      .map((path) => generateUrlEntry(path, null, "monthly", "0.8", false))
      .join("\n");

    const staticUrlEntries = staticPages
      .map((page) => generateMultiLangUrls(page.path, "lastmod" in page ? page.lastmod : null, page.changefreq, page.priority))
      .join("\n\n");

    // ==================== DYNAMIC PRODUCT PAGES ====================
    const productUrlEntries = (products || [])
      .map((product: Product) => {
        const lastmod = product.updated_at?.split("T")[0] || null;
        return generateMultiLangUrls(`/products/${product.slug}`, lastmod, "weekly", "0.8");
      })
      .join("\n\n");

    // ==================== DYNAMIC BLOG POSTS ====================
    // Group blog posts by slug to handle multi-language versions
    const blogPostsBySlug = new Map<string, BlogPost[]>();
    (blogPosts || []).forEach((post: BlogPost) => {
      const existing = blogPostsBySlug.get(post.slug) || [];
      existing.push(post);
      blogPostsBySlug.set(post.slug, existing);
    });

    const blogUrlEntries: string[] = [];
    
    blogPostsBySlug.forEach((posts, slug) => {
      // Get the most recent update date across all language versions
      const lastmod = posts
        .map(p => p.updated_at || p.published_at)
        .filter((d): d is string => Boolean(d))
        .sort()
        .reverse()[0]
        ?.split("T")[0] || null;

      // Generate entries for each language version that exists
      posts.forEach((post) => {
        const lang = post.language === "en" ? "" : post.language;
        const url = getUrl(`/blog/${slug}`, lang);
        
        blogUrlEntries.push(`  <url>
    <loc>${url}</loc>${lastmodTag(lastmod)}
    <changefreq>weekly</changefreq>
    <priority>0.7</priority>
  </url>`);
      });
    });

    // ==================== GENERATE SITEMAP ====================
    const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">

  <!-- ==================== STATIC PAGES ==================== -->
${staticUrlEntries}

${englishOnlyUrlEntries}

  <!-- ==================== DYNAMIC PRODUCTS ==================== -->
${productUrlEntries}

  <!-- ==================== BLOG POSTS ==================== -->
${blogUrlEntries.join("\n")}

</urlset>`;

    return new Response(sitemap, {
      headers: corsHeaders,
    });
  } catch (error) {
    console.error("Error generating sitemap:", error);
    return new Response(
      `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${DOMAIN}/</loc>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
  </url>
</urlset>`,
      { headers: corsHeaders }
    );
  }
});
