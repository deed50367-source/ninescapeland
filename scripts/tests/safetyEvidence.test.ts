import { expect, test } from "bun:test";
import { SAFETY_REFERENCE_SCOPE } from "../../src/config/safetyEvidence";
import { getSafetyPage } from "../../src/config/safetyPageContent";
import { getIndonesiaRepairPage, INDONESIA_DELIVERY_REQUIREMENTS } from "../../src/config/indonesiaRepairContent";
import { getContentDate } from "../../src/config/contentDates";

test("soft contained play uses F1918 and is excluded from public-playground F1487 scope", () => {
  expect(SAFETY_REFERENCE_SCOPE.F1918.includes).toEqual(["soft-contained-play"]);
  expect(SAFETY_REFERENCE_SCOPE.F1487.excludes).toContain("soft-contained-play");
});

test("trampoline courts and independent test providers are not interchangeable standard categories", () => {
  expect(SAFETY_REFERENCE_SCOPE.F2970.includes).toEqual(["trampoline-court"]);
  expect(SAFETY_REFERENCE_SCOPE.TUV.kind).toBe("testing-provider");
  expect(SAFETY_REFERENCE_SCOPE.TUV.includes).toEqual([]);
});

test("Indonesian delivery and electricity require project confirmation, not automatic DDP or a local-office claim", () => {
  expect(INDONESIA_DELIVERY_REQUIREMENTS).toEqual({deliveryTerms:"quotation-confirmation",importer:"buyer-appointed",localApproval:"local-review",electricalSupply:"site-verification",localOfficeClaim:false});
});

test("old safety and Indonesia routes preserve original publication dates through six-language revisions", () => {
  for (const lang of ["en", "ar", "de", "es", "pt", "fr"]) {
    expect(getSafetyPage(lang).publishedAt).toBe("2026-08-13");
    expect(getIndonesiaRepairPage(lang).publishedAt).toBe("2026-10-22");
    const prefix=lang==="en"?"":`/${lang}`;
    expect(getContentDate(`${prefix}/safety-certifications`)).toBe("2026-12-01");
    expect(getContentDate(`${prefix}/indoor-playground-equipment-indonesia`)).toBe("2026-12-01");
  }
});