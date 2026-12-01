import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "./ui/accordion";
import { FAQSchema } from "./StructuredData";
import { PROCUREMENT_FAQ_KEYS, reviewedProcurementAnswer } from "@/config/reviewedProcurementFAQ";
import { useLocalizedPath } from "@/hooks/useLocalizedPath";

export const FAQSection = () => {
  const { t } = useTranslation();
  const { currentLang } = useLocalizedPath();

  const faqs = PROCUREMENT_FAQ_KEYS.map(key => ({
    question: t(`faq.items.${key}.question`),
    answer: reviewedProcurementAnswer(key, currentLang, t(`faq.items.${key}.answer`)),
  }));

  return (
    <section id="faq" className="section-padding bg-muted">
      <FAQSchema items={faqs.map(f => ({ question: f.question, answer: f.answer }))} />
      <div className="container-wide">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center max-w-3xl mx-auto mb-8 sm:mb-12"
        >
          <span className="text-accent font-semibold text-xs sm:text-sm uppercase tracking-wider">
            {t("faq.sectionLabel")}
          </span>
          <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-heading font-bold mt-2 sm:mt-3 mb-3 sm:mb-6">
            {t("faq.title")} <span className="text-gradient">{t("faq.titleHighlight")}</span>
          </h2>
          <p className="text-muted-foreground text-sm sm:text-base lg:text-lg px-4 sm:px-0">
            {t("faq.description")}
          </p>
        </motion.div>

        {/* FAQ Accordion */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="max-w-3xl mx-auto"
        >
          <Accordion type="single" collapsible className="space-y-3 sm:space-y-4">
            {faqs.map((faq, index) => (
              <AccordionItem
                key={index}
                value={`item-${index}`}
                className="bg-card rounded-lg sm:rounded-xl px-4 sm:px-6 shadow-soft border-none"
              >
                <AccordionTrigger className="text-start font-heading font-semibold hover:text-primary transition-colors py-4 sm:py-5 text-sm sm:text-base min-h-[48px]">
                  {faq.question}
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground pb-4 sm:pb-5 text-sm sm:text-base">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </motion.div>
      </div>
    </section>
  );
};
