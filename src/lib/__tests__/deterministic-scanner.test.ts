import { describe, expect, it } from "vitest";
import { FOUNDER_PRESETS } from "@/data/founder-presets";
import { runDeterministicScanner } from "@/lib/deterministic-scanner";
import { extractDomSignalsFromHtml } from "@/lib/scraper";

describe("runDeterministicScanner", () => {
  it("detects pre-checked marketing consent and guaranteed ROI in PulseAI preset", () => {
    const pulseai = FOUNDER_PRESETS.find((p) => p.id === "pulseai");
    expect(pulseai).toBeDefined();

    const signals = runDeterministicScanner(
      pulseai!.copy,
      pulseai!.targetMarkets,
    );
    const ruleIds = signals.map((s) => s.ruleId);

    expect(ruleIds).toContain("DET-PRECHECKED-CONSENT");
    expect(ruleIds).toContain("DET-SILENT-AI-TRAINING");
    expect(ruleIds).toContain("DET-GUARANTEED-ROI");
  });

  it("detects greenwashing buzzwords, fake urgency timers, and undisclosed influencer endorsements", () => {
    const verdant = FOUNDER_PRESETS.find((p) => p.id === "verdantglow");
    expect(verdant).toBeDefined();

    const signals = runDeterministicScanner(
      verdant!.copy,
      verdant!.targetMarkets,
    );
    const ruleIds = signals.map((s) => s.ruleId);

    expect(ruleIds).toContain("DET-GREENWASHING");
    expect(ruleIds).toContain("DET-FAKE-URGENCY-TIMER");
    expect(ruleIds).toContain("DET-UNDISCLOSED-INFLUENCER");
  });

  it("detects hidden auto-renewal, asymmetric cancellation, and unverifiable #1 claims", () => {
    const metricflow = FOUNDER_PRESETS.find((p) => p.id === "metricflow");
    expect(metricflow).toBeDefined();

    const signals = runDeterministicScanner(
      metricflow!.copy,
      metricflow!.targetMarkets,
    );
    const ruleIds = signals.map((s) => s.ruleId);

    expect(ruleIds).toContain("DET-HIDDEN-AUTORENEWAL");
    expect(ruleIds).toContain("DET-ASYMMETRIC-CANCEL");
    expect(ruleIds).toContain("DET-UNVERIFIABLE-RANKING");
  });

  it("detects pre-checked DOM checkboxes and missing privacy links from HTML", () => {
    const html = `
      <html>
        <body>
          <form>
            <input type="email" name="email" />
            <label><input type="checkbox" checked /> Send me weekly marketing promos</label>
          </form>
        </body>
      </html>
    `;
    const domSignals = extractDomSignalsFromHtml(html);
    expect(domSignals.precheckedCheckboxes.length).toBe(1);
    expect(domSignals.hasPrivacyPolicyLink).toBe(false);

    const signals = runDeterministicScanner(
      "Join our SaaS beta today.",
      ["EU"],
      domSignals,
    );
    const ruleIds = signals.map((s) => s.ruleId);

    expect(ruleIds).toContain("DET-DOM-PRECHECKED");
    expect(ruleIds).toContain("DET-DOM-MISSING-PRIVACY");
  });

  it("detects India DPDP consent, CCPA basket sneaking, fake urgency, SEBI yield, and undisclosed influencer traps in KinetixFin India preset", () => {
    const indiaPreset = FOUNDER_PRESETS.find((p) => p.id === "kinetixfin-india");
    expect(indiaPreset).toBeDefined();

    const signals = runDeterministicScanner(
      indiaPreset!.copy,
      indiaPreset!.targetMarkets,
    );
    const ruleIds = signals.map((s) => s.ruleId);

    expect(ruleIds).toContain("DET-PRECHECKED-CONSENT");
    expect(ruleIds).toContain("DET-FAKE-URGENCY-TIMER");
    expect(ruleIds).toContain("DET-IN-BASKET-SNEAKING-DRIP");
    expect(ruleIds).toContain("DET-SEC-GUARANTEED-YIELD");
    expect(ruleIds).toContain("DET-UNDISCLOSED-INFLUENCER");
  });
});
