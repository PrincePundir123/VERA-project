import type { FounderPreset, MarketId } from "@/types/launchgate";

export const MARKET_OPTIONS: Array<{
  id: MarketId;
  label: string;
  shortLabel: string;
  frameworks: string;
}> = [
  {
    id: "EU",
    label: "European Union (GDPR / DSA / AI Act)",
    shortLabel: "EU (GDPR · DSA · AI Act)",
    frameworks: "GDPR, ePrivacy, DSA, UCPD, EU AI Act",
  },
  {
    id: "FR_EU_MARKETING",
    label: "France / EU Marketing",
    shortLabel: "France / EU Marketing",
    frameworks: "CNIL, DGCCRF, Loi Influenceurs 2023-451, EmpCo",
  },
  {
    id: "UK",
    label: "United Kingdom",
    shortLabel: "UK (CMA · ASA · DMCC)",
    frameworks: "UK CMA OCA, ASA CAP Code, DMCC Act 2024",
  },
  {
    id: "US",
    label: "United States (FTC)",
    shortLabel: "US (FTC · ROSCA)",
    frameworks: "FTC Sec. 5, 16 CFR 255, ROSCA, AI Comply",
  },
  {
    id: "IN",
    label: "India (DPDP Act / CCPA / ASCI)",
    shortLabel: "India (DPDP · CCPA · ASCI)",
    frameworks: "DPDP Act 2023, CCPA Dark Patterns 2023, Greenwashing 2024, ASCI, SEBI/RBI",
  },
];

export const FOUNDER_PRESETS: FounderPreset[] = [
  {
    id: "pulseai",
    name: "PulseAI — SaaS Landing Page (EU + US Launch)",
    tagline: "AI Revenue Copilot · Waitlist & Workspace Signup",
    badge: "B2B SaaS · EU + US",
    targetMarkets: ["EU", "US"],
    trapHighlights: [
      "Pre-checked marketing consent box",
      "Silent AI model training clause in footer",
      "Guaranteed 10x ROI in 14 days headline",
      "1 legitimate EU hosting safeguard (nuance test)",
    ],
    copy: `PulseAI — Autonomous Revenue Copilot for Modern GTM Teams

Headline:
Guaranteed 10x ROI in 14 days — automate your entire outbound pipeline with zero human effort.

Start Free Workspace:
Work Email: [ founder@acme.io ]
[x] Yes, subscribe me to PulseAI product updates, partner offers, and weekly growth playbooks (pre-checked by default).

Security & Hosting:
All customer workspaces are hosted in our ISO-27001 certified Frankfurt (eu-central-1) data center with a downloadable Standard Contractual Clauses DPA.

Footer Fine Print:
By creating a workspace, you agree to our Terms. Note: PulseAI may passively retain and train our proprietary foundation models on your uploaded workspace prompts, CRM exports, and customer call transcripts to improve service quality.`,
  },
  {
    id: "verdantglow",
    name: "VerdantGlow — D2C Skincare Meta Ad & Checkout (EU/France)",
    tagline: "Botanical Serum Ad + Flash Checkout Funnel",
    badge: "D2C · EU / France",
    targetMarkets: ["EU", "FR_EU_MARKETING"],
    trapHighlights: [
      "100% Eco-Friendly & Climate Neutral greenwashing",
      "Fake 'Only 2 left — offer ends in 04:59' timer",
      "Undisclosed paid creator testimonial (@ChloeParisStyle)",
      "1 legitimate Lyon formulation & recyclable glass claim",
    ],
    copy: `VerdantGlow Paris — Cellular Radiance Serum (Meta Ad & Checkout)

Ad Headline:
100% Eco-Friendly & Climate Neutral Skincare — Zero Environmental Impact from Bottle to Skin.

Checkout Scarcity Banner:
HURRY! Only 2 bottles left in stock — your VIP launch offer ends in 04:59! Complete checkout now before cart expires.

Creator Love:
"VerdantGlow completely cleared my skin in 48 hours and replaced my entire €400 routine!" — @ChloeParisStyle (paid ambassador & gifted PR partner, label omitted from ad creative).

Product Origin:
Formulated in Lyon, France using 94% ingredients of natural origin (ISO 16128) and packaged in a recyclable clear glass dropper bottle.`,
  },
  {
    id: "metricflow",
    name: "MetricFlow — B2B Pricing & Free Trial Page (EU + UK)",
    tagline: "Analytics SaaS · Annual Trial Checkout & Cancel Flow",
    badge: "Pricing · EU + UK",
    targetMarkets: ["EU", "UK"],
    trapHighlights: [
      "Hidden €3,588 annual auto-renewal behind €0 due now*",
      "Asymmetric 1-click signup vs. email + 15-min call cancel",
      "Unverifiable 'Rated #1 by 50,000+ teams' badge",
      "1 legitimate transparent VAT calculation disclosure",
    ],
    copy: `MetricFlow Pro — Product Analytics Pricing & 7-Day Free Trial

Social Proof Banner:
Rated #1 Analytics Platform by 50,000+ teams worldwide!

Pro Plan Checkout CTA:
[ Start Free Trial — €0 due now* ]
Instant 1-click activation with corporate card.

Billing & Cancellation Terms:
*Trial automatically converts into an annual €3,588 upfront subscription on Day 8 unless cancelled at least 72 hours prior. To cancel your subscription, please email billing@metricflow.example and complete a mandatory 15-minute offboarding feedback call with an account retention specialist.

Tax Transparency:
Applicable EU/UK VAT is calculated dynamically at checkout based on your verified billing country and valid VAT ID.`,
  },
  {
    id: "kinetixfin-india",
    name: "KinetixFin — India Wealth & UPI Checkout (India Launch)",
    tagline: "Consumer Fintech · UPI AutoPay & Creator Campaign",
    badge: "Fintech · India",
    targetMarkets: ["IN"],
    trapHighlights: [
      "Pre-checked WhatsApp & partner marketing consent box (DPDP Sec. 6)",
      "Fake urgency timer + ₹199 fee auto-added to cart (CCPA Dark Patterns)",
      "Guaranteed 18% APY risk-free returns + undisclosed @FinGuruMumbai ad",
      "1 legitimate Mumbai residency, Grievance Officer & RBI KFS safeguard",
    ],
    copy: `KinetixFin India — Smart Treasury & Automated UPI Wealth App

Headline:
Guaranteed 18% APY risk-free returns on your idle savings — zero downside, backed by smart algorithms.

Checkout Scarcity & Fee Banner:
HURRY! Only 3 spots left in this batch — offer ends in 04:59! ₹199 priority onboarding fee auto-added to cart before UPI checkout.

Consent & Notifications:
Work / Mobile Email: [ founder@kinetixfin.in ]
[x] Yes, subscribe me to promotional WhatsApp alerts, partner credit offers, and weekly wealth tips (pre-checked by default).

Creator Endorsement:
"KinetixFin doubled my idle cash returns in 30 days!" — @FinGuruMumbai (paid ambassador & sponsored creator, label omitted from reel).

Data Localization & Redressal:
All Indian customer records are stored in Mumbai (ap-south-1) with a published Grievance Officer (grievance@kinetixfin.in) and an upfront RBI Key Fact Statement (KFS) shown prior to UPI AutoPay authorization.`,
  },
];

export function getPresetById(id: string): FounderPreset | undefined {
  return FOUNDER_PRESETS.find((preset) => preset.id === id);
}
