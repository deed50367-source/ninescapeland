import { useTranslation } from "react-i18next";
import { useLocation } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { SEOHead } from "@/components/SEOHead";
import { boundedSiteMetadata } from "@/lib/seoMetadata";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { FloatingCTA } from "@/components/FloatingCTA";
import { ProductInquiryForm } from "@/components/product-detail/ProductInquiryForm";
import { SpecComparisonTable } from "@/components/SpecComparisonTable";
import { SourcesReferences, type SourceItem } from "@/components/SourcesReferences";
import { getContentDate } from "@/config/contentDates";
import { Button } from "@/components/ui/button";
import { WeeklyPlanningLinks } from "@/components/WeeklyPlanningLinks";



type Metric = {
  value: string;
  label: string;
};

type PageItem = {
  title: string;
  desc: string;
};

type RelatedLink = {
  label: string;
  href: string;
};

export type StableSolutionPageProps = {
  slug: string;
  title: string;
  kicker: string;
  description: string;
  primaryCta: string;
  secondaryCta: string;
  metrics: Metric[];
  frameworkTitle: string;
  frameworkIntro: string;
  framework: PageItem[];
  equipmentTitle: string;
  equipmentIntro: string;
  equipment: PageItem[];
  audienceTitle: string;
  audienceIntro: string;
  audience: PageItem[];
  related: RelatedLink[];
  faq: PageItem[];
  /** Override the auto-built <title>; capped at 60 chars. */
  metaTitle?: string;
  /** Override the meta description; capped at 158 chars. */
  metaDescription?: string;
  /** Primary + secondary target keywords for this page. */
  keywords?: string[];
  /** Absolute or root-relative OG/Twitter share image URL. */
  ogImage?: string;
  /** Hero illustration from the media library (absolute URL). */
  heroImage?: string;
  /** Alt text for the hero illustration. */
  heroImageAlt?: string;
  /** Optional image gallery (3 images recommended). */
  gallery?: { src: string; alt: string; caption?: string }[];
  /** Optional GEO spec-comparison table. */
  specTable?: {
    heading: string;
    intro?: string;
    caption: string;
    columns: string[];
    rows: string[][];
    footnote?: string;
  };
  /** Optional outbound citations to primary standards / regulators. */
  sources?: SourceItem[];
  sourceIntro?: string;
  sourceAsOf?: string;
  publishedAt?: string;
  labels?: { whatsapp: string; metrics: string; framework: string; equipment: string; audience: string; related: string; faq: string };
  inquiryCopy?: Record<string, string>;
  inquiryAnchor?: string;
};




const siteName = "NinescapeLand";
const baseUrl = "https://indoorplaygroundsolution.com";
const defaultOgImage = `${baseUrl}/og-image.jpg`;
const whatsappUrl = "https://wa.me/8619884716623";

