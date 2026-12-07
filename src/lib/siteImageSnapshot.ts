const SNAPSHOT_KEY = 'ninescape-public-site-images-v1';

export function parseSiteImageSnapshot(raw: string | null): Record<string, string> | null {
  if (!raw) return null;
  try {
    const value: unknown = JSON.parse(raw);
    if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
    const entries = Object.entries(value);
    if (!entries.length || entries.some(([key, url]) =>
      !/^(hero|product|project|feature)\.[\w.]+$/.test(key) ||
      typeof url !== 'string' || !url || /^(javascript|data):/i.test(url)
    )) return null;
    return Object.fromEntries(entries);
  } catch {
    return null;
  }
}

export function readSiteImageSnapshot(): Record<string, string> | null {
  try { return parseSiteImageSnapshot(localStorage.getItem(SNAPSHOT_KEY)); }
  catch { return null; }
}

export function saveSiteImageSnapshot(images: Record<string, string>) {
  try { localStorage.setItem(SNAPSHOT_KEY, JSON.stringify(images)); }
  catch { /* Storage restrictions must not prevent displaying images. */ }
}

export function removeSiteImageSnapshot() {
  try { localStorage.removeItem(SNAPSHOT_KEY); }
  catch { /* Restricted storage is optional. */ }
}