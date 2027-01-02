/**
 * Real content-modification dates per route.
 *
 * These are the dates the page content was actually last revised in the
 * repository — NOT build timestamps. Used for schema `dateModified` and for
 * sitemap `lastmod`. When you meaningfully change a page's copy, update its
 * entry here. Routes without an entry fall back to SITE_CONTENT_UPDATED_AT
 * (the last site-wide content revision).
 */

export const SITE_CONTENT_UPDATED_AT = "2026-08-21";

/** Path (no language prefix, no trailing slash) → ISO date of last content revision. */
export const CONTENT_DATES: Record<string, string> = {
  "/commercial-indoor-jungle-gym-equipment": "2026-12-03",
  "/pirate-ship-themed-indoor-playground-equipment": "2026-12-03",
  "/space-themed-indoor-playground-equipment": "2026-12-03",
  "/commercial-role-play-town-equipment": "2026-12-03",
  "/2000-sqm-indoor-playground-equipment-configuration": "2026-12-03",
  "/commercial-indoor-playground-slide-selection": "2026-11-03",
  "/commercial-indoor-playground-netting": "2026-11-03",
  "/indoor-playground-equipment-import-shipping-terms": "2026-11-03",
  "/indoor-playground-factory-acceptance-checklist": "2026-11-03",
  "/multi-site-indoor-playground-equipment-procurement": "2026-11-03",

  "/private-indoor-playground-party-room-design": "2026-12-15",
  "/first-birthday-soft-play-equipment-for-venues": "2026-12-15",
  "/commercial-indoor-playground-tunnels-and-tubes": "2026-10-30",
  "/vacant-mall-unit-indoor-playground-conversion": "2026-10-30",
  "/hotel-resort-indoor-play-amenity-design": "2026-12-22",
  "/": "2026-12-01",
  "/products": "2026-11-03",
  "/products/indoor-playground": "2026-11-03",
  "/products/trampoline-park": "2026-11-03",
  "/products/ninja-course": "2026-11-03",
  "/products/soft-play": "2026-11-03",
  "/about-us": "2026-07-30",
  "/contact": "2026-08-13",
  "/process": "2026-07-30",
  "/projects": "2026-07-30",
  "/blog": "2026-08-13",
  "/faq": "2026-12-01",
  "/safety-certifications": "2026-12-01",
  "/maintenance-warranty": "2026-07-23",
  "/case-studies": "2026-07-23",
  "/customer-testimonials": "2026-07-23",
  "/investment-opportunity": "2026-12-01",
  "/iaapa-asia-2026": "2026-08-06",
  "/privacy": "2026-08-13",
  "/terms": "2026-08-13",

  // Solution / vertical pages
  "/trampoline-park-fec-solutions": "2026-07-16",
  "/indoorplaygroundsolution-office-wellness-solutions": "2026-07-16",
  "/sensory-inclusive-play-solutions": "2026-07-16",
  "/soft-play-equipment-shopping-mall-solutions": "2026-12-22",
  "/gamified-attractions-manufacturer": "2026-07-16",
  "/active-play-running-solutions": "2026-07-16",

  // Weekly aggregation pages (batch 1)
  "/educational-benefits-of-indoor-play-centers": "2026-07-30",
  "/safety-standards-for-trampoline-park-equipment": "2026-08-13",
  "/custom-soft-play-equipment-manufacturer-for-schools": "2026-07-30",
  "/indoor-play-center-educational-activities-by-age": "2026-07-30",

  // Weekly aggregation pages (batch 2)
  "/how-to-create-active-learning-environment": "2026-08-06",
  "/kinesthetic-learning-equipment-benefits": "2026-08-06",
  "/designing-sensory-play-areas-for-education": "2026-08-06",
  "/indoor-trampoline-park-business-for-schools": "2026-08-06",
  "/montessori-indoor-playground-design": "2026-08-06",
  "/themed-indoor-playground-design": "2026-11-11",
  "/homeschool-coop-indoor-play": "2026-08-06",
  "/indoor-summer-camp-playground": "2026-08-06",
  "/indoor-pe-equipment-for-schools": "2026-08-06",
  "/custom-indoor-playground-cost": "2026-08-06",
  "/indoor-playground-roi-analysis-uk": "2026-12-01",
  "/indoor-playground-roi-canada": "2026-12-01",
  "/investment-opportunity/indoor-playground-investment-australia": "2026-12-01",
  "/investment-opportunity/indoor-playground-investment-new-zealand": "2026-12-01",
  "/investment-opportunity/indoor-playground-investment-uae": "2026-12-01",
  "/investment-opportunity/indoor-playground-investment-saudi-arabia": "2026-12-01",
  "/investment-opportunity/indoor-playground-investment-mexico": "2026-12-01",
  "/investment-opportunity/indoor-playground-investment-brazil": "2026-12-01",

  // Weekly aggregation pages (batch 3)
  "/hygienic-indoor-playground-for-infants": "2026-12-09",
  "/home-playroom-design-for-toddlers": "2026-08-14",
  "/safe-indoor-playground-equipment-for-small-spaces": "2026-12-09",
  "/accessible-indoor-playground-design-for-disabilities": "2026-08-14",

  // Weekly aggregation pages (batch 4)
  "/commercial-indoor-playground-flooring-and-mats": "2026-12-15",
  "/indoor-playground-business-plan": "2026-08-20",
  "/family-entertainment-center-business-plan": "2026-12-01",
  "/inclusive-play-center-design-for-children": "2026-12-22",
  "/preschool-playground-equipment-and-soft-play-design": "2026-12-22",
  "/tuv-certified-playground-equipment-supplier": "2026-08-28",
  "/safe-indoor-play-areas-for-6-year-olds": "2026-12-22",

  // Weekly aggregation pages (batch 5)
  "/how-to-design-an-educational-indoor-play-area": "2026-09-04",
  "/indoor-playground-equipment-for-early-childhood-centers": "2026-09-04",
  "/interactive-play-equipment-for-learning-centers": "2026-09-04",
  "/modular-reconfigurable-indoor-play-equipment": "2026-11-11",

  // Weekly aggregation pages (batch 6)
  "/after-school-program-indoor-play-equipment": "2026-09-10",
  "/daycare-indoor-playground-equipment": "2027-01-02",
  "/church-indoor-playground-equipment": "2027-01-02",
  "/sensory-inclusive-play-equipment": "2026-11-18",
  "/screen-free-play-alternatives-for-kids": "2026-09-10",
  "/indoor-playground-total-cost-of-ownership": "2026-09-10",

  // Weekly aggregation pages (batch 7)
  "/how-to-fund-school-playground-equipment": "2026-09-18",
  "/inclusive-indoor-play-equipment-special-education": "2026-09-18",
  "/free-3d-design-for-indoor-play-center": "2026-09-18",
  "/durable-soft-play-equipment-title-1-schools": "2026-09-18",
  "/astm-certified-commercial-trampoline-park-supplier": "2026-09-18",
  "/ninja-course-equipment-indoor-education-centers": "2026-09-18",
  "/complete-indoor-play-center-solutions": "2026-11-11",

  // Weekly aggregation pages (batch 8)
  "/indoor-playground-equipment-factory-direct-price": "2026-09-23",
  "/commercial-indoor-playground-profit-margin": "2026-09-23",
  "/kids-education-combo-play-center-layout-ideas": "2026-09-23",
  "/gross-motor-play-equipment-for-preschoolers": "2026-10-02",
  "/turnkey-indoor-playground-installation-services": "2027-01-02",
  "/indoor-playground-maintenance-and-cleaning-guide": "2026-12-15",
  "/ninja-warrior-course-for-kids-indoor-playground": "2027-01-02",
  "/indoor-trampoline-park-layout-design": "2026-10-08",
  "/indoor-playground-cafe-business-model": "2026-12-09",
  "/restaurant-indoor-playground-layout-design": "2026-12-09",
  "/commercial-indoor-playground-equipment-for-sale": "2026-10-15",
  "/indoor-playground-franchise-vs-independent": "2026-10-15",
  "/toddler-soft-play-area-design": "2026-12-09",
  "/cooperative-play-equipment-for-schools": "2026-10-22",
  "/how-indoor-playgrounds-improve-child-coordination": "2026-10-22",
  "/small-indoor-playground-business-on-a-budget": "2026-10-22",
  "/soft-play-foam-and-material-specifications": "2026-12-15",
  "/indoor-playground-equipment-indonesia": "2026-12-01",
  "/how-to-start-an-indoor-playground-business-2026": "2026-10-08",
  "/homeschool-gym-indoor-play-facility": "2026-10-02",
  "/sensory-playground-equipment-by-sensory-system": "2026-10-02",
  "/active-play-curriculum-for-indoor-play-centers": "2026-10-02",
  "/trampoline-park-and-ninja-course-builder": "2026-09-23",
  "/soft-play-equipment-supplier-cost-breakdown": "2027-01-02",
  "/custom-playground-manufacturer-certification-checklist": "2026-09-23",
  "/astm-certified-indoor-playground-structures": "2026-09-23",

  // Trust pages
  "/privacy-policy": "2026-08-13",
  "/terms-of-service": "2026-08-13",
};

/** Strip language prefix + trailing slash, then look up the real content date. */
export const getContentDate = (pathname: string): string => {
  const clean = pathname.replace(/^\/(en|es|pt|de|fr|ar)(?=\/|$)/, "").replace(/\/$/, "") || "/";
  return CONTENT_DATES[clean] || SITE_CONTENT_UPDATED_AT;
};
