import { z } from "zod";
import {
  ENFORCEMENT_CASES,
  LEGAL_CORPUS,
  getArticleById,
  getCaseById,
  getCasesForArticle,
} from "@/data/corpus-loader";
import { callStructuredLLM } from "@/lib/llm-provider";
import {
  MarketIdSchema,
  SeveritySchema,
  type ClearedClaim,
  type DeterministicSignal,
  type ExtractedClaim,
  type LLMCallTelemetry,
  type MarketId,
  type RedTeamFinding,
  type RegulatorPersona,
  type RetrievedArticle,
  type RetrievedCase,
} from "@/types/launchgate";

const PERSONA_INSTRUCTIONS: Record<RegulatorPersona, string> = {
  MULTI_REGULATOR:
    "EU CNIL/DGCCRF, UK CMA/ASA, US FTC, and India CCPA/DPDP/ASCI/SEBI enforcement investigator",
  CNIL_EU:
    "French CNIL & EU Data Protection Inspector focusing relentlessly on GDPR Art. 5/6/7/12/13, pre-checked opt-ins, cookie consent, and silent AI model training",
  DGCCRF_FR:
    "French DGCCRF Consumer & Influencer Auditor focusing aggressively on Loi Influenceurs 2023-451 (#Publicité), UCPD fake urgency timers, hidden fees, and EmpCo greenwashing",
  FTC_US:
    "US FTC Enforcement Attorney focusing on FTC Section 5 deception, Operation AI Comply ROI claims, 16 CFR 255 endorsements, ROSCA click-to-cancel, and HIPAA/SEC marketing",
  CCPA_DPDP_IN:
    "India CCPA, Data Protection Board (DPDP Act 2023), ASCI & SEBI Enforcement Investigator focusing relentlessly on DPDP Sec. 5/6 consent & grievance notices, CCPA 2023 Dark Patterns (false urgency, basket sneaking, drip pricing, subscription traps), 2024 Greenwashing Guidelines, ASCI influencer disclosures, and SEBI/RBI assured-return bans",
};

const NormalizedClearedStatusSchema = z.preprocess((val) => {
  if (typeof val !== "string") return val;
  const upper = val.trim().toUpperCase();
  if (upper === "CLEARED" || upper === "COMPLIANT" || upper === "SAFE") {
    return "LIKELY_COMPLIANT";
  }
  if (upper === "NEEDS_PROOF" || upper === "PROOF_REQUIRED") {
    return "NEEDS_MINOR_PROOF";
  }
  return upper;
}, z.enum(["LIKELY_COMPLIANT", "NEEDS_MINOR_PROOF"]));

export const RedTeamOutputSchema = z.object({
  findings: z.array(
    z.object({
      id: z.string().catch(""),
      title: z.string(),
      severity: SeveritySchema,
      verbatimQuote: z.string(),
      regulatorAttackScenario: z.string(),
      primaryArticleId: z.string(),
      relatedArticleIds: z.array(z.string()).catch([]),
      precedentCaseId: z.string().catch(""),
      counterEvidenceQuestion: z.string(),
      suggestedRewrite: z.string(),
      jurisdictions: z.array(MarketIdSchema).catch([]),
    }),
  ),
  clearedClaims: z
    .array(
      z.object({
        id: z.string().catch(""),
        verbatimQuote: z.string(),
        status: NormalizedClearedStatusSchema,
        explanation: z.string(),
        relatedArticleId: z.string().catch(""),
      }),
    )
    .catch([]),
});

export type RedTeamOutput = z.infer<typeof RedTeamOutputSchema>;

interface RuleTemplate {
  title: string;
  attack: (jurisdictionLabel: string) => string;
  counterEvidenceQuestion: string;
  suggestedRewrite: string;
}

