import english from '@/content/weekly-2026-12-03/en.json';
import arabic from '@/content/weekly-2026-12-03/ar.json';
import german from '@/content/weekly-2026-12-03/de.json';
import spanish from '@/content/weekly-2026-12-03/es.json';
import portuguese from '@/content/weekly-2026-12-03/pt.json';
import french from '@/content/weekly-2026-12-03/fr.json';
import { b14Language, b14Path, b14Metadata, B14_BASE_URL, B14_LANGUAGES } from './weeklyAggregationB14Registry';
export { b14Language as b17Language, b14Path as b17Path, b14Metadata as b17Metadata, B14_BASE_URL as B17_BASE_URL, B14_LANGUAGES as B17_LANGUAGES };
export const B17_DATE = '2026-12-03';
export type B17Slug = keyof typeof english;
export const b17Slugs = Object.keys(english) as B17Slug[];
const bundles = { en: english, ar: arabic, de: german, es: spanish, pt: portuguese, fr: french };
export function b17Content(pathname: string) {
  const language = b14Language(pathname);
  return bundles[language];
}
export function b17InboundLinks(slug: string, pathname: string) {
  const content = b17Content(pathname);
  return b17Slugs.filter(key => content[key].parents.some(parent => parent.slug === slug)).map(key => ({ slug: key, label: content[key].title }));
}
