import { useTranslation } from "react-i18next";
import { SpecComparisonTable } from "@/components/SpecComparisonTable";
import { SourcesReferences } from "@/components/SourcesReferences";
import { safetySources, safetySourceIntro, SAFETY_SOURCE_DATE } from "@/config/safetyEvidence";
import { getSafetyPage } from "@/config/safetyPageContent";
import { useLocalizedPath } from "@/hooks/useLocalizedPath";

/**
 * GEO (answer-engine) extraction block.
 *
 * Rendered EAGERLY (never inside LazySection) so the prerendered HTML that AI
 * crawlers fetch always contains:
 *  - question-style H2 headings with short, self-contained answers
 *  - a real semantic <table> comparison
 *  - a scoped outbound citation list to primary standards and testing providers
 *
 * All copy is localized, so /es/, /de/, /fr/, /pt/, /ar/ pass the same checks.
 */

const QUESTION_KEYS = ["cost", "leadTime", "standards", "space"] as const;
const ROW_KEYS = ["softPlay", "playground", "trampoline", "ninja"] as const;

export const GeoAnswerBlock = () => {
  const { t } = useTranslation();
  const { currentLang } = useLocalizedPath();
  const safety = getSafetyPage(currentLang);

  const questions = QUESTION_KEYS.map((key) => ({
    q: t(`geo.questions.${key}.q`),
    a: key === "standards" ? safety.framework[0]?.desc ?? "" : t(`geo.questions.${key}.a`),
  })).filter((i) => i.q && !i.q.startsWith("geo."));

  const columns = [
    t("geo.table.col1", "Project type"),
    t("geo.table.col2", "Typical area"),
    t("geo.table.col3", "Budget range (USD)"),
    t("geo.table.col4", "Lead time"),
  ];

  const rows = ROW_KEYS.map((key) => [
    t(`geo.table.rows.${key}.name`),
    t(`geo.table.rows.${key}.area`),
    t(`geo.table.rows.${key}.budget`),
    t(`geo.table.rows.${key}.lead`),
  ]).filter((r) => r[0] && !r[0].startsWith("geo."));

  return (
    <>
      {questions.length > 0 && (
        <section className="py-14 md:py-20 bg-background" aria-labelledby="geo-answers-heading">
          <div className="container mx-auto px-4 max-w-5xl">
            <h2 id="geo-answers-heading" className="text-3xl md:text-4xl font-bold mb-8">
              {t("geo.heading", "Key questions from playground operators")}
            </h2>
            <div className="space-y-8">
              {questions.map((item) => (
                <article key={item.q}>
                  <h2 className="text-xl font-bold leading-snug mb-2 text-start">{item.q}</h2>
                  <p className="text-muted-foreground leading-relaxed">{item.a}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {rows.length > 0 && (
        <SpecComparisonTable
          heading={t("geo.table.heading", "Indoor playground project comparison")}
          intro={t("geo.table.intro", "")}
          caption={t("geo.table.caption", "Comparison of area, budget and lead time by project type")}
          columns={columns}
          rows={rows}
          footnote={t("geo.table.footnote", "")}
        />
      )}

      <SourcesReferences
        heading={t("geo.sources.heading", "Sources & References")}
        intro={safetySourceIntro(currentLang)}
        sources={safetySources()}
        asOf={SAFETY_SOURCE_DATE}
      />
    </>
  );
};
