import { expect, test } from "bun:test";
import { routeHeadReady, metadataCollisions } from "../lib/prerenderHead.mjs";

test("a fallback homepage head cannot pass a topic capture", () => {
  expect(routeHeadReady({ canonical: "", title: "Indoor Playground Manufacturer", description: "Home", language: "en" }, "/commercial-indoor-playground-netting")).toBe(false);
  expect(routeHeadReady({ canonical: "https://indoorplaygroundsolution.com/", title: "Home", description: "Home", language: "en" }, "/commercial-indoor-playground-netting")).toBe(false);
});
test("the captured head belongs to the exact localized route", () => {
  const head = { canonical: "https://indoorplaygroundsolution.com/ar/products", title: "Products", description: "Catalog", language: "ar" };
  expect(routeHeadReady(head, "/ar/products")).toBe(true);
  expect(routeHeadReady({ ...head, language: "en" }, "/ar/products")).toBe(false);
});

test("a release rejects duplicate emitted titles or descriptions across routes", () => {
  const rows = [
    { route: "/first", title: "Shared title", description: "First description" },
    { route: "/second", title: "Shared title", description: "Second description" },
    { route: "/fr/first", title: "Titre traduit", description: "First description" },
  ];
  expect(metadataCollisions(rows)).toEqual([
    { field: "title", value: "Shared title", routes: ["/first", "/second"] },
    { field: "description", value: "First description", routes: ["/first", "/fr/first"] },
  ]);
});

test("unique translations pass and noindex utility pages do not cause collisions", () => {
  expect(metadataCollisions([
    { route: "/first", title: "First", description: "First description" },
    { route: "/fr/first", title: "Premier", description: "Première description" },
    { route: "/404", title: "First", description: "First description", robots: "noindex, nofollow" },
  ])).toEqual([]);
});