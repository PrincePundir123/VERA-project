import type {
  ComplianceCheckInput,
  DeterministicEvaluationResult,
  GateStatus,
  Jurisdiction,
  JurisdictionSummaryItem,
  RuleViolation,
} from "@/types/compliance";

interface RuleCheckContext {
  input: ComplianceCheckInput;
  text: string;
}

interface DeterministicRuleSpec {
  ruleId: string;
  jurisdiction: Jurisdiction;
  framework: string;
  title: string;
  severity: RuleViolation["severity"];
  weight: number;
  evaluate: (ctx: RuleCheckContext) => string | null;
  reason: string;
  remediation: string;
}

function extractExcerpt(text: string, regex: RegExp): string | null {
  const match = regex.exec(text);
  if (!match) return null;
  const lines = text.split(/\r?\n/);
  let offset = 0;
  for (const line of lines) {
    const end = offset + line.length;
    if (match.index >= offset && match.index <= end + 1) {
      const cleaned = line.trim();
      if (cleaned.length > 0) {
        return cleaned.length > 180 ? `${cleaned.slice(0, 177)}...` : cleaned;
      }
    }
    offset = end + 1;
  }
  return match[0];
}

const EU_UK_US_RULES: DeterministicRuleSpec[] = [
  {
    ruleId: "EU-GDPR-01",
    jurisdiction: "EU",
    framework: "EU GDPR Ch. V (Arts. 44–49)",
    title: "Cross-Border EEA Data Residency & Transfer Gap",
    severity: "CRITICAL",
    weight: 28,
    evaluate: ({ input }) => {
      const nonEeaResidency =
        input.dataResidency === "US_EAST" ||
        input.dataResidency === "GLOBAL_UNSPECIFIED";
      if (input.containsPii && nonEeaResidency && !input.hasDpaAndBaa) {
        return `Residency=${input.dataResidency}, containsPii=true, hasDpaAndBaa=false`;
      }
      return null;
    },
    reason:
      "Processing EU personal data outside EEA/adequate regions without an active DPA and Standard Contractual Clauses violates GDPR Chapter V.",
    remediation:
      "Pin EU tenant storage to EU_FRANKFURT or enable signed SCCs/DPA prior to collection.",
  },
  {
    ruleId: "EU-GDPR-02",
    jurisdiction: "EU",
    framework: "EU GDPR Art. 7 & ePrivacy Art. 13",
    title: "Invalid Pre-Checked Marketing Opt-In",
    severity: "CRITICAL",
    weight: 24,
    evaluate: ({ text }) =>
      extractExcerpt(
        text,
        /(\[x\]|\bpre-?checked\b|\bchecked by default\b|yes,\s*subscribe me)/i,
      ),
    reason:
      "Pre-ticked consent checkboxes fail the freely given, specific, and unambiguous consent test under GDPR Art. 7 and Recital 32.",
    remediation:
      "Default all marketing and newsletter checkboxes to unchecked and record timestamped opt-in proof.",
  },
  {
    ruleId: "EU-GDPR-03",
    jurisdiction: "EU",
    framework: "EU GDPR Arts. 5, 6, 13 & 17",
    title: "Unconsented Foundation Model Training on Workspace PII",
    severity: "CRITICAL",
    weight: 26,
    evaluate: ({ input, text }) => {
      const clause = extractExcerpt(
        text,
        /(train\s+(our\s+)?(foundation\s+|ai\s+)?models?\s+on|passively retain and train)/i,
      );
      if (clause) return clause;
      if (input.trainsAiModels && input.containsPii && !input.hasDpaAndBaa) {
        return "trainsAiModels=true with containsPii=true and no explicit training DPA";
      }
      return null;
    },
    reason:
      "Repurposing customer prompts, exports, or transcripts to train AI models without an explicit Art. 6 legal basis breaches purpose limitation and erasure rights.",
    remediation:
      "Default workspace AI training to OFF and provide an explicit admin opt-in plus deletion cascade.",
  },
  {
    ruleId: "EU-GDPR-04",
    jurisdiction: "EU",
    framework: "EU GDPR Arts. 12 & 13",
    title: "Missing Point-of-Collection Privacy Notice",
    severity: "HIGH",
    weight: 16,
    evaluate: ({ input }) =>
      input.containsPii && !input.hasPrivacyNotice
        ? "containsPii=true with hasPrivacyNotice=false"
        : null,
    reason:
      "Collecting personal data at launch without a visible Privacy Notice breaches GDPR Art. 12–13 transparency obligations.",
    remediation:
      "Publish and link an accessible Art. 13 Privacy Notice directly adjacent to every signup or lead form.",
  },
  {
    ruleId: "EU-GDPR-05",
    jurisdiction: "EU",
    framework: "EU GDPR Art. 5(1)(f) & Art. 32",
    title: "Raw Personal Data / IBAN Exposed in Launch Payload",
    severity: "HIGH",
    weight: 18,
    evaluate: ({ text }) =>
      extractExcerpt(
        text,
        /(\b[A-Z]{2}\d{2}[A-Z0-9]{11,26}\b|\b[a-z0-9._%+-]+@(?!.*example\b)[a-z0-9.-]+\.[a-z]{2,}\b)/i,
      ),
    reason:
      "Live IBAN banking numbers or unmasked personal email addresses inside release artifacts indicate PII leakage risk.",
    remediation:
      "Replace real or realistic personal identifiers with synthetic RFC-reserved tokens before shipping.",
  },
  {
    ruleId: "UK-DPA-01",
    jurisdiction: "UK",
    framework: "UK GDPR & Data Protection Act 2018",
    title: "UK International Data Transfer Without IDTA Safeguard",
    severity: "CRITICAL",
    weight: 24,
    evaluate: ({ input }) => {
      const nonUkAdequate =
        input.dataResidency === "US_EAST" ||
        input.dataResidency === "GLOBAL_UNSPECIFIED";
      if (input.containsPii && nonUkAdequate && !input.hasDpaAndBaa) {
        return `Residency=${input.dataResidency}, UK personal data unprotected`;
      }
      return null;
    },
    reason:
      "Transferring UK residents' personal data outside the UK/EEA without a UK International Data Transfer Agreement (IDTA) or Addendum breaches DPA 2018.",
    remediation:
      "Host UK workloads in UK_LONDON/EU_FRANKFURT or execute the UK IDTA Addendum with sub-processors.",
  },
  {
    ruleId: "UK-DPA-02",
    jurisdiction: "UK",
    framework: "UK PECR Reg. 22 & UK GDPR Art. 7",
    title: "Unconsented Electronic Direct Marketing Opt-In",
    severity: "HIGH",
    weight: 16,
    evaluate: ({ text }) =>
      extractExcerpt(
        text,
        /(\[x\]|\bpre-?checked\b|\bchecked by default\b|partner promotions)/i,
      ),
    reason:
      "UK PECR prohibits pre-ticked electronic marketing consents or bundled third-party promotional opt-ins.",
    remediation:
      "Use standalone, unticked opt-in controls separating core product alerts from partner offers.",
  },
  {
    ruleId: "UK-DMCC-01",
    jurisdiction: "UK",
    framework: "UK DMCC Act 2024 & CMA Choice Architecture",
    title: "Subscription Trap, Fake Urgency, or Asymmetric Cancel",
    severity: "CRITICAL",
    weight: 26,
    evaluate: ({ text }) =>
      extractExcerpt(
        text,
        /(€0\s+due\s+now\*|£0\s+due\s+now\*|\$0\s+due\s+now\*|automatically\s+converts|email.*to\s+cancel|15-?minute\s+retention\s+call|expires\s+in\s+\d{1,2}:\d{2})/i,
      ),
    reason:
      "Hidden trial-to-annual auto-renewals, evergreen countdown timers, and email/phone-only cancellation friction violate UK DMCC subscription rules.",
    remediation:
      "Display renewal price/date upfront beside the CTA, remove fake timers, and provide 1-click online cancellation.",
  },
  {
    ruleId: "UK-ASA-01",
    jurisdiction: "UK",
    framework: "UK ASA CAP Code Sections 3 & 11",
    title: "Unsubstantiated '#1' / Absolute Greenwashing Claim",
    severity: "HIGH",
    weight: 18,
    evaluate: ({ text }) =>
      extractExcerpt(
        text,
        /(rated\s*#1|100%\s*eco-?friendly|climate\s*neutral|zero\s*environmental\s*impact|guaranteed\s+\d+x\s+roi)/i,
      ),
    reason:
      "UK CAP Sections 3 and 11 require documentary substantiation prior to publication for comparative '#1', ROI, and lifecycle environmental claims.",
    remediation:
      "Replace sweeping absolutes with scoped, verifiable metrics and keep supporting audit proof on file.",
  },
  {
    ruleId: "US-FTC-01",
    jurisdiction: "US",
    framework: "US FTC Act Section 5 (15 U.S.C. § 45)",
    title: "Deceptive Absolute Efficacy / Scarcity Guarantee",
    severity: "CRITICAL",
    weight: 25,
    evaluate: ({ text }) =>
      extractExcerpt(
        text,
        /(guaranteed\s+cure|100%\s+remission|guaranteed\s+\d+x\s+roi|zero\s+human\s+effort|only\s+\d+\s+.*spots?\s+left)/i,
      ),
    reason:
      "Unsubstantiated cure claims, guaranteed ROI headlines, and artificial scarcity triggers constitute deceptive acts under FTC Section 5.",
    remediation:
      "Remove absolute outcome guarantees, cite typical real-world benchmarks, and verify live inventory limits.",
  },
  {
    ruleId: "US-FTC-02",
    jurisdiction: "US",
    framework: "US FTC 16 CFR Part 255 & ROSCA",
    title: "Undisclosed Endorsement or Negative-Option Trap",
    severity: "HIGH",
    weight: 18,
    evaluate: ({ text }) =>
      extractExcerpt(
        text,
        /(paid\s+ambassador|disclosure\s+omitted|@[a-z0-9_]{3,}|automatically\s+converts|retention\s+call)/i,
      ),
    reason:
      "Material creator connections must display clear upfront '#Ad' disclosures, and negative-option subscriptions require express consent plus simple cancellation.",
    remediation:
      "Add unmistakable '#Ad / Paid Partnership' tags above the fold and expose self-serve cancellation.",
  },
  {
    ruleId: "US-HIPAA-01",
    jurisdiction: "US",
    framework: "US HIPAA Privacy Rule (45 CFR § 164.514)",
    title: "Protected Health Information (PHI) Exposed in Payload",
    severity: "CRITICAL",
    weight: 34,
    evaluate: ({ text }) =>
      extractExcerpt(
        text,
        /(\bMRN-\d+\b|\b\d{3}-\d{2}-\d{4}\b|patient\s+name\s*:|diagnosis\s*:|metformin)/i,
      ),
    reason:
      "Exposing Safe Harbor PHI identifiers (MRN, SSN, patient names, diagnoses, or prescriptions) inside launch copy violates HIPAA de-identification rules.",
    remediation:
      "Strip all 18 HIPAA identifiers from marketing/staging environments immediately.",
  },
  {
    ruleId: "US-HIPAA-02",
    jurisdiction: "US",
    framework: "US HIPAA §§ 164.502 & 164.508",
    title: "Health Data Collection Without Active BAA",
    severity: "CRITICAL",
    weight: 28,
    evaluate: ({ input }) =>
      input.collectsHealthData && !input.hasDpaAndBaa
        ? "collectsHealthData=true with hasDpaAndBaa=false"
        : null,
    reason:
      "Collecting or routing protected health data through launch funnels without executed Business Associate Agreements violates HIPAA.",
    remediation:
      "Execute HIPAA BAAs with all infrastructure/analytics vendors and obtain signed HIPAA authorizations.",
  },
  {
    ruleId: "US-SEC-01",
    jurisdiction: "US",
    framework: "US SEC Rule 206(4)-1 & Exchange Act 10b-5",
    title: "Promissory 'Guaranteed Risk-Free Yield / APY' Claim",
    severity: "CRITICAL",
    weight: 32,
    evaluate: ({ input, text }) => {
      const excerpt = extractExcerpt(
        text,
        /(guaranteed\s+\d+%?\s*.*apy|risk-?free\s+apy|guaranteed\s+.*yield|guaranteed\s+returns?)/i,
      );
      if (excerpt) return excerpt;
      if (input.financialReturnClaims) {
        return "financialReturnClaims=true flagged for SEC anti-fraud review";
      }
      return null;
    },
    reason:
      "Promising guaranteed or risk-free financial yields violates SEC anti-fraud rules and Marketing Rule prohibitions on untrue or misleading statements.",
    remediation:
      "Replace 'Guaranteed / Risk-Free APY' with historical variable yield ranges and clear principal-loss disclaimers.",
  },
  {
    ruleId: "US-SEC-02",
    jurisdiction: "US",
    framework: "US SEC Marketing Rule Substantiation",
    title: "Financial Performance Claim Missing Risk Disclosure",
    severity: "HIGH",
    weight: 16,
    evaluate: ({ input, text }) => {
      const mentionsYield = /\b(apy|yield|treasury|returns?)\b/i.test(text);
      const hasRiskNotice =
        /\b(not\s+fdic\s+insured|capital\s+at\s+risk|past\s+performance\s+does\s+not)\b/i.test(
          text,
        );
      if ((input.financialReturnClaims || mentionsYield) && !hasRiskNotice) {
        return (
          extractExcerpt(text, /\b(apy|yield|treasury)\b/i) ??
          "Financial marketing payload missing capital-at-risk disclosure"
        );
      }
      return null;
    },
    reason:
      "Presenting yield or investment return figures without balanced risk and FDIC/SIPC non-coverage disclosures is misleading under SEC standards.",
    remediation:
      "Add prominent risk-of-loss and non-guaranteed yield disclosures beside headline return figures.",
  },
];

export function evaluateComplianceRules(
  input: ComplianceCheckInput,
): DeterministicEvaluationResult {
  const activeJurisdictions: Jurisdiction[] =
    input.jurisdictions.length > 0 ? input.jurisdictions : ["EU"];

  const applicableRules = EU_UK_US_RULES.filter((rule) =>
    activeJurisdictions.includes(rule.jurisdiction),
  );

  const violations: RuleViolation[] = [];
  let rawWeight = 0;

  for (const rule of applicableRules) {
    const matchedExcerpt = rule.evaluate({ input, text: input.payloadText });
    if (matchedExcerpt) {
      rawWeight += rule.weight;
      violations.push({
        ruleId: rule.ruleId,
        jurisdiction: rule.jurisdiction,
        framework: rule.framework,
        title: rule.title,
        severity: rule.severity,
        matchedExcerpt,
        reason: rule.reason,
        remediation: rule.remediation,
        weight: rule.weight,
      });
    }
  }

  const riskScore = Math.min(100, rawWeight);
  const requiresHumanReview = violations.length > 0;
  const gateStatus: GateStatus = requiresHumanReview
    ? "PENDING_HUMAN_REVIEW"
    : "CLEARED";

  const jurisdictionSummary: JurisdictionSummaryItem[] =
    activeJurisdictions.map((jur) => {
      const jurViolations = violations.filter((v) => v.jurisdiction === jur);
      const criticalCount = jurViolations.filter(
        (v) => v.severity === "CRITICAL",
      ).length;
      const status: GateStatus =
        jurViolations.length === 0 ? "CLEARED" : "PENDING_HUMAN_REVIEW";
      return {
        jurisdiction: jur,
        violationCount: jurViolations.length,
        criticalCount,
        status,
      };
    });

  return {
    evaluatedAt: new Date().toISOString(),
    jurisdictionsEvaluated: activeJurisdictions,
    riskScore,
    gateStatus,
    requiresHumanReview,
    passedRuleCount: applicableRules.length - violations.length,
    totalRuleCount: applicableRules.length,
    violations,
    jurisdictionSummary,
  };
}