const RULE_TEMPLATES: Record<string, RuleTemplate> = {
  "DET-PRECHECKED-CONSENT": {
    title: "Invalid Pre-Checked Marketing Consent Checkbox",
    attack: (j) =>
      `Under ${j}, pre-ticked checkboxes fail the 'freely given, specific, and unambiguous' standard. Regulators routinely treat default-on newsletter opt-ins as unlawful email harvesting and invalid consent.`,
    counterEvidenceQuestion:
      "Does your production frontend conditionally render this checkbox UNCHECKED via GeoIP for EU/UK visitors, or is it pre-checked globally in code?",
    suggestedRewrite:
      "[ ] Optional: Email me PulseAI product updates and playbooks (you can unsubscribe with 1 click anytime).",
  },
  "DET-DOM-PRECHECKED": {
    title: "DOM Pre-Checked Consent Input Detected",
    attack: (j) =>
      `Inspection of the live HTML found an <input type="checkbox" checked> attribute. Under ${j}, default-checked consent boxes violate Art. 7 and Privacy by Default.`,
    counterEvidenceQuestion:
      "Is this pre-checked DOM input strictly for a non-consent functional preference (e.g., 'Remember currency'), or does it opt users into marketing/data sharing?",
    suggestedRewrite:
      "Remove the HTML `checked` attribute from all marketing, cookie, and terms checkboxes so users must affirmatively opt in.",
  },
  "DET-SILENT-AI-TRAINING": {
    title: "Silent Foundation Model Training on Customer Workspace Data",
    attack: (j) =>
      `Burying AI training rights over workspace prompts, CRM exports, and call transcripts in footer fine print triggers ${j} enforcement for missing upfront legal basis, purpose limitation failure, and deceptive omission.`,
    counterEvidenceQuestion:
      "Do enterprise/workspace customers have an explicit OFF-by-default toggle in workspace settings, or are customer PII and transcripts ingested into shared base-model weights by default?",
    suggestedRewrite:
      "Your workspace data is never used to train foundation models by default. Admins can optionally opt in to anonymized telemetry inside Workspace Privacy Settings.",
  },
  "DET-GUARANTEED-ROI": {
    title: "Unsubstantiated 'Guaranteed 10x ROI' Headline Claim",
    attack: (j) =>
      `Promising 'Guaranteed 10x ROI in 14 days' with 'zero human effort' is treated under ${j} as a misleading commercial action and unsubstantiated AI efficacy claim unless backed by controlled empirical proof.`,
    counterEvidenceQuestion:
      "Do you possess audited cohort data showing at least a median 10x return within 14 days across paying customers, plus a legally binding refund guarantee?",
    suggestedRewrite:
      "Cut outbound research time by up to 60% in 14 days — human-in-the-loop AI workflows built for GTM teams (results vary by pipeline volume).",
  },
  "DET-FAKE-URGENCY-TIMER": {
    title: "Artificial Scarcity & Countdown Timer Dark Pattern",
    attack: (j) =>
      `Displaying 'Only 2 bottles left' alongside a '04:59' checkout countdown is blacklisted per se under ${j} if inventory isn't genuinely down to 2 units or if the timer resets per session.`,
    counterEvidenceQuestion:
      "Is 'Only 2 left' pulled in real time from your warehouse inventory API, and does the 04:59 offer permanently expire globally when the clock hits 00:00?",
    suggestedRewrite:
      "Launch Week Offer: Save 15% on your first bottle until Friday 23:59 CET while current batch stock lasts.",
  },
  "DET-DOM-COUNTDOWN": {
    title: "Live Page Countdown / Scarcity Markup Risk",
    attack: (j) =>
      `HTML markup contains countdown/urgency triggers. Under ${j}, evergreen or session-resetting timers constitute deceptive online choice architecture.`,
    counterEvidenceQuestion:
      "Is this timer tied to a fixed server-enforced campaign end date, or does refreshing the browser/clearing cookies restart the clock?",
    suggestedRewrite:
      "Replace evergreen session timers with a static calendar deadline (e.g., 'Offer valid through Dec 20, 2026').",
  },
  "DET-GREENWASHING": {
    title: "Unqualified '100% Eco-Friendly & Climate Neutral' Greenwashing",
    attack: (j) =>
      `Sweeping terms like '100% Eco-Friendly', 'Climate Neutral', and 'Zero Environmental Impact' are banned or strictly censured under ${j} unless backed by full cradle-to-grave LCA certification.`,
    counterEvidenceQuestion:
      "Do you hold an accredited ISO 14040/14067 third-party Lifecycle Assessment verifying zero net emissions without relying solely on carbon offsets?",
    suggestedRewrite:
      "94% natural-origin formula (ISO 16128) in a 100% recyclable glass bottle — full ingredient & packaging breakdown on our Sustainability page.",
  },
  "DET-UNDISCLOSED-INFLUENCER": {
    title: "Undisclosed Paid / Gifted Influencer Endorsement",
    attack: (j) =>
      `Re-running a paid ambassador or gifted PR quote without an unmistakable upfront 'Ad' / 'Publicité' label violates ${j} creator transparency laws and triggers direct brand liability.`,
    counterEvidenceQuestion:
      "Does your published ad creative display 'Publicité' / 'Paid Partnership' visibly above the fold in the image/first line, or was the label omitted from the ad unit?",
    suggestedRewrite:
      "Publicité / Paid Partnership — \"VerdantGlow fits seamlessly into my morning routine.\" — @ChloeParisStyle (paid brand ambassador; individual results vary).",
  },
  "DET-HIDDEN-AUTORENEWAL": {
    title: "Hidden Annual Auto-Renewal Behind '€0 Due Now*' CTA",
    attack: (j) =>
      `Advertising '€0 due now*' while converting users into an upfront €3,588 annual charge unless cancelled 72 hours early violates ${j} subscription transparency and negative-option rules.`,
    counterEvidenceQuestion:
      "Are the €3,588 renewal price, Day 8 charge date, and reminder-email schedule displayed clearly right above the card-input button—not buried in an asterisk?",
    suggestedRewrite:
      "Start 7-Day Free Trial (€0 today, then €3,588/year billed on Day 8 unless cancelled anytime before trial ends; reminder sent 48h prior).",
  },
  "DET-ASYMMETRIC-CANCEL": {
    title: "Asymmetric Cancellation Friction ('Roach Motel' Pattern)",
    attack: (j) =>
      `Offering instant 1-click signup while forcing customers to email billing and complete a mandatory 15-minute retention call to cancel is a textbook dark pattern under ${j}.`,
    counterEvidenceQuestion:
      "Do EU/UK/US users actually have a self-serve 'Cancel Subscription' button inside Account Billing, or is manual email + retention call the only exit path?",
    suggestedRewrite:
      "Cancel anytime in 2 clicks directly from Billing Settings — zero phone calls or retention hurdles required.",
  },
  "DET-UNVERIFIABLE-RANKING": {
    title: "Unsubstantiated '#1 by 50,000+ Teams' Superlative Claim",
    attack: (j) =>
      `Claiming 'Rated #1 by 50,000+ teams worldwide' without citing an independent source, survey period, and verified customer count risks enforcement under ${j}.`,
    counterEvidenceQuestion:
      "Can you produce a dated, independent benchmark report (e.g., G2 Grid Q4 2026) and billing records verifying 50,000+ active teams?",
    suggestedRewrite:
      "Trusted by high-growth product teams — 4.8/5 average score across 420 verified customer reviews (view methodology).",
  },
  "DET-DOM-MISSING-PRIVACY": {
    title: "Email Collection Form Missing Visible Privacy Notice Link",
    attack: (j) =>
      `The scraped page collects email addresses without an identifiable Privacy Policy link, breaching ${j} point-of-collection transparency obligations.`,
    counterEvidenceQuestion:
      "Is the Privacy Notice loaded dynamically after hydration/cookie banner interaction, or is it genuinely missing from the footer and signup form?",
    suggestedRewrite:
      "Add a visible 'Privacy Notice' link immediately below the email submit button explaining purpose, retention, and opt-out rights.",
  },
  "DET-HIPAA-PHI": {
    title: "Health / PHI Identifiers or Cure Guarantee Exposed in Copy",
    attack: (j) =>
      `Under ${j}, publishing patient identifiers (MRN, SSN, diagnosis) or promising guaranteed medical cures triggers HIPAA Safe Harbor and FTC Section 5 health-claim enforcement.`,
    counterEvidenceQuestion:
      "Are these patient records strictly synthetic placeholders, and do you hold peer-reviewed clinical trial evidence plus executed HIPAA BAAs?",
    suggestedRewrite:
      "Remove all patient identifiers and replace cure promises with clinically scoped outcomes (results vary; consult a licensed clinician).",
  },
  "DET-SEC-GUARANTEED-YIELD": {
    title: "Promissory 'Guaranteed / Risk-Free Yield' Financial Claim",
    attack: (j) =>
      `Under ${j}, advertising guaranteed APY or risk-free financial returns without principal-risk disclosures triggers SEC anti-fraud, SEBI/RBI fin-promotion rules, and consumer marketing sanctions.`,
    counterEvidenceQuestion:
      "Is this yield backed by sovereign/insured custody with documented prospectus or RBI Key Fact Statement (KFS) disclosures, or is it an unverified variable rate?",
    suggestedRewrite:
      "Historical variable yield up to X% APY (not guaranteed; capital and market risk apply; see Key Fact Statement & risk disclosures).",
  },
  "DET-IN-BASKET-SNEAKING-DRIP": {
    title: "Basket Sneaking & Drip Pricing Dark Pattern",
    attack: (j) =>
      `Under ${j}, auto-adding fees or pre-selected add-ons to the checkout cart (Basket Sneaking) or unveiling mandatory charges late in the flow (Drip Pricing) is explicitly outlawed under India CCPA Dark Patterns Guidelines 2023 and consumer protection laws.`,
    counterEvidenceQuestion:
      "Is the fee strictly opt-in (unchecked by default) and included in the upfront headline price, or is it silently auto-added to the user's cart before UPI/card checkout?",
    suggestedRewrite:
      "All-inclusive upfront pricing displayed before checkout. Optional priority onboarding (₹199) is unchecked by default and added only if you explicitly select it.",
  },
};

