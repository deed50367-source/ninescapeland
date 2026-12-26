import type { LocationPageData } from "./locationPages";

const countryCodes = ["US", "GB", "AE", "SA", "AU", "CA", "DE", "IN", "MX", "BR"];
const countries: Record<string, string[]> = {
  en: ["USA", "UK", "UAE", "Saudi Arabia", "Australia", "Canada", "Germany", "India", "Mexico", "Brazil"],
  es: ["Estados Unidos", "Reino Unido", "Emiratos Árabes", "Arabia Saudita", "Australia", "Canadá", "Alemania", "India", "México", "Brasil"],
  pt: ["Estados Unidos", "Reino Unido", "Emirados Árabes", "Arábia Saudita", "Austrália", "Canadá", "Alemanha", "Índia", "México", "Brasil"],
  de: ["USA", "Großbritannien", "VAE", "Saudi-Arabien", "Australien", "Kanada", "Deutschland", "Indien", "Mexiko", "Brasilien"],
  fr: ["États-Unis", "Royaume-Uni", "Émirats arabes", "Arabie saoudite", "Australie", "Canada", "Allemagne", "Inde", "Mexique", "Brésil"],
  ar: ["الولايات المتحدة", "المملكة المتحدة", "الإمارات", "السعودية", "أستراليا", "كندا", "ألمانيا", "الهند", "المكسيك", "البرازيل"],
};
const copy: Record<string, { topic: string; description: (country: string) => string }> = {
  en: { topic: "Indoor Play Equipment", description: c => `Indoor playground equipment for ${c}: review custom layouts, site requirements, quotation scope and shipping with NinescapeLand.` },
  es: { topic: "Equipos de juego interior", description: c => `Equipos de juego interior para ${c}: revisa distribución, requisitos del local, alcance del presupuesto y transporte con NinescapeLand.` },
  pt: { topic: "Playgrounds internos", description: c => `Equipamentos de playground para ${c}: confira layouts, requisitos do espaço, escopo do orçamento e transporte com a NinescapeLand.` },
  de: { topic: "Indoor-Spielgeräte", description: c => `Indoor-Spielgeräte für ${c}: Planung, Standortanforderungen, Angebotsumfang und Transport mit NinescapeLand besprechen.` },
  fr: { topic: "Jeux intérieurs", description: c => `Équipements de jeux pour ${c} : étudiez l’agencement, les besoins du site, le périmètre du devis et le transport avec NinescapeLand.` },
  ar: { topic: "معدات لعب داخلية", description: c => `معدات ملاعب داخلية في ${c}: راجع التخطيط ومتطلبات الموقع ونطاق عرض الأسعار والشحن مع NinescapeLand.` },
};

/** Only the equipment country pages; keep older catalogue/review routes distinct. */
export function locationMetadata(location: LocationPageData, language: string) {
  const index = countryCodes.indexOf(location.countryCode);
  if (!location.slug.startsWith("indoor-playground-equipment-") || index < 0) return undefined;
  const lang = countries[language] ? language : "en";
  const country = countries[lang][index];
  return { title: `${country}: ${copy[lang].topic}`, description: copy[lang].description(country) };
}