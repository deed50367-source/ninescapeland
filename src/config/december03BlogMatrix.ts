export const december03BlogSlugs = [
  "toddler-soft-play-equipment",
  "infant-indoor-play-area",
  "small-indoor-playground-equipment",
  "restaurant-playground-equipment",
  "indoor-playground-cafe-equipment",
] as const;

/** One article per day, continuing the editorial calendar after 2026-12-02. */
export const december03BlogDates: Record<string, string> = {
  "toddler-soft-play-equipment": "2026-12-03",
  "infant-indoor-play-area": "2026-12-04",
  "small-indoor-playground-equipment": "2026-12-05",
  "restaurant-playground-equipment": "2026-12-06",
  "indoor-playground-cafe-equipment": "2026-12-07",
};

export const december03BlogParents: Record<string, readonly string[]> = {
  "toddler-soft-play-equipment": ["toddler-soft-play-area-design"],
  "infant-indoor-play-area": ["hygienic-indoor-playground-for-infants"],
  "small-indoor-playground-equipment": ["safe-indoor-playground-equipment-for-small-spaces"],
  "restaurant-playground-equipment": ["restaurant-indoor-playground-layout-design"],
  "indoor-playground-cafe-equipment": ["indoor-playground-cafe-business-model"],
};

export function december03BlogInbound(parent: string) {
  return december03BlogSlugs.filter(slug => december03BlogParents[slug]?.includes(parent));
}

export function december03BlogAuthor(slug: string | undefined): string | undefined {
  return december03BlogSlugs.some(item => item === slug) ? "Gerry" : undefined;
}