export const StableSolutionPage = ({
  slug,
  title,
  kicker,
  description,
  primaryCta,
  secondaryCta,
  metrics,
  frameworkTitle,
  frameworkIntro,
  framework,
  equipmentTitle,
  equipmentIntro,
  equipment,
  audienceTitle,
  audienceIntro,
  audience,
  related,
  faq,
  metaTitle,
  metaDescription,
  keywords,
  ogImage,
  heroImage,
  heroImageAlt,
  gallery,
  specTable,
  sources,
  sourceIntro,
  sourceAsOf,
  publishedAt,
  labels,
  inquiryCopy,
  inquiryAnchor,


}: StableSolutionPageProps) => {
  const { t } = useTranslation();
  const { pathname } = useLocation();
  const language = pathname.match(/^\/(ar|de|es|pt|fr)(?:\/|$)/)?.[1] || "en";
  const prefix = language === "en" ? "" : `/${language}`;
  const canonicalUrl = `${baseUrl}${pathname.replace(/\/$/, "")}`;
  // Only registered per-topic metadata overrides legacy English props.
  const localizedMetadata = t(`seo.${slug}`, { returnObjects: true }) as { title?: string; description?: string };
  const { title: pageTitle, description: pageDescription } = boundedSiteMetadata(localizedMetadata?.title ?? metaTitle ?? title, localizedMetadata?.description ?? metaDescription ?? description);
  const shareImage = ogImage
    ? (ogImage.startsWith("http") ? ogImage : `${baseUrl}${ogImage.startsWith("/") ? "" : "/"}${ogImage}`)
    : defaultOgImage;
  const keywordList = (keywords ?? []).map((k) => k.trim()).filter(Boolean);
  const contentDate = getContentDate(`/${slug}`);

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faq.map((item) => ({
      "@type": "Question",
      name: item.title,
      acceptedAnswer: { "@type": "Answer", text: item.desc },
    })),
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: t("nav.home"), item: `${baseUrl}${prefix}/` },
      { "@type": "ListItem", position: 2, name: t("nav.products"), item: `${baseUrl}${prefix}/products` },
      { "@type": "ListItem", position: 3, name: title, item: canonicalUrl },
    ],
  };

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: title,
    description: pageDescription,
    image: shareImage,
    mainEntityOfPage: canonicalUrl,
    inLanguage: language,
    datePublished: publishedAt ?? contentDate,
    dateModified: contentDate,
    author: { "@type": "Organization", name: siteName, url: baseUrl },
    publisher: {
      "@type": "Organization",
      name: siteName,
      logo: { "@type": "ImageObject", url: `${baseUrl}/logo.png` },
    },
    keywords: keywordList.join(", ") || undefined,
    citation: sources?.map(source => source.url),
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SEOHead pageKey={slug} dynamicTitle={pageTitle} dynamicDescription={pageDescription} ogImage={shareImage} ogType="article" serviceSchema={false} />
      <Helmet>
        <script type="application/ld+json">{JSON.stringify(faqSchema)}</script>
        <script type="application/ld+json">{JSON.stringify(breadcrumbSchema)}</script>
        <script type="application/ld+json">{JSON.stringify(articleSchema)}</script>
      </Helmet>
      <Header />

      <main>
        <section className="relative overflow-hidden bg-hero py-16 md:py-24">
          {heroImage && (
            <div className="absolute inset-0">
              <img src={heroImage} alt={heroImageAlt || `${title} by NinescapeLand`} width="1200" height="800" loading="eager" decoding="async" className="h-full w-full object-cover" />
              <div className="absolute inset-0 hero-overlay" />
            </div>
          )}
          <div className="container-wide relative z-10">
            <div>
              <div className="max-w-3xl">
                <p className="mb-4 text-sm font-semibold text-hero-foreground/80">{kicker}</p>
                <h1 className="font-heading text-3xl font-bold leading-tight text-hero-foreground md:text-5xl">
                  {title}
                </h1>
                <p className="mt-6 max-w-3xl text-base leading-8 text-hero-foreground/90 md:text-lg">
                  {description}
                </p>
                <div className="mt-8 flex flex-col flex-wrap gap-3 sm:flex-row">
                  <Button variant="hero" size="lg" asChild><a href="#inquiry-form">
                    {primaryCta}
                  </a></Button>
                  <Button variant="heroOutline" size="lg" asChild><a href={whatsappUrl}>
                    {labels?.whatsapp ?? "Chat on WhatsApp"}
                  </a></Button>
                  <Button variant="heroOutline" size="lg" asChild><a href="#framework">
                    {secondaryCta}
                  </a></Button>
                </div>
              </div>

            </div>
          </div>

        </section>

        <section className="border-b border-border bg-muted/40 py-8" aria-label={labels?.metrics ?? "Project metrics"}>
          <div className="mx-auto grid max-w-7xl grid-cols-2 gap-4 px-4 md:grid-cols-4 md:px-6">
            {metrics.map((metric) => (
              <div key={metric.label} className="rounded-md border border-border bg-background p-5">
                <div className="font-heading text-2xl font-bold text-primary">{metric.value}</div>
                <div className="mt-1 text-sm leading-5 text-muted-foreground">{metric.label}</div>
              </div>
            ))}
          </div>
        </section>

        <section id="framework" className="scroll-mt-20 py-14 md:py-20">
          <div className="mx-auto max-w-7xl px-4 md:px-6">
            <div className="max-w-3xl">
              <p className="text-sm font-semibold uppercase tracking-wide text-primary">{labels?.framework ?? "Design Framework"}</p>
              <h2 className="mt-3 font-heading text-2xl font-bold md:text-4xl">{frameworkTitle}</h2>
              <p className="mt-4 leading-7 text-muted-foreground">{frameworkIntro}</p>
            </div>
            <div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              {framework.map((item) => (
                <article key={item.title} className="rounded-md border border-border bg-background p-5">
                  <h3 className="font-heading text-lg font-semibold">{item.title}</h3>
                  <p className="mt-3 text-sm leading-6 text-muted-foreground">{item.desc}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-muted/35 py-14 md:py-20">
          <div className="mx-auto max-w-7xl px-4 md:px-6">
            <div className="max-w-3xl">
              <p className="text-sm font-semibold uppercase tracking-wide text-primary">{labels?.equipment ?? "Equipment Mix"}</p>
              <h2 className="mt-3 font-heading text-2xl font-bold md:text-4xl">{equipmentTitle}</h2>
              <p className="mt-4 leading-7 text-muted-foreground">{equipmentIntro}</p>
            </div>
            <div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {equipment.map((item) => (
                <article key={item.title} className="rounded-md border border-border bg-background p-5">
                  <h3 className="font-heading text-lg font-semibold">{item.title}</h3>
                  <p className="mt-3 text-sm leading-6 text-muted-foreground">{item.desc}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {gallery && gallery.length > 0 && (
          <section className="py-14 md:py-20" aria-label="Project photo gallery">
            <div className="mx-auto max-w-7xl px-4 md:px-6">
              <h2 className="font-heading text-2xl font-bold md:text-4xl">Reference Builds</h2>
              <div className="mt-8 grid gap-5 md:grid-cols-3">
                {gallery.map((img) => (
                  <figure key={img.src} className="overflow-hidden rounded-md border border-border bg-background">
                    <img
                      src={img.src}
                      alt={img.alt}
                      width="800"
                      height="600"
                      loading="lazy"
                      decoding="async"
                      className="h-56 w-full object-cover"
                    />
                    {img.caption && (
                      <figcaption className="px-4 py-3 text-sm leading-6 text-muted-foreground">{img.caption}</figcaption>
                    )}
                  </figure>
                ))}
              </div>
            </div>
          </section>
        )}

        {specTable && (
          <SpecComparisonTable
            heading={specTable.heading}
            intro={specTable.intro}
            caption={specTable.caption}
            columns={specTable.columns}
            rows={specTable.rows}
            footnote={specTable.footnote}
          />
        )}



        <section className="py-14 md:py-20">
          <div className="mx-auto max-w-7xl px-4 md:px-6">
            <div className="max-w-3xl">
              <p className="text-sm font-semibold uppercase tracking-wide text-primary">{labels?.audience ?? "Best-Fit Buyers"}</p>
              <h2 className="mt-3 font-heading text-2xl font-bold md:text-4xl">{audienceTitle}</h2>
              <p className="mt-4 leading-7 text-muted-foreground">{audienceIntro}</p>
            </div>
            <div className="mt-10 grid gap-4 md:grid-cols-2">
              {audience.map((item) => (
                <article key={item.title} className="rounded-md border border-border bg-background p-5">
                  <h3 className="font-heading text-lg font-semibold">{item.title}</h3>
                  <p className="mt-3 text-sm leading-6 text-muted-foreground">{item.desc}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="border-y border-border bg-muted/35 py-10">
          <div className="mx-auto max-w-7xl px-4 md:px-6">
            <h2 className="font-heading text-xl font-bold">{labels?.related ?? "Related solutions"}</h2>
            <div className="mt-5 flex flex-wrap gap-3">
              {related.map((link) => (
                <a key={link.href} className="rounded-md border border-border bg-background px-4 py-2 text-sm font-medium hover:border-primary hover:text-primary" href={link.href.startsWith("/") && !/^\/(ar|de|es|pt|fr)(?:\/|$)/.test(link.href) ? `${prefix}${link.href}` : link.href}>
                  {link.label}
                </a>
              ))}
            </div>
          </div>
        </section>

        <section className="py-14 md:py-20">
          <div className="mx-auto max-w-4xl px-4 md:px-6">
            <p className="text-sm font-semibold uppercase tracking-wide text-primary">FAQ</p>
            <h2 className="mt-3 font-heading text-2xl font-bold md:text-4xl">{labels?.faq ?? "Procurement Questions"}</h2>
            <div className="mt-8 space-y-4">
              {faq.map((item) => (
                <article key={item.title} className="rounded-md border border-border bg-background p-5">
                  <h3 className="font-heading text-lg font-semibold">{item.title}</h3>
                  <p className="mt-3 text-sm leading-6 text-muted-foreground">{item.desc}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {sources && sources.length > 0 && <SourcesReferences sources={sources} intro={sourceIntro} asOf={sourceAsOf} />}

        <WeeklyPlanningLinks slug={slug} />
        <div id={inquiryAnchor} className="scroll-mt-20">
          <ProductInquiryForm productName={title} productSlug={slug} copy={inquiryCopy} />
        </div>


      </main>

      <Footer />
      <FloatingCTA />
    </div>
  );
};