const SITE_NAME = "NinescapeLand";

function limitText(value: string, maxLength: number): string {
  const trimmed = value.trim();
  if (trimmed.length <= maxLength) return trimmed;
  const prefix = trimmed.slice(0, maxLength + 1);
  const lastSpace = prefix.lastIndexOf(" ");
  return (lastSpace > maxLength * 0.6 ? prefix.slice(0, lastSpace) : trimmed.slice(0, maxLength)).replace(/[\s|,;:—–-]+$/u, "").trim();
}

/** Limits include the brand suffix, not just the translated title. */
export function boundedSiteMetadata(title: string, description: string) {
  const suffix = ` | ${SITE_NAME}`;
  const topic = title.replace(/\s*[|—–-]?\s*NinescapeLand\s*/giu, " ").trim() || SITE_NAME;
  const fullTitle = topic === SITE_NAME ? SITE_NAME : `${limitText(topic, 59 - suffix.length)}${suffix}`;
  return { title: fullTitle, description: limitText(description, 159) };
}

type ProductMetadataSource = {
  name: string;
  name_en?: string | null;
  seo_title?: string | null;
  seo_description?: string | null;
  short_description?: string | null;
  description?: string | null;
  description_en?: string | null;
} & Partial<Record<`name_${"ar" | "de" | "es" | "pt" | "fr"}` | `description_${"ar" | "de" | "es" | "pt" | "fr"}`, string | null>>;

const productCopy: Record<string, { suffix: string; description: (name: string) => string }> = {
  es: { suffix: " · Equipo", description: name => `${name}: consulta las opciones de equipos, distribución y requisitos del proyecto con NinescapeLand.` },
  pt: { suffix: " · Equipamento", description: name => `${name}: confira opções de equipamentos, layout e requisitos do projeto com a NinescapeLand.` },
  de: { suffix: " · Gerät", description: name => `${name}: Geräteoptionen, Planung und Projektanforderungen mit NinescapeLand besprechen.` },
  fr: { suffix: " · Équipement", description: name => `${name} : consultez les équipements, l’agencement et les besoins du projet avec NinescapeLand.` },
  ar: { suffix: " · معدات", description: name => `${name}: راجع خيارات المعدات والتخطيط ومتطلبات المشروع مع NinescapeLand.` },
};

/** The CMS has one shared SEO field, but localized names/descriptions per product. */
export function localizedProductMetadata(product: ProductMetadataSource, language: string) {
  const lang = language.split("-")[0];
  const englishName = product.name_en || product.name;
  const plain = (value: string) => value.replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
  if (!productCopy[lang]) {
    return { title: product.seo_title?.trim() || englishName, description: product.seo_description?.trim() || product.short_description?.trim() || plain(String(product.description_en || product.description || "")) };
  }
  const copy = productCopy[lang];
  const name = String(product[`name_${lang}`] || englishName).trim();
  const translatedDescription = product[`description_${lang}`];
  const description = typeof translatedDescription === "string" && translatedDescription.trim() && translatedDescription !== product.description_en
    ? plain(translatedDescription)
    : copy.description(name);
  // Reserve room for the localized equipment label AND the existing brand suffix.
  // Translated fields prepend a long generic category before the actual model.
  // Start with the stored model identity so shortening cannot erase its distinction.
  return { title: `${limitText(englishName.trim(), 44 - copy.suffix.length)}${copy.suffix}`, description };
}