import { expect, test } from "bun:test";
import { routeLanguage, localizedRoutePath } from "../../src/lib/localePaths";

test("literal language routes retain their locale without a lang route parameter", () => {
  for (const language of ["en", "ar", "de", "es", "pt", "fr"]) {
    const path = language === "en" ? "/blog" : `/${language}/blog`;
    expect(routeLanguage(path)).toBe(language);
    expect(localizedRoutePath("/blog", routeLanguage(path))).toBe(path);
  }
  expect(routeLanguage("/designing-sensory-play-areas-for-education")).toBe("en");
});

test("language changes replace the old prefix rather than nesting two language prefixes", () => {
  expect(localizedRoutePath("/es/blog", "de")).toBe("/de/blog");
  expect(localizedRoutePath("/ar/blog", "en")).toBe("/blog");
  expect(localizedRoutePath("/es/blog", "es")).toBe("/es/blog");
  expect(localizedRoutePath("/es/", "de")).toBe("/de");
});

test("contact destinations and section anchors remain untouched by language navigation", () => {
  for (const path of ["#inquiry-form", "https://wa.me/8619884716623", "mailto:sale@indoorplaygroundsolution.com", "tel:+8619884716623", "//example.com/media"]) {
    expect(localizedRoutePath(path, "es")).toBe(path);
  }
});