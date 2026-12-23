export const december13BlogSlugs = [
  "indoor-playground-rules",
  "indoor-playground-membership",
  "indoor-playground-waiver",
  "soft-play-booking",
] as const;

/** One article per day, continuing the editorial calendar after 2026-12-12. */
export const december13BlogDates: Record<string, string> = {
  "indoor-playground-rules": "2026-12-13",
  "indoor-playground-membership": "2026-12-14",
  "indoor-playground-waiver": "2026-12-15",
  "soft-play-booking": "2026-12-16",
};

export const december13BlogParents: Record<string, readonly string[]> = {
  "indoor-playground-rules": ["preschool-playground-equipment-and-soft-play-design"],
  "indoor-playground-membership": ["soft-play-equipment-shopping-mall-solutions"],
  "indoor-playground-waiver": ["safe-indoor-play-areas-for-6-year-olds"],
  "soft-play-booking": ["hotel-resort-indoor-play-amenity-design"],
};

export function december13BlogInbound(parent: string) {
  return december13BlogSlugs.filter(slug => december13BlogParents[slug]?.includes(parent));
}

export function december13BlogAuthor(slug: string | undefined): string | undefined {
  return december13BlogSlugs.some(item => item === slug) ? "Gerry" : undefined;
}
