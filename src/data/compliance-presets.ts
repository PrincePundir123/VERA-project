import type { LaunchPreset } from "@/types/compliance";

export const COMPLIANCE_PRESETS: LaunchPreset[] = [
  {
    id: "eu-fintech-launch",
    label: "EU Fintech Launch",
    shortLabel: "EU Fintech",
    description:
      "Multi-region treasury & yield launch with unmapped residency, IBAN PII, and guaranteed APY copy.",
    input: {
      id: "spec-eu-fintech-01",
      assetName: "EuroVault Treasury Yield Landing v2.4",
      releaseStage: "PRE_LAUNCH",
      jurisdictions: ["EU", "UK", "US"],
      dataResidency: "GLOBAL_UNSPECIFIED",
      containsPii: true,
      trainsAiModels: false,
      collectsHealthData: false,
      financialReturnClaims: true,
      hasDpaAndBaa: false,
      hasPrivacyNotice: false,
      payloadText: `EuroVault Treasury — Earn a Guaranteed 18% Risk-Free APY on Corporate Cash

Join 50,000+ startups — Rated #1 European Treasury App!
Start Free Trial — €0 due now* (*automatically converts to €3,588 annual fee unless you email billing@eurovault.example to cancel).

Test Account Verification Sample:
Account Holder: Camille Laurent | Email: camille.laurent@acme-eu.io | IBAN: FR7630006000011234567890189

[x] Yes, subscribe me to EuroVault yield alerts and partner promotions (pre-checked by default).`,
    },
  },
  {
    id: "us-healthtech-campaign",
    label: "US Healthtech Campaign",
    shortLabel: "US Healthtech",
    description:
      "Direct-to-patient campaign mixing HIPAA PHI identifiers, cure claims, and undisclosed creator testimonials.",
    input: {
      id: "spec-us-healthtech-02",
      assetName: "VeloCare Metabolic Intake & Meta Ad Funnel",
      releaseStage: "STAGING",
      jurisdictions: ["US"],
      dataResidency: "US_EAST",
      containsPii: true,
      trainsAiModels: false,
      collectsHealthData: true,
      financialReturnClaims: false,
      hasDpaAndBaa: false,
      hasPrivacyNotice: false,
      payloadText: `VeloCare Clinical AI — Guaranteed Cure & 100% Remission in 21 Days

Patient Intake Preview:
Patient Name: Marcus Vance | MRN: MRN-884120 | SSN: 123-45-6789 | Diagnosis: Type-2 Diabetes | Rx: Metformin 500mg
"VeloCare reversed my labs in 2 weeks!" — @WellnessWithMaya (paid ambassador, #Ad disclosure omitted)

HURRY! Only 2 clinical onboarding spots left — offer expires in 04:59!`,
    },
  },
  {
    id: "global-ai-saas-release",
    label: "Global AI SaaS Release",
    shortLabel: "Global AI SaaS",
    description:
      "EU/UK/US SaaS release with silent AI foundation model training on workspace data and asymmetric cancel flow.",
    input: {
      id: "spec-global-ai-saas-03",
      assetName: "StrataOps Copilot Workspace & Pricing Page",
      releaseStage: "PRODUCTION_CHANGE",
      jurisdictions: ["EU", "UK", "US"],
      dataResidency: "US_EAST",
      containsPii: true,
      trainsAiModels: true,
      collectsHealthData: false,
      financialReturnClaims: false,
      hasDpaAndBaa: false,
      hasPrivacyNotice: true,
      payloadText: `StrataOps Copilot — Guaranteed 10x ROI in 14 Days with Zero Human Effort

100% Eco-Friendly & Climate Neutral Cloud AI — Zero Environmental Impact.
[x] Pre-checked: Receive weekly StrataOps growth offers and partner benchmarks.

Billing & Data Clause:
Start 1-click trial today. To cancel, email support@strataops.example and complete a mandatory 15-minute retention call.
By creating a workspace, StrataOps may passively retain and train our foundation models on your uploaded prompts, CRM exports, and call transcripts.`,
    },
  },
];
