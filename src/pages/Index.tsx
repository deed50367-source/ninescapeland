import { lazy, Suspense } from "react";
import { useTranslation } from "react-i18next";
import { Header } from "@/components/Header";
import { HeroSection } from "@/components/HeroSection";
import { GlobalActivityTicker } from "@/components/GlobalActivityTicker";
import { PartnersSection } from "@/components/PartnersSection";
import { CoreSolutionsSection } from "@/components/CoreSolutionsSection";
import { ProductsSection } from "@/components/ProductsSection";
import { Footer } from "@/components/Footer";
import { FloatingCTA } from "@/components/FloatingCTA";
import { IAAPAFloatingBanner } from "@/components/IAAPAFloatingBanner";
import { TaapeFloatingBanner } from "@/components/TaapeFloatingBanner";

import MobileBottomNav from "@/components/MobileBottomNav";
import { SEOHead } from "@/components/SEOHead";
import { OrganizationSchema, LocalBusinessSchema, WebsiteSchema, BreadcrumbSchema, ItemListSchema, FAQSchema, HowToSchema, ReviewSchema } from "@/components/StructuredData";
import { LazySection } from "@/components/LazySection";
import { TrustHubLinks } from "@/components/TrustHubLinks";
import { EEATSignature } from "@/components/EEATSignature";
import { GeoAnswerBlock } from "@/components/GeoAnswerBlock";
import { HomeContentGroup, HomeDisclosure } from "@/components/HomeContentGroup";
import { HomeMotion } from "@/components/HomeMotion";
import { reviewedProcurementAnswer } from "@/config/reviewedProcurementFAQ";
import { useLocalizedPath } from "@/hooks/useLocalizedPath";

// Lazy load below-fold sections to speed up initial render
const FeaturesGridSection = lazy(() => import("@/components/FeaturesGridSection").then(m => ({ default: m.FeaturesGridSection })));
const TrampolineFeaturesSection = lazy(() => import("@/components/TrampolineFeaturesSection").then(m => ({ default: m.TrampolineFeaturesSection })));
const NinjaFeaturesSection = lazy(() => import("@/components/NinjaFeaturesSection").then(m => ({ default: m.NinjaFeaturesSection })));
const QuoteCalculator = lazy(() => import("@/components/QuoteCalculator").then(m => ({ default: m.QuoteCalculator })));
const WhyUsSection = lazy(() => import("@/components/WhyUsSection").then(m => ({ default: m.WhyUsSection })));
const CoreValuesSection = lazy(() => import("@/components/CoreValuesSection").then(m => ({ default: m.CoreValuesSection })));
const ProcessSection = lazy(() => import("@/components/ProcessSection").then(m => ({ default: m.ProcessSection })));
const ProjectsStatsSection = lazy(() => import("@/components/ProjectsStatsSection").then(m => ({ default: m.ProjectsStatsSection })));
const InteractiveWorldMap = lazy(() => import("@/components/InteractiveWorldMap").then(m => ({ default: m.InteractiveWorldMap })));
const ProjectsSection = lazy(() => import("@/components/ProjectsSection").then(m => ({ default: m.ProjectsSection })));
const TestimonialsSection = lazy(() => import("@/components/TestimonialsSection").then(m => ({ default: m.TestimonialsSection })));
const FAQSection = lazy(() => import("@/components/FAQSection").then(m => ({ default: m.FAQSection })));
const CTABannerSection = lazy(() => import("@/components/CTABannerSection").then(m => ({ default: m.CTABannerSection })));
const PopularCategoriesSection = lazy(() => import("@/components/PopularCategoriesSection").then(m => ({ default: m.PopularCategoriesSection })));
const FeaturedShowcaseSection = lazy(() => import("@/components/FeaturedShowcaseSection").then(m => ({ default: m.FeaturedShowcaseSection })));
const ContactSection = lazy(() => import("@/components/ContactSection").then(m => ({ default: m.ContactSection })));
const ProductPreloader = lazy(() => import("@/components/ProductPreloader"));

const FAQ_KEYS = ["leadTime", "customDesign", "safety", "warranty", "installation", "budget", "shipping", "materials"] as const;
const PROCESS_KEYS = ["consultation", "design", "manufacturing", "shipping", "installation", "afterSales"] as const;

