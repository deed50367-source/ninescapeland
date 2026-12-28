# Prerender rules
- Prerender captures require the exact route canonical and locale, not template head markers; any failed capture must fail deployment so fallback homepage metadata cannot reach production.
- Prerender readiness uses document.title (Helmet does not mark title), route canonical/description and locale/H1.
- Saved prerender heads retain one route-owned metadata value and one declaration per shared entity; homepage output must stay within the project's 125KB HTML budget without removing primary answers or sources.
- Prerender: steady worker pool, stop on first failure; blog body <h1> renders as <h2> (single-H1 acceptance).
