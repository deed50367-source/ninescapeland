import { useTranslation } from "react-i18next";
import { Header } from "@/components/Header";
import { PageHero } from "@/components/PageHero";
import { FAQSection } from "@/components/FAQSection";
import { ContactSection } from "@/components/ContactSection";
import { Footer } from "@/components/Footer";
import { FloatingCTA } from "@/components/FloatingCTA";
import { SEOHead } from "@/components/SEOHead";
import { FAQSchema, BreadcrumbSchema } from "@/components/StructuredData";
import { useLocalizedPath } from "@/hooks/useLocalizedPath";
import { LazySection } from "@/components/LazySection";
import { GeoAnswerBlock } from "@/components/GeoAnswerBlock";
import { PROCUREMENT_FAQ_KEYS, reviewedProcurementAnswer } from "@/config/reviewedProcurementFAQ";

const FAQ = () => {
  const { t } = useTranslation();
  const { localizedPath, currentLang } = useLocalizedPath();

  // FAQ items for structured data
  const faqItems = PROCUREMENT_FAQ_KEYS.map(key => ({
    question: t(`faq.items.${key}.question`),
    answer: reviewedProcurementAnswer(key, currentLang, t(`faq.items.${key}.answer`)),
  }));

  const breadcrumbItems = [
    { name: t("nav.home", "Home"), url: "https://indoorplaygroundsolution.com" },
    { name: "FAQ", url: "https://indoorplaygroundsolution.com/faq" },
  ];

  const heroBreadcrumbs = [
    { label: t("nav.home", "Home"), href: localizedPath("/") },
    { label: "FAQ" },
  ];

  return (
    <div className="min-h-screen">
      <SEOHead pageKey="faq" />
      <FAQSchema items={faqItems} />
      <BreadcrumbSchema items={breadcrumbItems} />
      <Header />
      <main>
        <PageHero
          titleKey="pages.faq.title"
          titleHighlightKey="pages.faq.titleHighlight"
          descriptionKey="pages.faq.description"
          imageConfigKey="hero.faq"
          breadcrumbs={heroBreadcrumbs}
        />
        <FAQSection />
        <GeoAnswerBlock />
        <LazySection minHeight="500px">
          <ContactSection />
        </LazySection>
      </main>
      <Footer />
      <FloatingCTA />
    </div>
  );
};

export default FAQ;