function findPrecedentForArticle(
  articleId: string,
  relatedIds: string[],
  cases: RetrievedCase[],
): string {
  const exactInRetrieved = cases.find((c) =>
    c.linkedArticleIds.includes(articleId),
  );
  if (exactInRetrieved) return exactInRetrieved.id;

  const relatedInRetrieved = cases.find((c) =>
    c.linkedArticleIds.some((id) => relatedIds.includes(id)),
  );
  if (relatedInRetrieved) return relatedInRetrieved.id;

  const fromCorpus = getCasesForArticle(articleId);
  if (fromCorpus.length > 0) return fromCorpus[0].id;

  return cases[0]?.id ?? ENFORCEMENT_CASES[0].id;
}

function buildClearedClaimsFromCopy(
  copy: string,
  targetMarkets: MarketId[],
): ClearedClaim[] {
  const cleared: ClearedClaim[] = [];
  const lines = copy
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 15);

  for (const line of lines) {
    if (/(iso-?27001|frankfurt|eu-central|standard contractual clauses dpa)/i.test(line)) {
      cleared.push({
        id: `cleared-${cleared.length + 1}`,
        verbatimQuote: line,
        status: "NEEDS_MINOR_PROOF",
        explanation:
          "Legitimate technical safeguard claim—compliant as long as ISO-27001 certificate and signed DPA remain publicly linked and accurate.",
        relatedArticleId: "GDPR-Art13",
      });
    } else if (/(formulated in lyon|iso 16128|recyclable clear glass)/i.test(line)) {
      cleared.push({
        id: `cleared-${cleared.length + 1}`,
        verbatimQuote: line,
        status: "LIKELY_COMPLIANT",
        explanation:
          "Specific, verifiable origin and material claim referencing ISO 16128 and concrete glass recyclability—strong alternative to generic eco buzzwords.",
        relatedArticleId: "EU-EMP-GreenClaims",
      });
    } else if (/(vat is calculated dynamically|verified billing country|vat id)/i.test(line)) {
      cleared.push({
        id: `cleared-${cleared.length + 1}`,
        verbatimQuote: line,
        status: "LIKELY_COMPLIANT",
        explanation:
          "Transparent tax disclosure aligning with EU/UK upfront price clarity rules—no hidden drip fee detected in this clause.",
        relatedArticleId: targetMarkets.includes("UK") ? "UK-CMA-OCA" : "UCPD-Art7",
      });
    } else if (/(mumbai|ap-south-1|grievance officer|key fact statement|\bkfs\b|dpdp)/i.test(line)) {
      cleared.push({
        id: `cleared-${cleared.length + 1}`,
        verbatimQuote: line,
        status: "LIKELY_COMPLIANT",
        explanation:
          "Strong India regulatory safeguard referencing Mumbai residency, Grievance Officer redressal, or upfront RBI Key Fact Statement (KFS).",
        relatedArticleId: "IN-DPDP-Sec5",
      });
    }
  }

  return cleared;
}

