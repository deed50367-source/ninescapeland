export const november28BlogSlugs = [
  "indoor-playground-fire-safety",
  "playground-equipment-drawing-revision-control",
  "playground-equipment-unloading",
  "playground-theme-licensing",
  "role-play-equipment-storage",
] as const;

/** Staggered publication dates requested by the editor: one per day from 2026-11-28. */
export const november28BlogDates: Record<string, string> = {
  "indoor-playground-fire-safety": "2026-11-28",
  "playground-equipment-drawing-revision-control": "2026-11-29",
  "playground-equipment-unloading": "2026-11-30",
  "playground-theme-licensing": "2026-12-01",
  "role-play-equipment-storage": "2026-12-02",
};

export const november28BlogParents: Record<string, readonly string[]> = {
  "indoor-playground-fire-safety": ["soft-play-foam-and-material-specifications"],
  "playground-equipment-drawing-revision-control": ["indoor-playground-factory-acceptance-checklist"],
  "playground-equipment-unloading": ["indoor-playground-equipment-import-shipping-terms"],
  "playground-theme-licensing": ["themed-indoor-playground-design"],
  "role-play-equipment-storage": ["commercial-role-play-town-equipment"],
};

export function november28BlogInbound(parent: string) {
  return november28BlogSlugs.filter(slug => november28BlogParents[slug]?.includes(parent));
}

export function november28BlogAuthor(slug: string | undefined): string | undefined {
  return november28BlogSlugs.some(item => item === slug) ? "Gerry" : undefined;
}
