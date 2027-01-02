export const january02BlogSlugs = [
  "used-indoor-playground-equipment",
  "airport-play-area-design",
  "apartment-indoor-playroom-equipment",
  "gym-kids-club-equipment-planning",
] as const;

/** Display dates, one per day December 30 – January 2; not first-publication evidence. */
export const january02BlogDates: Record<string, string> = {
  "used-indoor-playground-equipment": "2026-12-30",
  "airport-play-area-design": "2026-12-31",
  "apartment-indoor-playroom-equipment": "2027-01-01",
  "gym-kids-club-equipment-planning": "2027-01-02",
};

export const january02BlogParents: Record<string, readonly string[]> = {
  "used-indoor-playground-equipment": ["soft-play-equipment-supplier-cost-breakdown"],
  "airport-play-area-design": ["turnkey-indoor-playground-installation-services"],
  "apartment-indoor-playroom-equipment": ["church-indoor-playground-equipment"],
  "gym-kids-club-equipment-planning": ["daycare-indoor-playground-equipment"],
};

export function january02BlogInbound(parent: string) {
  return january02BlogSlugs.filter(slug => january02BlogParents[slug]?.includes(parent));
}

export function january02BlogAuthor(slug: string | undefined): string | undefined {
  return january02BlogSlugs.some(item => item === slug) ? "Gerry" : undefined;
}
