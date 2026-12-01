import { expect, test } from "bun:test";
import { FEC_CONTENT_DATES, getFecBusinessPlan } from "../../src/config/fecBusinessPlan";
import { getContentDate } from "../../src/config/contentDates";

test("FEC revisions preserve August 20 publication and record December 1 modification across six locales", () => {
  expect(FEC_CONTENT_DATES).toEqual({ published: "2026-08-20", modified: "2026-12-01" });
  for (const language of ["en", "ar", "de", "es", "pt", "fr"]) {
    expect(getFecBusinessPlan(language).publishedAt).toBe("2026-08-20");
    expect(getContentDate(`${language === "en" ? "" : `/${language}`}/family-entertainment-center-business-plan`)).toBe("2026-12-01");
  }
});