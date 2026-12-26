import { describe, expect, test } from "bun:test";
import { boundedSiteMetadata, localizedProductMetadata } from "../../src/lib/seoMetadata";

describe("site metadata limits", () => {
  test("title stays below 60 including its brand suffix", () => {
    for (const value of ["T".repeat(100), "Long commercial playground equipment manufacturer supplier", "NinescapeLand", "  Equipment | NinescapeLand  "]) {
      const result = boundedSiteMetadata(value, "Description");
      expect(result.title.length).toBeLessThan(60);
      expect(result.title).toBe(result.title.trim());
      expect(result.title.match(/NinescapeLand/g)?.length).toBe(1);
    }
  });
  test("description stays below 160 and is trimmed", () => {
    const result = boundedSiteMetadata("Equipment", "  " + "D".repeat(200) + "  ");
    expect(result.description.length).toBe(159);
    expect(result.description).toBe(result.description.trim());
  });

  test("product translations do not reuse the shared English CMS metadata", () => {
    const product = { name: "Ocean World Playground", name_en: "Ocean World Playground", seo_title: "English SEO title", seo_description: "English SEO description", name_es: "Parque Mundo Oceánico", description_es: "<p>Equipos de juego con temática oceánica.</p>" };
    expect(localizedProductMetadata(product, "en")).toEqual({ title: "English SEO title", description: "English SEO description" });
    expect(localizedProductMetadata(product, "es")).toEqual({ title: "Ocean World Playground · Equipo", description: "Equipos de juego con temática oceánica." });
    const rows = ["en", "es", "pt", "de", "fr", "ar"].map(lang => {
      const meta = localizedProductMetadata(product, lang);
      return boundedSiteMetadata(meta.title, meta.description);
    });
    expect(new Set(rows.map(row => row.title)).size).toBe(6);
    expect(new Set(rows.map(row => row.description)).size).toBe(6);
    for (const row of rows) {
      expect(row.title.length).toBeLessThan(60);
      expect(row.description.length).toBeLessThan(160);
    }
  });

  test("a long product name retains the localized label within the title budget", () => {
    const meta = localizedProductMetadata({ name: "Ocean World Playground ".repeat(8) }, "fr");
    expect(boundedSiteMetadata(meta.title, meta.description).title).toEndWith("· Équipement | NinescapeLand");
  });

  test("generic translated prefixes cannot hide different product models", () => {
    const products = [
      { name: "Quanzhou Coco World", name_fr: "Aire de Jeux Intérieure - Quanzhou Coco World" },
      { name: "Quanzhou Indoor Playground", name_fr: "Aire de Jeux Intérieure - Quanzhou Indoor Playground" },
      { name: "Brazil Freestyle Trampoline", name_fr: "Parc de Trampolines - Brazil Freestyle Trampoline" },
      { name: "Brazil Trampoline Park", name_fr: "Parc de Trampolines - Brazil Trampoline Park" },
    ];
    const titles = products.map(product => {
      const meta = localizedProductMetadata(product, "fr");
      return boundedSiteMetadata(meta.title, meta.description).title;
    });
    expect(new Set(titles).size).toBe(4);
    expect(titles[0]).toStartWith("Quanzhou Coco World");
    expect(titles[2]).toStartWith("Brazil Freestyle Trampoline");
  });
});