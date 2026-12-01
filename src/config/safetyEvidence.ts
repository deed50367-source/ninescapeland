import type { SourceItem } from "@/components/SourcesReferences";

// Scope labels are not a claim that a manufacturer holds a certificate.
export const SAFETY_REFERENCE_SCOPE = {
 F1918: { kind: "standard", includes: ["soft-contained-play"], excludes: ["public-playground", "trampoline-court"] },
 F1487: { kind: "standard", includes: ["public-playground"], excludes: ["soft-contained-play", "home-playground"] },
 F2970: { kind: "standard", includes: ["trampoline-court"], excludes: ["consumer-trampoline"] },
 TUV: { kind: "testing-provider", includes: [], excludes: [] },
} as const;
export const SAFETY_SOURCE_DATE = "December 2026";
export const SAFETY_REFERENCE_URLS = [
 "https://store.astm.org/f1918-21.html",
 "https://store.astm.org/f1487-25.html",
 "https://store.astm.org/f2970-25.html",
 "https://www.tuv.com/usa/en/playgrounds-and-playground-equipment.html",
];
const scopeNotes: Record<string,string> = {
 en:"These publications describe scope and testing services, not NinescapeLand certificates. Match the product, standard edition, report number and issuer; confirm local requirements separately. They do not substantiate prices, lead times or materials used in an order.",
 es:"Estas publicaciones describen ámbitos y servicios de ensayo, no certificados de NinescapeLand. Verifique producto, edición, informe y emisor; confirme los requisitos locales. No acreditan precios, plazos ni materiales de un pedido.",
 pt:"Estas publicações descrevem escopos e serviços de ensaio, não certificados da NinescapeLand. Confira produto, edição, relatório e emissor; confirme os requisitos locais. Não comprovam preços, prazos ou materiais do pedido.",
 de:"Diese Quellen beschreiben Geltungsbereiche und Prüfleistungen, keine NinescapeLand-Zertifikate. Prüfen Sie Produkt, Normausgabe, Bericht und Aussteller sowie örtliche Anforderungen. Preise, Lieferzeiten und Auftragsmaterialien werden damit nicht belegt.",
 fr:"Ces publications décrivent des périmètres et services d’essai, non des certificats NinescapeLand. Vérifiez produit, édition, rapport et émetteur, puis les exigences locales. Elles ne prouvent ni prix, ni délais, ni matériaux d’une commande.",
 ar:"تصف هذه المصادر نطاق المعايير وخدمات الاختبار، وليست شهادات لشركة NinescapeLand. طابق المنتج وإصدار المعيار ورقم التقرير والجهة المصدرة، وأكد المتطلبات المحلية منفصلة. لا تثبت الأسعار أو المدد أو مواد الطلب.",
};
export const safetySourceIntro = (language: string) => scopeNotes[language] ?? scopeNotes.en;
export const safetySources = (): SourceItem[] => [
 {label:"ASTM F1918-21 — Soft Contained Play Equipment",publisher:"ASTM International",url:SAFETY_REFERENCE_URLS[0]},
 {label:"ASTM F1487-25 — Playground Equipment for Public Use",publisher:"ASTM International",url:SAFETY_REFERENCE_URLS[1]},
 {label:"ASTM F2970-25 — Trampoline Courts",publisher:"ASTM International",url:SAFETY_REFERENCE_URLS[2]},
 {label:"TÜV Rheinland — Playground equipment testing",publisher:"TÜV Rheinland",url:SAFETY_REFERENCE_URLS[3]},
];
