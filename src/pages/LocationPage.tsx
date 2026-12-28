import { heroImages } from "@/config/galleryImages";
import { useParams, Navigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import { MapPin, CheckCircle, ArrowRight, Phone, Globe, Shield, Award, Factory, Truck, HelpCircle } from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { FloatingCTA } from "@/components/FloatingCTA";
import { SEOHead } from "@/components/SEOHead";
import { BreadcrumbSchema, OrganizationSchema, FAQSchema } from "@/components/StructuredData";
import { ProductsSection } from "@/components/ProductsSection";
import { QuoteCalculator } from "@/components/QuoteCalculator";
import { CTABannerSection } from "@/components/CTABannerSection";
import { FAQSection } from "@/components/FAQSection";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { useLocalizedPath } from "@/hooks/useLocalizedPath";
import { useWhatsAppTracking } from "@/hooks/useWhatsAppTracking";
import { getLocationBySlug } from "@/config/locationPages";
import { locationMetadata } from "@/config/locationMetadata";
import { GeoAnswerBlock } from "@/components/GeoAnswerBlock";
import { EEATSignature } from "@/components/EEATSignature";

const processSteps = [
  { icon: Phone, label: "Free Consultation" },
  { icon: Globe, label: "Custom 3D Design" },
  { icon: Factory, label: "Manufacturing" },
  { icon: Shield, label: "Quality Inspection" },
  { icon: Truck, label: "Shipping & Install" },
  { icon: Award, label: "After-Sales Support" },
];

const LocationPage = () => {
  const { slug } = useParams<{ slug: string }>();
  const { i18n } = useTranslation();
  const { localizedPath } = useLocalizedPath();
  const { openWhatsApp } = useWhatsAppTracking();

  const location = slug ? getLocationBySlug(slug) : undefined;

  if (!location) {
    return <Navigate to="/404" replace />;
  }

  const metadata = locationMetadata(location, i18n.language.split("-")[0]);

  const breadcrumbItems = [
    { name: "Home", url: "https://indoorplaygroundsolution.com" },
    { name: `${location.country}`, url: `https://indoorplaygroundsolution.com/locations/${location.slug}` },
  ];

  return (
    <div className="min-h-screen">
      <SEOHead
        pageKey="home"
        dynamicTitle={metadata?.title || location.metaTitle}
        dynamicDescription={metadata?.description || location.metaDescription}
        dynamicKeywords={location.metaKeywords}
      />
      <BreadcrumbSchema items={breadcrumbItems} />
      <OrganizationSchema />
      <Header />

      <main>
        {/* Hero */}
        <section className="relative py-24 md:py-32 overflow-hidden">
          <div className="absolute inset-0 bg-hero">
            <img src={heroImages.products} alt="NinescapeLand commercial playground render" width="1440" height="810" loading="eager" className="h-full w-full object-cover" />
            <div className="absolute inset-0 hero-overlay" />
          </div>
          <div className="container-wide relative z-10">
            <div className="max-w-4xl text-start">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="inline-flex items-center gap-2 bg-accent/20 text-accent px-4 py-2 rounded-full text-sm font-medium mb-6"
              >
                <MapPin className="w-4 h-4" />
                <span>{location.flag} Serving {location.country}</span>
              </motion.div>
              <motion.h1
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="text-[1.25rem] xs:text-2xl sm:text-3xl md:text-5xl lg:text-6xl font-heading font-bold text-hero-foreground leading-tight mb-4"
                style={{ wordBreak: "break-word", overflowWrap: "anywhere", hyphens: "auto" }}
              >
                {location.heroTitle}
                <span className="block text-accent mt-2 text-2xl sm:text-3xl md:text-5xl lg:text-6xl" style={{ wordBreak: "break-word", overflowWrap: "anywhere" }}>{location.heroHighlight}</span>
              </motion.h1>
              <motion.p
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="text-lg md:text-xl text-hero-foreground/80 max-w-2xl mx-auto mb-8"
              >
                {location.heroDescription}
              </motion.p>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="flex flex-col sm:flex-row gap-4 justify-center"
              >
                <Button size="lg" variant="hero" asChild>
                  <a href={localizedPath("/contact")}>
                    Get Free Quote <ArrowRight className="ml-2 w-4 h-4" />
                  </a>
                </Button>
                <Button size="lg" variant="outline" className="border-hero-foreground/30 text-hero-foreground hover:bg-hero-foreground/10" onClick={() => openWhatsApp("other", { pageName: `Location - ${location.country}` })}>
                  <Phone className="mr-2 w-4 h-4" /> WhatsApp Us
                </Button>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Stats */}
        <section className="py-12 bg-muted/50">
          <div className="container-wide">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {location.stats.map((stat, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  className="text-center p-6 bg-card rounded-lg border border-border shadow-none"
                >
                  <div className="text-3xl md:text-4xl font-bold text-primary mb-1">{stat.value}</div>
                  <div className="text-sm text-muted-foreground">{stat.label}</div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Local Benefits */}
        <section className="py-16 md:py-20">
          <div className="container-wide">
            <div className="max-w-3xl mx-auto text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-heading font-bold mb-4">
                Why Choose NinescapeLand in {location.country}?
              </h2>
              <p className="text-muted-foreground text-lg">
                Trusted by businesses across {location.country} for certified, custom-designed indoor entertainment solutions.
              </p>
            </div>
            <div className="grid md:grid-cols-2 gap-6 max-w-3xl mx-auto">
              {location.localBenefits.map((benefit, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  className="flex items-start gap-3 p-4 bg-muted/30 rounded-lg"
                >
                  <CheckCircle className="w-5 h-5 text-accent mt-0.5 shrink-0" />
                  <span className="text-foreground font-medium">{benefit}</span>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Products */}
        <ProductsSection />

        {/* Process */}
        <section className="py-16 md:py-20 bg-muted/30">
          <div className="container-wide">
            <h2 className="text-3xl md:text-4xl font-heading font-bold text-center mb-12">
              Our Process for {location.country} Clients
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
              {processSteps.map((step, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.08 }}
                  className="text-center"
                >
                  <div className="w-14 h-14 mx-auto mb-3 rounded-full bg-primary/10 flex items-center justify-center">
                    <step.icon className="w-6 h-6 text-primary" />
                  </div>
                  <div className="text-sm font-medium">{step.label}</div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        <QuoteCalculator />

        {/* Country-specific FAQ + JSON-LD (long-tail SEO). Falls back to global FAQSection. */}
        {location.faqs && location.faqs.length > 0 ? (
          <section className="py-16 md:py-20" aria-labelledby="location-faq-heading">
            <FAQSchema items={location.faqs} />
            <div className="container-wide">
              <div className="max-w-3xl mx-auto">
                <div className="text-center mb-10">
                  <div className="inline-flex items-center gap-2 bg-accent/10 text-accent px-4 py-2 rounded-full text-sm font-medium mb-4">
                    <HelpCircle className="w-4 h-4" />
                    <span>{location.flag} {location.country} FAQ</span>
                  </div>
                  <h2 id="location-faq-heading" className="text-3xl md:text-4xl font-heading font-bold mb-3">
                    {location.country} Buyer Questions, Answered
                  </h2>
                  <p className="text-muted-foreground text-lg">
                    Everything operators in {location.country} ask about pricing, certification and delivery before placing an order.
                  </p>
                </div>
                <Accordion type="single" collapsible className="w-full space-y-3">
                  {location.faqs.map((faq, i) => (
                    <AccordionItem
                      key={i}
                      value={`faq-${i}`}
                      className="border border-border rounded-lg px-5 bg-background"
                    >
                      <AccordionTrigger className="text-left font-semibold hover:no-underline py-4">
                        {faq.question}
                      </AccordionTrigger>
                      <AccordionContent className="text-muted-foreground leading-relaxed pb-4">
                        {faq.answer}
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </div>
            </div>
          </section>
        ) : (
          <FAQSection />
        )}

        <CTABannerSection />
        <GeoAnswerBlock />
        <EEATSignature />
      </main>

      <Footer />
      <FloatingCTA />
    </div>
  );
};

export default LocationPage;
