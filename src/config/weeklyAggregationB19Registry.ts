import english from '@/content/weekly-2026-12-15/en.json';
import arabic from '@/content/weekly-2026-12-15/ar.json';
import german from '@/content/weekly-2026-12-15/de.json';
import spanish from '@/content/weekly-2026-12-15/es.json';
import portuguese from '@/content/weekly-2026-12-15/pt.json';
import french from '@/content/weekly-2026-12-15/fr.json';
import { b14Language, b14Path, b14Metadata, B14_BASE_URL, B14_LANGUAGES } from './weeklyAggregationB14Registry';
export { b14Language as b19Language, b14Path as b19Path, b14Metadata as b19Metadata, B14_BASE_URL as B19_BASE_URL, B14_LANGUAGES as B19_LANGUAGES };
export const B19_DATE = '2026-12-15';
export type B19Slug = keyof typeof english;
export const b19Slugs = Object.keys(english) as B19Slug[];
const bundles = { en: english, ar: arabic, de: german, es: spanish, pt: portuguese, fr: french };
export function b19Content(pathname: string) { return bundles[b14Language(pathname)]; }
export function b19InboundLinks(slug: string, pathname: string) {
  const content = b19Content(pathname);
  return b19Slugs.filter(key => key !== slug && content[key].parents.some(parent => parent.slug === slug)).map(key => ({ slug: key, label: content[key].title }));
}
export const b19Intents = {
  'private-indoor-playground-party-room-design': 'party-room-booking-to-layout-brief',
  'first-birthday-soft-play-equipment-for-venues': 'movable-event-kit-handover',
  'indoor-playground-maintenance-and-cleaning-guide': 'surface-access-and-reopening-record',
  'soft-play-foam-and-material-specifications': 'seam-sample-and-report-traceability',
  'commercial-indoor-playground-flooring-and-mats': 'surfacing-assembly-and-installation-scope',
} as const;