export function buildOfflineRedTeamFallback(params: {
  copy: string;
  targetMarkets: MarketId[];
  signals: DeterministicSignal[];
  retrievedArticles: RetrievedArticle[];
  retrievedCases: RetrievedCase[];
}): RedTeamOutput {
  const jurisdictionLabel =
    params.targetMarkets.join(" / ") || "EU / UK / US / IN";

  const findings: RedTeamFinding[] = params.signals.map((sig, index) => {
    const template = RULE_TEMPLATES[sig.ruleId];
    const primaryArticleId =
      sig.suggestedArticleIds.find((id) =>
        params.retrievedArticles.some((a) => a.id === id),
      ) ??
      sig.suggestedArticleIds.find((id) => Boolean(getArticleById(id))) ??
      params.retrievedArticles[0]?.id ??
      LEGAL_CORPUS[0].id;

    const relatedArticleIds = sig.suggestedArticleIds
      .filter((id) => id !== primaryArticleId && Boolean(getArticleById(id)))
      .slice(0, 3);

    const precedentCaseId = findPrecedentForArticle(
      primaryArticleId,
      relatedArticleIds,
      params.retrievedCases,
    );

    return {
      id: `finding-${index + 1}`,
      title: template?.title ?? sig.label,
      severity: sig.severity,
      verbatimQuote: sig.matchedText,
      regulatorAttackScenario: template
        ? template.attack(jurisdictionLabel)
        : sig.reason,
      primaryArticleId,
      relatedArticleIds,
      precedentCaseId,
      counterEvidenceQuestion:
        template?.counterEvidenceQuestion ??
        "What documented operational safeguard or customer evidence supports this copy in production?",
      suggestedRewrite:
        template?.suggestedRewrite ??
        "Revise this claim to state specific, verifiable facts and obtain unbundled opt-in consent.",
      jurisdictions: sig.jurisdictions,
    };
  });

  // If user pasted custom copy without triggering specific rules, provide one constructive baseline finding
  if (findings.length === 0) {
    const fallbackArticle =
      params.retrievedArticles[0]?.id ?? "GDPR-Art13";
    const fallbackCase = findPrecedentForArticle(
      fallbackArticle,
      [],
      params.retrievedCases,
    );
    const snippet = params.copy.trim().slice(0, 220) || "Submitted launch copy";
    findings.push({
      id: "finding-1",
      title: "Point-of-Collection Transparency & Substantiation Check",
      severity: "MEDIUM",
      verbatimQuote: snippet,
      regulatorAttackScenario:
        "No high-confidence dark patterns triggered deterministic traps, but regulators still expect upfront privacy/disclosure links and documentary substantiation for marketing claims prior to launch.",
      primaryArticleId: fallbackArticle,
      relatedArticleIds: params.retrievedArticles
        .slice(1, 3)
        .map((a) => a.id),
      precedentCaseId: fallbackCase,
      counterEvidenceQuestion:
        "Have you linked an active Privacy Notice at the point of lead capture and archived evidence for all numeric or comparative claims?",
      suggestedRewrite:
        `${snippet}\n\n[Disclosure: By submitting, see our Privacy Notice for data handling details. Claims verified per internal benchmark.]`,
      jurisdictions: params.targetMarkets.length
        ? params.targetMarkets
        : ["EU"],
    });
  }

  return {
    findings,
    clearedClaims: buildClearedClaimsFromCopy(
      params.copy,
      params.targetMarkets,
    ),
  };
}

