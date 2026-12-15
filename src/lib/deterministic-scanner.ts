import type {
  DeterministicSignal,
  DomSignals,
  MarketId,
} from "@/types/launchgate";

interface RuleDefinition {
  ruleId: string;
  label: string;
  category: DeterministicSignal["category"];
  severity: DeterministicSignal["severity"];
  pattern: RegExp;
  reason: string;
  suggestedArticleIds: string[];
  jurisdictions: MarketId[];
}

const DETERMINISTIC_RULES: RuleDefinition[] = [
  {
    ruleId: "DET-PRECHECKED-CONSENT",
    label: "Pre-Checked Marketing / Consent Checkbox",
    category: "CONSENT_DARK_PATTERN",
    severity: "CRITICAL",
    pattern:
      /(\[x\]|\bpre-?checked\b|\bticked by default\b|checked by default|yes,\s*subscribe me)/i,
    reason:
      "Pre-checked boxes or default-on marketing opt-ins fail freely given, unambiguous consent standards.",
    suggestedArticleIds: ["GDPR-Art7", "EPRIVACY-Art13-1", "GDPR-Art25", "IN-DPDP-Sec6"],
    jurisdictions: ["EU", "FR_EU_MARKETING", "UK", "US", "IN"],
  },
  {
    ruleId: "DET-SILENT-AI-TRAINING",
    label: "Silent AI Model Training on Customer Data",
    category: "AI_DATA_PRACTICE",
    severity: "CRITICAL",
    pattern:
      /(train\s+(our\s+)?(proprietary\s+)?(foundation\s+|ai\s+)?models?\s+on\s+(your\s+)?(uploaded\s+)?(workspace|customer|user)|passively retain and train|improve\s+our\s+ai\s+models\s+using\s+your)/i,
    reason:
      "Quietly repurposing customer workspace data, prompts, or transcripts to train foundation models triggers GDPR purpose limitation, legal basis, and FTC deception risks.",
    suggestedArticleIds: [
      "GDPR-Art5",
      "GDPR-Art6",
      "GDPR-Art13",
      "GDPR-Art17",
      "FTC-AIClaims",
      "IN-DPDP-Sec5",
      "IN-DPDP-Sec6",
    ],
    jurisdictions: ["EU", "FR_EU_MARKETING", "US", "IN"],
  },
  {
    ruleId: "DET-GUARANTEED-ROI",
    label: "Unsubstantiated Absolute ROI / Performance Guarantee",
    category: "UNSUBSTANTIATED_CLAIM",
    severity: "HIGH",
    pattern:
      /(guaranteed\s+\d+x\s+roi|guarantee(d|s)?\s+(roi|revenue|results)|100%\s+guaranteed|zero\s+human\s+effort)/i,
    reason:
      "Absolute ROI or 'zero effort' performance guarantees without empirical substantiation and typical-results disclosures violate consumer protection and AI claim enforcement rules.",
    suggestedArticleIds: ["UCPD-Art6", "FTC-AIClaims", "FTC-Sec5", "UK-ASA-CAP3", "IN-CPA-2019-Sec2-28"],
    jurisdictions: ["EU", "FR_EU_MARKETING", "UK", "US", "IN"],
  },
  {
    ruleId: "DET-FAKE-URGENCY-TIMER",
    label: "Artificial Scarcity / Countdown Timer Dark Pattern",
    category: "FAKE_URGENCY",
    severity: "CRITICAL",
    pattern:
      /(only\s+\d+\s+(bottles?|items?|spots?|seats?)\s+left|offer\s+ends\s+in\s+\d{1,2}:\d{2}|expires\s+in\s+\d{1,2}:\d{2}|before\s+cart\s+expires)/i,
    reason:
      "Countdown timers and low-stock urgency alerts are per se unlawful across the EU and UK if not backed by live inventory or real, non-resetting deadlines.",
    suggestedArticleIds: ["UCPD-Annex1-7", "DSA-Art25", "UK-CMA-OCA", "FTC-Sec5", "IN-CCPA-DarkPatterns-2023"],
    jurisdictions: ["EU", "FR_EU_MARKETING", "UK", "US", "IN"],
  },
  {
    ruleId: "DET-GREENWASHING",
    label: "Unqualified Generic Environmental / Climate-Neutral Claim",
    category: "GREENWASHING",
    severity: "CRITICAL",
    pattern:
      /(100%\s*eco-?friendly|climate\s*neutral|carbon\s*neutral|zero\s*environmental\s*impact|100%\s*sustainable|green\s*certified)/i,
    reason:
      "Sweeping generic environmental claims ('100% Eco-Friendly', 'Climate Neutral', 'Zero Impact') are prohibited under EU EmpCo Directive 2024/825, UK CAP Section 11, and FTC Green Guides without full lifecycle proof.",
    suggestedArticleIds: [
      "EU-EMP-GreenClaims",
      "UCPD-Art6",
      "UK-ASA-CAP11",
      "FTC-GreenGuides",
      "IN-CCPA-Greenwashing-2024",
    ],
    jurisdictions: ["EU", "FR_EU_MARKETING", "UK", "US", "IN"],
  },
  {
    ruleId: "DET-UNDISCLOSED-INFLUENCER",
    label: "Undisclosed Paid / Gifted Influencer Endorsement",
    category: "UNDISCLOSED_ENDORSEMENT",
    severity: "CRITICAL",
    pattern:
      /(paid\s+ambassador|gifted\s+pr|label\s+omitted|sponsored\s+creator|(?:^|\s)@[a-z0-9_]{3,})/i,
    reason:
      "Commercial influencer quotes or gifted creator testimonials lacking a prominent '#Ad' / 'Publicité' / 'Paid Partnership' label violate French Loi 2023-451, DSA Art. 26, and FTC 16 CFR Part 255.",
    suggestedArticleIds: [
      "FR-LoiInfluenceurs-2023",
      "DSA-Art26",
      "UCPD-Art7",
      "FTC-16CFR255",
      "IN-CCPA-Influencer-2023",
    ],
    jurisdictions: ["EU", "FR_EU_MARKETING", "US", "IN"],
  },
  {
    ruleId: "DET-HIDDEN-AUTORENEWAL",
    label: "Hidden Auto-Renewal / Trial Billing Trap",
    category: "SUBSCRIPTION_TRAP",
    severity: "CRITICAL",
    pattern:
      /(€0\s+due\s+now\*|\$0\s+due\s+now\*|₹0\s+due\s+now\*|upi\s+autopay\s+auto-?debit|e-?mandate\s+auto-?renews|automatically\s+converts\s+into\s+an\s+annual|unless\s+cancelled\s+at\s+least\s+\d+\s+hours)/i,
    reason:
      "Promoting '€0 due now*' while burying upfront annual conversion and restrictive cancellation windows in fine print violates UCPD Art. 7, UK DMCC Act 2024, India CCPA Dark Patterns, and FTC ROSCA.",
    suggestedArticleIds: [
      "UCPD-Art7",
      "UK-DMCC-2024",
      "FTC-NegOption",
      "UK-CMA-OCA",
      "IN-CCPA-DarkPatterns-2023",
    ],
    jurisdictions: ["EU", "FR_EU_MARKETING", "UK", "US", "IN"],
  },
  {
    ruleId: "DET-ASYMMETRIC-CANCEL",
    label: "Asymmetric Cancellation Friction ('Roach Motel')",
    category: "SUBSCRIPTION_TRAP",
    severity: "CRITICAL",
    pattern:
      /(to\s+cancel.*(email|call|phone|retention\s+specialist|offboarding\s+call)|15-?minute\s+offboarding|mandatory.*call.*cancel)/i,
    reason:
      "Offering 1-click online signup while forcing users to email billing or join a 15-minute retention call to cancel violates DSA Art. 25, UK DMCC Act 2024, and FTC Click-to-Cancel principles.",
    suggestedArticleIds: [
      "DSA-Art25",
      "UK-DMCC-2024",
      "UK-CMA-OCA",
      "FTC-NegOption",
      "IN-CCPA-DarkPatterns-2023",
    ],
    jurisdictions: ["EU", "FR_EU_MARKETING", "UK", "US", "IN"],
  },
  {
    ruleId: "DET-UNVERIFIABLE-RANKING",
    label: "Unsubstantiated '#1' Superlative & Social Proof Badge",
    category: "UNSUBSTANTIATED_CLAIM",
    severity: "HIGH",
    pattern:
      /(rated\s*#1\b[^.\n]{0,45}\bby\s+[\d,]+\+?\s+teams|#1\s+(?:analytics|ai|saas|platform)\b[^.\n]{0,40}\b(?:worldwide|globally)|best-in-class\s+guaranteed)/i,
    reason:
      "Claiming '#1 by 50,000+ teams' without a verifiable third-party benchmark, survey date, and review verification disclosure risks UCPD Art. 6 / Omnibus and UK CAP Section 3 action.",
    suggestedArticleIds: ["UCPD-Art6", "UCPD-Annex1-23b", "UK-ASA-CAP3", "FTC-Sec5", "IN-CPA-2019-Sec2-28"],
    jurisdictions: ["EU", "FR_EU_MARKETING", "UK", "US", "IN"],
  },
  {
    ruleId: "DET-AI-HUMAN-PERSONA",
    label: "Undisclosed AI Persona / Synthetic Endorsement",
    category: "AI_DATA_PRACTICE",
    severity: "HIGH",
    pattern:
      /(ai\s+avatar\s+testimonial|synthetic\s+spokesperson|human\s+advisor\s+chatbot|undisclosed\s+ai\s+bot)/i,
    reason:
      "EU AI Act Article 50 requires clear disclosure when users interact with an AI system or view synthetic deepfake marketing content.",
    suggestedArticleIds: ["AIACT-Art50-1", "AIACT-Art50-4", "FTC-AIClaims"],
    jurisdictions: ["EU", "FR_EU_MARKETING", "US"],
  },
  {
    ruleId: "DET-HIPAA-PHI",
    label: "Health / PHI Identifiers or Cure Guarantee in Copy",
    category: "AI_DATA_PRACTICE",
    severity: "CRITICAL",
    pattern:
      /(\bMRN-\d+\b|\b\d{3}-\d{2}-\d{4}\b|patient\s+name\s*:|guaranteed\s+cure|100%\s+remission)/i,
    reason:
      "Exposing patient identifiers (MRN, SSN, diagnosis) or promising guaranteed medical cures triggers HIPAA Safe Harbor and FTC Section 5 health-claim enforcement.",
    suggestedArticleIds: ["FTC-Sec5", "GDPR-Art6", "GDPR-Art13", "IN-DPDP-Sec5"],
    jurisdictions: ["US", "EU", "UK", "IN"],
  },
  {
    ruleId: "DET-SEC-GUARANTEED-YIELD",
    label: "Promissory 'Guaranteed / Risk-Free Yield' Financial Claim",
    category: "UNSUBSTANTIATED_CLAIM",
    severity: "CRITICAL",
    pattern:
      /(guaranteed\s+\d+%?\s*.*apy|risk-?free\s+apy|guaranteed\s+.*yield|guaranteed\s+returns?)/i,
    reason:
      "Promising guaranteed or risk-free financial returns without principal-risk disclosures violates SEC anti-fraud standards, FTC Section 5, SEBI/RBI fin-promotion rules, and EU UCPD.",
    suggestedArticleIds: ["FTC-Sec5", "UCPD-Art6", "UK-ASA-CAP3", "IN-SEBI-RBI-FinPromotions"],
    jurisdictions: ["US", "EU", "UK", "IN"],
  },
  {
    ruleId: "DET-IN-BASKET-SNEAKING-DRIP",
    label: "Basket Sneaking / Drip Pricing / Confirm Shaming Dark Pattern",
    category: "SUBSCRIPTION_TRAP",
    severity: "CRITICAL",
    pattern:
      /(auto-?added\s+to\s+cart|pre-?selected\s+add-?on|fee\s+auto-?added|convenience\s+fee\s+added\s+at\s+final\s+step|no\s+thanks,\s*i\s+(hate|prefer\s+paying\s+more))/i,
    reason:
      "Auto-adding undisclosed fees/items to cart (Basket Sneaking), revealing mandatory fees at final checkout (Drip Pricing), or guilt-tripping opt-out copy (Confirm Shaming) are prohibited under India CCPA Dark Patterns Guidelines 2023, EU UCPD Art. 7, and UK CMA.",
    suggestedArticleIds: ["IN-CCPA-DarkPatterns-2023", "UCPD-Art7", "UK-CMA-OCA"],
    jurisdictions: ["IN", "EU", "UK", "US"],
  },
];

function extractContainingSentence(text: string, matchIndex: number): string {
  const lines = text.split(/\r?\n/);
  let cursor = 0;
  for (const line of lines) {
    const lineEnd = cursor + line.length;
    if (matchIndex >= cursor && matchIndex <= lineEnd + 1) {
      const trimmed = line.trim();
      if (trimmed.length > 0) {
        return trimmed.length > 280 ? `${trimmed.slice(0, 277)}...` : trimmed;
      }
    }
    cursor = lineEnd + 1;
  }
  return text.slice(Math.max(0, matchIndex - 60), matchIndex + 160).trim();
}

export function runDeterministicScanner(
  text: string,
  targetMarkets: MarketId[],
  domSignals?: DomSignals,
): DeterministicSignal[] {
  const signals: DeterministicSignal[] = [];
  const seenRuleIds = new Set<string>();

  for (const rule of DETERMINISTIC_RULES) {
    const match = rule.pattern.exec(text);
    if (!match) continue;

    // Special check for undisclosed influencer: avoid flagging if explicit #ad or #publicite is present right in the same quote
    if (rule.ruleId === "DET-UNDISCLOSED-INFLUENCER") {
      const sentence = extractContainingSentence(text, match.index);
      const hasExplicitLabel =
        /(#ad\b|#publicit[eé]\b|\bpaid partnership\b|\bcollaboration commerciale\b|\bsponsored\b)/i.test(
          sentence,
        ) && !/label\s+omitted/i.test(sentence);
      if (hasExplicitLabel) {
        continue;
      }
    }

    const matchedText = extractContainingSentence(text, match.index);
    const marketOverlap = rule.jurisdictions.filter((m) =>
      targetMarkets.includes(m),
    );
    const effectiveJurisdictions =
      marketOverlap.length > 0 ? marketOverlap : rule.jurisdictions;

    seenRuleIds.add(rule.ruleId);
    signals.push({
      id: `sig-${signals.length + 1}`,
      ruleId: rule.ruleId,
      label: rule.label,
      category: rule.category,
      severity: rule.severity,
      matchedText,
      reason: rule.reason,
      suggestedArticleIds: rule.suggestedArticleIds,
      jurisdictions: effectiveJurisdictions,
    });
  }

  // Augment with live HTML DOM signals if URL was scraped
  if (domSignals) {
    if (
      domSignals.precheckedCheckboxes.length > 0 &&
      !seenRuleIds.has("DET-PRECHECKED-CONSENT")
    ) {
      signals.push({
        id: `sig-${signals.length + 1}`,
        ruleId: "DET-DOM-PRECHECKED",
        label: "DOM Signal: Pre-Checked <input type='checkbox' checked>",
        category: "CONSENT_DARK_PATTERN",
        severity: "CRITICAL",
        matchedText: domSignals.precheckedCheckboxes[0],
        reason:
          "Live HTML contains a pre-checked checkbox input, invalidating affirmative opt-in consent under GDPR Art. 7 & ePrivacy.",
        suggestedArticleIds: ["GDPR-Art7", "EPRIVACY-Art13-1", "GDPR-Art25", "IN-DPDP-Sec6"],
        jurisdictions: targetMarkets.length ? targetMarkets : ["EU", "IN"],
      });
    }

    const hasAccountCta =
      /\b(sign in|log in|open workspace|create account|get started)\b/i.test(
        text,
      );

    if (
      (domSignals.formFieldTypes.includes("email") || hasAccountCta) &&
      !domSignals.hasPrivacyPolicyLink
    ) {
      signals.push({
        id: `sig-${signals.length + 1}`,
        ruleId: "DET-DOM-MISSING-PRIVACY",
        label: "DOM Signal: Sign-In / Email Flow Missing Privacy Notice Link",
        category: "MISSING_DISCLOSURE",
        severity: "HIGH",
        matchedText: domSignals.formFieldTypes.includes("email")
          ? "Page contains email input field(s) without a detectable Privacy Policy link."
          : "Page presents Sign-In / Workspace entry points without a detectable Privacy Policy link.",
        reason:
          "Collecting personal data or onboarding users without an accessible privacy notice violates GDPR Art. 12 & 13.",
        suggestedArticleIds: ["GDPR-Art13", "GDPR-Art12", "IN-DPDP-Sec5"],
        jurisdictions: targetMarkets.length ? targetMarkets : ["EU", "IN"],
      });
    }

    if (
      domSignals.countdownPatternsDetected.length > 0 &&
      !seenRuleIds.has("DET-FAKE-URGENCY-TIMER")
    ) {
      signals.push({
        id: `sig-${signals.length + 1}`,
        ruleId: "DET-DOM-COUNTDOWN",
        label: "DOM Signal: Urgency / Countdown Markup Detected",
        category: "FAKE_URGENCY",
        severity: "HIGH",
        matchedText: domSignals.countdownPatternsDetected.join(", "),
        reason:
          "DOM markup includes countdown/urgency triggers that must correspond to genuine, non-resetting offer windows.",
        suggestedArticleIds: ["UCPD-Annex1-7", "DSA-Art25", "UK-CMA-OCA", "IN-CCPA-DarkPatterns-2023"],
        jurisdictions: targetMarkets.length ? targetMarkets : ["EU", "UK", "IN"],
      });
    }
  }

  return signals;
}
