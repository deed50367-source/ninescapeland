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
      <main>
        {/* Above-the-fold: loaded eagerly */}
        <HeroSection />
        <GlobalActivityTicker />
        <LazySection minHeight="500px"><PartnersSection /></LazySection>
        <CoreSolutionsSection />
        <LazySection minHeight="800px" id="products"><ProductsSection /></LazySection>

        {/* GEO: eagerly rendered Q&A + table + citations so prerendered HTML carries them */}
        <GeoAnswerBlock />

        {/* Below-the-fold: deferred DOM mounting via IntersectionObserver */}
        <Suspense fallback={null}>
          <LazySection minHeight="400px">
            <FeaturesGridSection />
          </LazySection>
          <LazySection minHeight="400px">
            <TrampolineFeaturesSection />
          </LazySection>
          <LazySection minHeight="400px">
            <NinjaFeaturesSection />
          </LazySection>
          <LazySection minHeight="500px" id="quote-calculator">
            <QuoteCalculator />
          </LazySection>
          <LazySection minHeight="400px">
            <WhyUsSection />
          </LazySection>
          <LazySection minHeight="300px">
            <TrustHubLinks />
          </LazySection>
          <LazySection minHeight="400px">
            <CoreValuesSection />
          </LazySection>
          <LazySection minHeight="400px">
            <ProcessSection />
          </LazySection>
          <LazySection minHeight="300px">
            <ProjectsStatsSection />
          </LazySection>
          <LazySection minHeight="500px">
            <InteractiveWorldMap />
          </LazySection>
          <LazySection minHeight="400px">
            <ProjectsSection />
          </LazySection>
          <LazySection minHeight="300px">
            <TestimonialsSection />
          </LazySection>
          <LazySection minHeight="300px">
            <EEATSignature />
          </LazySection>
          <LazySection minHeight="400px">
            <FAQSection />
          </LazySection>
          <LazySection minHeight="300px">
            <CTABannerSection />
          </LazySection>
          <LazySection minHeight="400px">
            <FeaturedShowcaseSection />
          </LazySection>
          <LazySection minHeight="300px">
            <PopularCategoriesSection />
          </LazySection>
          <LazySection minHeight="500px" id="contact">
            <ContactSection />
          </LazySection>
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
