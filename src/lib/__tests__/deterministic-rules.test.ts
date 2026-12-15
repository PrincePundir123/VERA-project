import { describe, expect, it } from "vitest";
import { COMPLIANCE_PRESETS } from "@/data/compliance-presets";
import { evaluateComplianceRules } from "@/lib/deterministic-rules";
import type { ComplianceCheckInput } from "@/types/compliance";

describe("evaluateComplianceRules", () => {
  it("flags EU GDPR residency/PII/IBAN, UK DMCC, and US SEC violations on EU Fintech Launch", () => {
    const preset = COMPLIANCE_PRESETS.find((p) => p.id === "eu-fintech-launch");
    expect(preset).toBeDefined();

    const result = evaluateComplianceRules(preset!.input);
    const ruleIds = result.violations.map((v) => v.ruleId);

    expect(result.gateStatus).toBe("PENDING_HUMAN_REVIEW");
    expect(result.requiresHumanReview).toBe(true);
    expect(ruleIds).toContain("EU-GDPR-01");
    expect(ruleIds).toContain("EU-GDPR-02");
    expect(ruleIds).toContain("EU-GDPR-05");
    expect(ruleIds).toContain("UK-DMCC-01");
    expect(ruleIds).toContain("US-SEC-01");
  });

  it("flags US HIPAA PHI exposure, missing BAA, and FTC cure/endorsement violations on US Healthtech Campaign", () => {
    const preset = COMPLIANCE_PRESETS.find(
      (p) => p.id === "us-healthtech-campaign",
    );
    expect(preset).toBeDefined();

    const result = evaluateComplianceRules(preset!.input);
    const ruleIds = result.violations.map((v) => v.ruleId);

    expect(result.gateStatus).toBe("PENDING_HUMAN_REVIEW");
    expect(ruleIds).toContain("US-HIPAA-01");
    expect(ruleIds).toContain("US-HIPAA-02");
    expect(ruleIds).toContain("US-FTC-01");
    expect(ruleIds).toContain("US-FTC-02");
  });

  it("flags silent AI training, greenwashing, and asymmetric cancel on Global AI SaaS Release", () => {
    const preset = COMPLIANCE_PRESETS.find(
      (p) => p.id === "global-ai-saas-release",
    );
    expect(preset).toBeDefined();

    const result = evaluateComplianceRules(preset!.input);
    const ruleIds = result.violations.map((v) => v.ruleId);

    expect(ruleIds).toContain("EU-GDPR-03");
    expect(ruleIds).toContain("UK-DPA-01");
    expect(ruleIds).toContain("UK-ASA-01");
    expect(ruleIds).toContain("UK-DMCC-01");
  });

  it("returns CLEARED with zero risk score for compliant EU/UK/US launch spec", () => {
    const cleanInput: ComplianceCheckInput = {
      id: "spec-clean-01",
      assetName: "Clean Launch Spec",
      releaseStage: "PRE_LAUNCH",
      jurisdictions: ["EU", "UK", "US"],
      dataResidency: "EU_FRANKFURT",
      payloadText:
        "Hosted in Frankfurt (eu-central-1) with signed SCCs, unchecked newsletter opt-in, and 2-click self-serve cancellation.",
      containsPii: true,
      trainsAiModels: false,
      collectsHealthData: false,
      financialReturnClaims: false,
      hasDpaAndBaa: true,
      hasPrivacyNotice: true,
    };

    const result = evaluateComplianceRules(cleanInput);
    expect(result.violations).toHaveLength(0);
    expect(result.riskScore).toBe(0);
    expect(result.gateStatus).toBe("CLEARED");
    expect(result.requiresHumanReview).toBe(false);
  });
});
