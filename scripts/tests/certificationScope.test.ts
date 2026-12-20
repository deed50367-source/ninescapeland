import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";

// Rule: the site states only certificates in the verified package (EN 1176, CE,
// trampoline certificates, material flame tests). No ISO / TÜV / SGS claims and
// no ASTM F1918 whole-unit certification in shared UI copy.
const LANGS = ["en", "es", "pt", "de", "fr", "ar"];
const BANNED = /ISO ?\d{4,5}|\bISO\b|T[UÜ]V|\bSGS\b|F1918/;
const ALLOWED_KEYS = new Set(["seo.safetyCertifications.keywords"]);

const flatten = (value: unknown, path = "", out: [string, string][] = []) => {
  if (typeof value === "string") out.push([path, value]);
  else if (value && typeof value === "object")
    for (const [k, v] of Object.entries(value)) flatten(v, path ? `${path}.${k}` : k, out);
  return out;
};

for (const lang of LANGS) {
  const files = lang === "en" ? ["src/i18n/locales/en.json"] : [`src/i18n/locales/${lang}.json`, `public/locales/${lang}.json`];
  for (const file of files) {
    test(`${file} makes no unverified certification claim`, () => {
      const offenders = flatten(JSON.parse(readFileSync(file, "utf8")))
        .filter(([key, text]) => !key.startsWith("iaapa.") && !ALLOWED_KEYS.has(key) && BANNED.test(text))
        .map(([key]) => key);
      expect(offenders).toEqual([]);
    });
  }
}

test("homepage certification badges stay within the verified scope", () => {
  for (const file of ["src/components/HeroSection.tsx", "src/components/WhyUsSection.tsx", "src/components/TrustHubLinks.tsx"]) {
    expect(readFileSync(file, "utf8")).not.toMatch(BANNED);
  }
});
