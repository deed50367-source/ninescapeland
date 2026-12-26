export function routeHeadReady(head, route) {
  const path = route.replace(/\/$/, "") || "/";
  const canonical = `https://indoorplaygroundsolution.com${path}`;
  return head.canonical === canonical && head.title.trim().length > 0 &&
    head.description.trim().length > 0 && head.language === (route.match(/^\/(ar|de|es|pt|fr)(?:\/|$)/)?.[1] || "en");
}

/** Compare the emitted values, after shortening, not the unbounded source copy. */
export function metadataCollisions(rows) {
  const problems = [];
  for (const field of ["title", "description"]) {
    const groups = new Map();
    for (const row of rows) {
      if (/\bnoindex\b/i.test(row.robots || "")) continue;
      const value = row[field]?.trim();
      if (!value) continue;
      if (!groups.has(value)) groups.set(value, new Set());
      groups.get(value).add(row.route);
    }
    for (const [value, routes] of groups) {
      if (routes.size > 1) problems.push({ field, value, routes: [...routes].sort() });
    }
  }
  return problems;
}