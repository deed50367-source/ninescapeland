const LANGUAGE_PREFIX = /^\/(en|ar|de|es|pt|fr)(?=\/|$)/;

export function routeLanguage(pathname: string): string {
  return pathname.match(LANGUAGE_PREFIX)?.[1] ?? "en";
}

export function localizedRoutePath(path: string, language: string): string {
  if (/^(?:[a-z][a-z\d+.-]*:|\/\/|#)/i.test(path)) return path;
  const rooted = path.startsWith("/") ? path : `/${path}`;
  const clean = rooted.replace(LANGUAGE_PREFIX, "").replace(/\/+$/, "") || "/";
  return language === "en" ? clean : `/${language}${clean === "/" ? "" : clean}`;
}