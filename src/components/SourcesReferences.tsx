import { ExternalLink } from "lucide-react";
import { useTranslation } from "react-i18next";

const sourceDateLabels: Record<string, string> = {
  en: "Source data as of",
  es: "Datos de las fuentes a fecha de",
  pt: "Dados das fontes em",
  de: "Quellenstand",
  fr: "Données des sources au",
  ar: "بيانات المصادر حتى",
};

const sourceLabels: Record<string, { heading: string; intro: string }> = {
  en: { heading: "Sources & References", intro: "Safety and compliance claims on this page reference the following primary standards and regulatory publications." },
  es: { heading: "Fuentes y referencias", intro: "Las afirmaciones sobre seguridad y cumplimiento de esta página se basan en las siguientes normas y publicaciones oficiales." },
  pt: { heading: "Fontes e referências", intro: "As afirmações sobre segurança e conformidade desta página baseiam-se nas seguintes normas e publicações oficiais." },
  de: { heading: "Quellen und Referenzen", intro: "Die Aussagen zu Sicherheit und Konformität auf dieser Seite beziehen sich auf die folgenden Normen und behördlichen Veröffentlichungen." },
  fr: { heading: "Sources et références", intro: "Les affirmations relatives à la sécurité et à la conformité sur cette page s’appuient sur les normes et publications officielles suivantes." },
  ar: { heading: "المصادر والمراجع", intro: "تستند المعلومات المتعلقة بالسلامة والامتثال في هذه الصفحة إلى المعايير والمنشورات الرسمية التالية." },
};

export interface SourceItem {
  /** Standard / publication name, e.g. "ASTM F1487-21" */
  label: string;
  /** Issuing body, e.g. "ASTM International" */
  publisher: string;
  /** Official URL of the standard or publication */
  url: string;
  /** Why this source is cited on the page */
  note?: string;
}

interface SourcesReferencesProps {
  heading?: string;
  intro?: string;
  sources: SourceItem[];
  /** Human-readable "data as of" stamp shown under the intro */
  asOf?: string;
}

/**
 * "Sources / References" block.
 *
 * Answer engines weigh outbound citations to authoritative primary sources as
 * an E-E-A-T signal. Every URL here must be an official standards-body or
 * regulator page — never a paraphrase or an affiliate link.
 */
export const SourcesReferences = ({
  heading,
  intro,
  sources,
  asOf = "September 2026",
}: SourcesReferencesProps) => {
  const { i18n } = useTranslation();
  const language = i18n.resolvedLanguage?.split("-")[0] || "en";
  const labels = sourceLabels[language] ?? sourceLabels.en;
  const dateMatch = asOf.match(/^([A-Za-z]+) (\d{4})$/);
  const parsedDate = dateMatch ? new Date(`${dateMatch[1]} 1, ${dateMatch[2]} 12:00:00 UTC`) : null;
  const localizedDate = parsedDate && Number.isFinite(parsedDate.getTime())
    ? new Intl.DateTimeFormat(language, { month: "long", year: "numeric", timeZone: "UTC" }).format(parsedDate)
    : asOf;
  if (!sources.length) return null;

  return (
    <section className="py-12 md:py-16 bg-muted/30 border-t border-border" aria-labelledby="sources-heading">
      <div className="container mx-auto px-4 max-w-4xl">
        <h2 id="sources-heading" className="text-2xl md:text-3xl font-bold mb-3">
          {heading ?? labels.heading}
        </h2>
        <p className="text-muted-foreground mb-2">{intro ?? labels.intro}</p>
        {/* Answer engines check that cited figures carry an explicit cut-off date */}
        <p className="text-sm text-muted-foreground mb-6">
          {sourceDateLabels[language] || sourceDateLabels.en} {localizedDate}
        </p>
        <ol className="space-y-4 list-decimal list-inside">
          {sources.map((s) => (
            <li key={s.url} className="text-sm md:text-base leading-relaxed">
              <a
                href={s.url}
                target="_blank"
                rel="noopener"
                className="font-semibold text-primary hover:text-accent underline underline-offset-4 inline-flex items-baseline gap-1"
              >
                {s.label}
                <ExternalLink className="w-3.5 h-3.5 flex-shrink-0" aria-hidden="true" />
              </a>
              <span className="text-muted-foreground"> — {s.publisher}</span>
              {s.note && <span className="block text-muted-foreground mt-1">{s.note}</span>}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
};