const Index = () => {
  const { t } = useTranslation();
  const { currentLang } = useLocalizedPath();

  const faqItems = FAQ_KEYS.map((key) => ({
    question: t(`faq.items.${key}.question`),
    answer: reviewedProcurementAnswer(key, currentLang, t(`faq.items.${key}.answer`)),
  })).filter((i) => i.question && i.answer && !i.question.startsWith("faq."));

  const howToSteps = PROCESS_KEYS.map((key) => ({
    name: t(`process.steps.${key}.title`),
    text: t(`process.steps.${key}.description`),
  })).filter((s) => s.name && s.text && !s.name.startsWith("process."));

  // Review schema built from the SAME testimonials rendered on the page, so the
  // structured data always matches visible text (SEO audit 2026-09-18: Review missing).
  const testimonialItems = t("testimonials.items", { returnObjects: true }) as
    | { quote?: string; name?: string; company?: string }[]
    | string;
  const reviews = Array.isArray(testimonialItems)
    ? testimonialItems
        .filter((item) => item?.quote && item?.name)
        .map((item) => ({
          author: item.company ? `${item.name}, ${item.company}` : (item.name as string),
          reviewBody: item.quote as string,
          ratingValue: 5,
        }))
    : [];

  return (
    <HomeMotion><div className="min-h-screen pb-16 md:pb-0">
      <SEOHead pageKey="home" />
      <OrganizationSchema />
      <LocalBusinessSchema />
      <BreadcrumbSchema
        items={[{ name: "Home", url: "https://indoorplaygroundsolution.com/" }]}
      />
      <ItemListSchema
        name="Indoor Playground Equipment Categories"
        description="Custom commercial indoor playground equipment categories manufactured by NinescapeLand"
        items={[
          { position: 1, name: "Indoor Playground Equipment", url: "https://indoorplaygroundsolution.com/products/indoor-playground" },
          { position: 2, name: "Trampoline Park Equipment", url: "https://indoorplaygroundsolution.com/products/trampoline-park" },
          { position: 3, name: "Ninja Warrior Course", url: "https://indoorplaygroundsolution.com/products/ninja-course" },
          { position: 4, name: "Soft Play Equipment", url: "https://indoorplaygroundsolution.com/products/soft-play" },
        ]}
      />
      {faqItems.length > 0 && <FAQSchema items={faqItems} />}
      {reviews.length > 0 && (
        <ReviewSchema
          itemReviewed={{ type: "Product", name: "NinescapeLand Custom Indoor Playground Equipment" }}
          reviews={reviews}
        />
      )}
      {howToSteps.length > 0 && (
        <HowToSchema
          name={t("process.title") + " " + t("process.titleHighlight")}
          description={t("process.description")}
          steps={howToSteps}
          totalTime="P60D"
        />
      )}
      <Header />
      <main className="play-home">
        <HomeContentGroup name="hero" tone="plain">
          <HeroSection />
          <GlobalActivityTicker />
        </HomeContentGroup>
        <HomeContentGroup name="solutions" tone="cream">
          <CoreSolutionsSection />
          <Suspense fallback={null}>
            <LazySection minHeight="100px"><PopularCategoriesSection /></LazySection>
          </Suspense>
        </HomeContentGroup>
        <Suspense fallback={null}>
          <HomeContentGroup name="equipment" tone="plain" scallop>
            <LazySection minHeight="600px" id="products">
              <ProductsSection />
              <HomeDisclosure title={t("products.title") + " " + t("products.titleHighlight")} value="showcase">
                <FeaturedShowcaseSection />
              </HomeDisclosure>
            </LazySection>
          </HomeContentGroup>
          <HomeContentGroup name="features" tone="mint">
            <LazySection minHeight="400px">
              <FeaturesGridSection />
              <HomeDisclosure title={t("trampolineFeatures.title") + " " + t("trampolineFeatures.titleHighlight")} value="trampoline">
                <TrampolineFeaturesSection />
              </HomeDisclosure>
              <HomeDisclosure title={t("ninjaFeatures.title") + " " + t("ninjaFeatures.titleHighlight")} value="ninja">
                <NinjaFeaturesSection />
              </HomeDisclosure>
            </LazySection>
          </HomeContentGroup>
        </Suspense>
        <HomeContentGroup name="procurement" tone="plain">
          <GeoAnswerBlock />
          <Suspense fallback={null}>
            <LazySection minHeight="350px" id="quote-calculator"><QuoteCalculator /></LazySection>
          </Suspense>
        </HomeContentGroup>
        <Suspense fallback={null}>
          <HomeContentGroup name="capabilities" tone="peach">
            <LazySection minHeight="400px">
              <WhyUsSection />
              <TrustHubLinks />
              <HomeDisclosure title={t("coreValues.title") + " " + t("coreValues.titleHighlight")} value="values"><CoreValuesSection /></HomeDisclosure>
            </LazySection>
          </HomeContentGroup>
          <HomeContentGroup name="process" tone="cream" scallop>
            <LazySection minHeight="400px"><ProcessSection /></LazySection>
          </HomeContentGroup>
          <HomeContentGroup name="reach" tone="plain">
            <LazySection minHeight="600px"><ProjectsStatsSection /><InteractiveWorldMap /></LazySection>
          </HomeContentGroup>
          <HomeContentGroup name="projects" tone="mint">
            <LazySection minHeight="450px"><ProjectsSection /></LazySection>
          </HomeContentGroup>
          <HomeContentGroup name="trust" tone="plain">
            <LazySection minHeight="400px"><PartnersSection /><TestimonialsSection /><EEATSignature /></LazySection>
          </HomeContentGroup>
          <HomeContentGroup name="faq" tone="cream">
            <LazySection minHeight="400px"><FAQSection /></LazySection>
          </HomeContentGroup>
          <HomeContentGroup name="contact" tone="peach" scallop>
            <LazySection minHeight="500px" id="contact"><CTABannerSection /><ContactSection /></LazySection>
          </HomeContentGroup>
        </Suspense>
      </main>
      <Footer />
      <FloatingCTA />
      <IAAPAFloatingBanner />
      <TaapeFloatingBanner />
      
      <MobileBottomNav />
      {/* Skip preloader on mobile to save bandwidth */}
      <Suspense fallback={null}>
        <ProductPreloader />
      </Suspense>
    </div></HomeMotion>
  );
};

export default Index;
