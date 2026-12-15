export const december08BlogSlugs = [
  "indoor-playground-party-guest-count",
  "indoor-playground-outside-food-policy",
  "indoor-playground-party-decoration-rules",
  "indoor-playground-party-cancellation-policy",
  "indoor-playground-lost-property-policy",
] as const;

/** One article per day, continuing the editorial calendar after 2026-12-07. */
export const december08BlogDates: Record<string, string> = {
  "indoor-playground-party-guest-count": "2026-12-08",
  "indoor-playground-outside-food-policy": "2026-12-09",
  "indoor-playground-party-decoration-rules": "2026-12-10",
  "indoor-playground-party-cancellation-policy": "2026-12-11",
  "indoor-playground-lost-property-policy": "2026-12-12",
};

export const december08BlogParents: Record<string, readonly string[]> = {
  "indoor-playground-party-guest-count": ["private-indoor-playground-party-room-design"],
  "indoor-playground-outside-food-policy": ["first-birthday-soft-play-equipment-for-venues"],
  "indoor-playground-party-decoration-rules": ["private-indoor-playground-party-room-design"],
  "indoor-playground-party-cancellation-policy": ["first-birthday-soft-play-equipment-for-venues"],
  "indoor-playground-lost-property-policy": ["indoor-playground-maintenance-and-cleaning-guide"],
};

export function december08BlogInbound(parent: string) {
  return december08BlogSlugs.filter(slug => december08BlogParents[slug]?.includes(parent));
}

export function december08BlogAuthor(slug: string | undefined): string | undefined {
  return december08BlogSlugs.some(item => item === slug) ? "Gerry" : undefined;
}