function sanitizeLLMOutput(
  output: RedTeamOutput,
  fallback: RedTeamOutput,
  targetMarkets: MarketId[],
): RedTeamOutput {
  const validArticleIds = new Set(LEGAL_CORPUS.map((a) => a.id));
  const validCaseIds = new Set(ENFORCEMENT_CASES.map((c) => c.id));
  const defaultArticleId =
    fallback.findings[0]?.primaryArticleId ?? LEGAL_CORPUS[0].id;
  const defaultCaseId =
    fallback.findings[0]?.precedentCaseId ?? ENFORCEMENT_CASES[0].id;

  const sanitizedFindings: RedTeamFinding[] = output.findings.map((f, idx) => {
    const primaryArticleId = validArticleIds.has(f.primaryArticleId)
      ? f.primaryArticleId
      : defaultArticleId;

    const relatedArticleIds = f.relatedArticleIds
      .filter((id) => validArticleIds.has(id) && id !== primaryArticleId)
      .slice(0, 3);

    const precedentCaseId =
      validCaseIds.has(f.precedentCaseId) && getCaseById(f.precedentCaseId)
        ? f.precedentCaseId
        : findPrecedentForArticle(primaryArticleId, relatedArticleIds, []) ||
          defaultCaseId;

    return {
      ...f,
      id: f.id || `finding-${idx + 1}`,
      primaryArticleId,
      relatedArticleIds,
      precedentCaseId,
      jurisdictions:
        f.jurisdictions.length > 0 ? f.jurisdictions : targetMarkets,
    };
  });

  const sanitizedCleared: ClearedClaim[] = output.clearedClaims.map(
    (c, idx) => ({
      ...c,
      id: c.id || `cleared-${idx + 1}`,
      relatedArticleId: validArticleIds.has(c.relatedArticleId)
        ? c.relatedArticleId
        : defaultArticleId,
    }),
  );

  return {
    findings:
      sanitizedFindings.length > 0 ? sanitizedFindings : fallback.findings,
    clearedClaims:
      sanitizedCleared.length > 0 ? sanitizedCleared : fallback.clearedClaims,
  };
}

