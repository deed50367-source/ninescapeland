import english from '@/content/weekly-2027-01-02/en.json';
import arabic from '@/content/weekly-2027-01-02/ar.json';
import german from '@/content/weekly-2027-01-02/de.json';
import spanish from '@/content/weekly-2027-01-02/es.json';
import portuguese from '@/content/weekly-2027-01-02/pt.json';
import french from '@/content/weekly-2027-01-02/fr.json';
import { b14Language, b14Path, b14Metadata, B14_BASE_URL, B14_LANGUAGES } from './weeklyAggregationB14Registry';
export { b14Language as b21Language, b14Path as b21Path, b14Metadata as b21Metadata, B14_BASE_URL as B21_BASE_URL, B14_LANGUAGES as B21_LANGUAGES };
export const B21_DATE = '2027-01-02';
export type B21Slug = keyof typeof english;
export const b21Slugs = Object.keys(english) as B21Slug[];
const bundles = { en: english, ar: arabic, de: german, es: spanish, pt: portuguese, fr: french };
export function b21Content(pathname: string) { return bundles[b14Language(pathname)]; }
export function b21InboundLinks(slug: string, pathname: string) {
  const content = b21Content(pathname);
  return b21Slugs.filter(key => key !== slug && content[key].parents.some(parent => parent.slug === slug)).map(key => ({ slug: key, label: content[key].title }));
}
// One search task per refreshed URL; keep these apart from early-childhood, modular, total-cost-of-ownership and shipping-terms topics.
export const b21Intents = {
  'daycare-indoor-playground-equipment': 'daycare-equipment-format-by-room',
  'church-indoor-playground-equipment': 'church-location-choice-and-committee-brief',
  'ninja-warrior-course-for-kids-indoor-playground': 'kids-ninja-obstacle-families-and-supplier-evidence',
  'turnkey-indoor-playground-installation-services': 'installation-steps-and-responsibility-split',
  'soft-play-equipment-supplier-cost-breakdown': 'quotation-line-items-and-excluded-costs',
} as const;
