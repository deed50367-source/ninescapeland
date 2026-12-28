import english from '@/content/weekly-2026-12-22/en.json';
import arabic from '@/content/weekly-2026-12-22/ar.json';
import german from '@/content/weekly-2026-12-22/de.json';
import spanish from '@/content/weekly-2026-12-22/es.json';
import portuguese from '@/content/weekly-2026-12-22/pt.json';
import french from '@/content/weekly-2026-12-22/fr.json';
import { b14Language, b14Path, b14Metadata, B14_BASE_URL, B14_LANGUAGES } from './weeklyAggregationB14Registry';
export { b14Language as b20Language, b14Path as b20Path, b14Metadata as b20Metadata, B14_BASE_URL as B20_BASE_URL, B14_LANGUAGES as B20_LANGUAGES };
export const B20_DATE = '2026-12-22';
export type B20Slug = keyof typeof english;
export const b20Slugs = Object.keys(english) as B20Slug[];
const bundles = { en: english, ar: arabic, de: german, es: spanish, pt: portuguese, fr: french };
export function b20Content(pathname: string) { return bundles[b14Language(pathname)]; }
export function b20InboundLinks(slug: string, pathname: string) {
  const content = b20Content(pathname);
  return b20Slugs.filter(key => key !== slug && content[key].parents.some(parent => parent.slug === slug)).map(key => ({ slug: key, label: content[key].title }));
}
// One search task per refreshed URL; keep these distinct from toddler, small-space and vacant-unit topics.
export const b20Intents = {
  'preschool-playground-equipment-and-soft-play-design': 'preschool-age-zone-brief',
  'safe-indoor-play-areas-for-6-year-olds': 'school-age-active-zone-and-attraction-evidence',
  'soft-play-equipment-shopping-mall-solutions': 'mall-operating-model-and-approval-route',
  'hotel-resort-indoor-play-amenity-design': 'hotel-play-room-versus-staffed-kids-club',
  'inclusive-play-center-design-for-children': 'sensory-friendly-layout-and-access-brief',
} as const;