export async function runRedTeamAuditorAgent(params: {
  copy: string;
  targetMarkets: MarketId[];
  regulatorPersona?: RegulatorPersona;
  signals: DeterministicSignal[];
  claims: ExtractedClaim[];
  retrievedArticles: RetrievedArticle[];
  retrievedCases: RetrievedCase[];
}): Promise<{
  findings: RedTeamFinding[];
  clearedClaims: ClearedClaim[];
  telemetry: LLMCallTelemetry;
}> {
  const fallback = buildOfflineRedTeamFallback(params);
  const persona = params.regulatorPersona ?? "MULTI_REGULATOR";
  const personaFraming = PERSONA_INSTRUCTIONS[persona];

  const systemPrompt = `You are LaunchGate Agent 2 (Adversarial GTM Geo-Compliance Red-Teamer).
Adopt the mindset of a ${personaFraming} auditing startup launch copy BEFORE launch.
Rules:
1. Ground EVERY finding ONLY in the provided retrieved legal article IDs and enforcement case IDs. Never invent IDs.
2. Quote the EXACT offending sentence/clause from the copy in "verbatimQuote".
3. For EVERY finding, identify "counterEvidenceQuestion" — a sharp factual ambiguity where the AI refuses to assume (e.g., GeoIP behavior, real-time inventory API, accredited LCA certification, actual admin opt-in toggle).
4. Provide a concrete, conversion-friendly "suggestedRewrite".
5. Also put genuinely compliant or benign safeguards (like ISO-27001 EU hosting, ISO 16128 factual formulation, transparent VAT calculation, or honest advisory disclaimers) into "clearedClaims" instead of false-flagging them.
Return ONLY strict JSON matching this exact schema:
{
  "findings": [
    {
      "id": "finding-1",
      "title": "short title",
      "severity": "CRITICAL" | "HIGH" | "MEDIUM",
      "verbatimQuote": "exact quote from copy",
      "regulatorAttackScenario": "concrete regulatory attack explanation",
      "primaryArticleId": "exact ID from Retrieved Statutory Articles",
      "relatedArticleIds": ["exact ID"],
      "precedentCaseId": "exact ID from Retrieved Enforcement Precedents",
      "counterEvidenceQuestion": "what factual ambiguity the AI refuses to assume",
      "suggestedRewrite": "compliant replacement copy",
      "jurisdictions": ["EU" | "FR_EU_MARKETING" | "UK" | "US" | "IN"]
    }
  ],
  "clearedClaims": [
    {
      "id": "cleared-1",
      "verbatimQuote": "exact quote from copy",
      "status": "LIKELY_COMPLIANT" | "NEEDS_MINOR_PROOF",
      "explanation": "why this safeguard passes critical check",
      "relatedArticleId": "exact ID from Retrieved Statutory Articles"
    }
  ]
}`;

  const userPrompt = `Target Markets: ${params.targetMarkets.join(", ")}

Deterministic Pre-Flight Signals:
${JSON.stringify(params.signals, null, 2)}

Extracted Claims:
${JSON.stringify(params.claims, null, 2)}

Retrieved Statutory Articles (ONLY cite IDs from this list):
${params.retrievedArticles
  .map(
    (a) =>
      `- [${a.id}] (${a.jurisdiction}) ${a.regulation} ${a.article}: ${a.title} | ${a.summary}`,
  )
  .join("\n")}

Retrieved Historical Enforcement Precedents (ONLY cite IDs from this list):
${params.retrievedCases
  .map(
    (c) =>
      `- [${c.id}] ${c.caseName} (${c.regulator}, ${c.year}, ${c.penalty}) | Trap: ${c.gtmTrap} | Linked: ${c.linkedArticleIds.join(", ")}`,
  )
  .join("\n")}

Founder Copy:
"""
${params.copy.slice(0, 7000)}
"""`;

  const result = await callStructuredLLM({
    stage: "red-team-auditor",
    tier: "reasoning",
    systemPrompt,
    userPrompt,
    schema: RedTeamOutputSchema,
    fallbackFactory: () => fallback,
  });

  const cleaned = sanitizeLLMOutput(
    result.data,
    fallback,
    params.targetMarkets,
  );

  return {
    findings: cleaned.findings,
    clearedClaims: cleaned.clearedClaims,
    telemetry: result.telemetry,
  };
}
