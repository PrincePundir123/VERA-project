import { describe, expect, it } from "vitest";
import { ENFORCEMENT_CASES, LEGAL_CORPUS } from "@/data/corpus-loader";
import { runDeterministicScanner } from "@/lib/deterministic-scanner";
import { retrieveLegalContext } from "@/lib/retriever";

describe("retrieveLegalContext & corpus integrity", () => {
  it("contains 43 curated statutory articles and 22 enforcement precedents across EU, UK, US, and India", () => {
    expect(LEGAL_CORPUS.length).toBe(43);
    expect(ENFORCEMENT_CASES.length).toBe(22);
    expect(
      LEGAL_CORPUS.filter((a) => a.jurisdictions.includes("IN")).length,
    ).toBe(8);
    expect(
      ENFORCEMENT_CASES.filter((c) => c.jurisdictions.includes("IN")).length,
    ).toBe(4);
  });

  it("filters strictly by US jurisdiction when only US market is targeted", () => {
    const copy =
      "Paid ambassador quote without disclosure and €0 due now* auto-renewal.";
    const signals = runDeterministicScanner(copy, ["US"]);
    const result = retrieveLegalContext({
      copy,
      targetMarkets: ["US"],
      signals,
    });

    expect(result.articles.length).toBeGreaterThan(0);
    for (const article of result.articles) {
      expect(article.jurisdictions).toContain("US");
    }
    const ids = result.articles.map((a) => a.id);
    expect(ids).toContain("FTC-16CFR255");
  });

  it("retrieves GDPR consent and DSA dark pattern articles for EU inputs", () => {
    const copy =
      "[x] Yes, subscribe me to promotional emails (pre-checked). To cancel, call our retention specialist.";
    const signals = runDeterministicScanner(copy, ["EU"]);
    const result = retrieveLegalContext({
      copy,
      targetMarkets: ["EU"],
      signals,
    });

    const ids = result.articles.map((a) => a.id);
    expect(ids).toContain("GDPR-Art7");
    expect(ids).toContain("DSA-Art25");
    expect(result.cases.length).toBeGreaterThan(0);
  });

  it("expands France / EU Marketing to include EU directives and French Influencer Law", () => {
    const copy =
      "Gifted PR creator quote by @ChloeParisStyle with label omitted and 100% Eco-Friendly claim.";
    const signals = runDeterministicScanner(copy, ["FR_EU_MARKETING"]);
    const result = retrieveLegalContext({
      copy,
      targetMarkets: ["FR_EU_MARKETING"],
      signals,
    });

    const ids = result.articles.map((a) => a.id);
    expect(ids).toContain("FR-LoiInfluenceurs-2023");
    expect(ids).toContain("EU-EMP-GreenClaims");
  });

  it("filters strictly by India (IN) jurisdiction and retrieves DPDP, CCPA Dark Patterns, ASCI, and SEBI articles", () => {
    const copy =
      "Guaranteed 18% APY risk-free returns! Offer ends in 04:59! ₹199 fee auto-added to cart. [x] Yes, subscribe me to promotional WhatsApp alerts. Paid ambassador quote by @FinGuruMumbai label omitted.";
    const signals = runDeterministicScanner(copy, ["IN"]);
    const result = retrieveLegalContext({
      copy,
      targetMarkets: ["IN"],
      signals,
    });

    expect(result.articles.length).toBeGreaterThan(0);
    for (const article of result.articles) {
      expect(article.jurisdictions).toContain("IN");
    }
    const ids = result.articles.map((a) => a.id);
    expect(ids).toContain("IN-DPDP-Sec6");
    expect(ids).toContain("IN-CCPA-DarkPatterns-2023");
    expect(ids).toContain("IN-SEBI-RBI-FinPromotions");
    expect(ids).toContain("IN-CCPA-Influencer-2023");
    expect(result.cases.length).toBeGreaterThan(0);
  });
});
