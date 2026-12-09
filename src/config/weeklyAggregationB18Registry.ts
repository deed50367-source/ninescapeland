import english from '@/content/weekly-2026-12-09/en.json';
import arabic from '@/content/weekly-2026-12-09/ar.json';
import german from '@/content/weekly-2026-12-09/de.json';
import spanish from '@/content/weekly-2026-12-09/es.json';
import portuguese from '@/content/weekly-2026-12-09/pt.json';
import french from '@/content/weekly-2026-12-09/fr.json';
import { b14Language, b14Path, b14Metadata, B14_BASE_URL, B14_LANGUAGES } from './weeklyAggregationB14Registry';
export { b14Language as b18Language, b14Path as b18Path, b14Metadata as b18Metadata, B14_BASE_URL as B18_BASE_URL, B14_LANGUAGES as B18_LANGUAGES };
export const B18_DATE = '2026-12-09';
export type B18Slug = keyof typeof english;
export const b18Slugs = Object.keys(english) as B18Slug[];
const bundles = { en: english, ar: arabic, de: german, es: spanish, pt: portuguese, fr: french };
export function b18Content(pathname: string) {
  const language = b14Language(pathname);
  return bundles[language];
}
export function b18InboundLinks(slug: string, pathname: string) {
  const content = b18Content(pathname);
  return b18Slugs.filter(key => content[key].parents.some(parent => parent.slug === slug)).map(key => ({ slug: key, label: content[key].title }));
}

export const b18Intents = {
  'toddler-soft-play-area-design': 'younger-user-equipment-separation',
  'hygienic-indoor-playground-for-infants': 'infant-cleaning-and-use-scope',
  'safe-indoor-playground-equipment-for-small-spaces': 'constrained-site-equipment-selection',
  'restaurant-indoor-playground-layout-design': 'restaurant-service-route-layout',
  'indoor-playground-cafe-business-model': 'cafe-operating-model-and-procurement',
} as const;
export const b18PublishedDates = Object.fromEntries(b18Slugs.map(slug => [slug, english[slug].publishedDate]));
