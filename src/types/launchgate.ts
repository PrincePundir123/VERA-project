import { z } from "zod";

export const MarketIdSchema = z.enum(["EU", "FR_EU_MARKETING", "UK", "US", "IN"]);
export type MarketId = z.infer<typeof MarketIdSchema>;

export const RegulatorPersonaSchema = z.enum([
  "MULTI_REGULATOR",
  "CNIL_EU",
  "DGCCRF_FR",
  "FTC_US",
  "CCPA_DPDP_IN",
]);
export type RegulatorPersona = z.infer<typeof RegulatorPersonaSchema>;

export const SeveritySchema = z.enum(["CRITICAL", "HIGH", "MEDIUM"]);
export type Severity = z.infer<typeof SeveritySchema>;

export const AdjudicationStatusSchema = z.enum([
  "PENDING",
  "APPROVED_REVISION",
  "CLOSED_FOUNDER_VERIFIED",
  "OVERRIDDEN_RISK_ACCEPTED",
  "BLOCKER_COUNSEL_REQUIRED",
]);
export type AdjudicationStatus = z.infer<typeof AdjudicationStatusSchema>;

export interface LegalArticle {
  id: string;
  jurisdiction: string;
  jurisdictions: MarketId[];
  regulation: string;
  article: string;
  title: string;
  summary: string;
  redFlags: string[];
  founderChecklist: string;
  officialSourceLabel: string;
}

export interface EnforcementCase {
  id: string;
  caseName: string;
  regulator: string;
  year: number;
  jurisdictions: MarketId[];
  penalty: string;
  linkedArticleIds: string[];
  gtmTrap: string;
  summary: string;
  founderTakeaway: string;
}

export interface FounderPreset {
  id: string;
  name: string;
  tagline: string;
  badge: string;
  targetMarkets: MarketId[];
  trapHighlights: string[];
  copy: string;
}

export interface DomSignals {
  precheckedCheckboxes: string[];
  hasPrivacyPolicyLink: boolean;
  hasCookiePolicyLink: boolean;
  countdownPatternsDetected: string[];
  formFieldTypes: string[];
  rawHtmlLength: number;
}

export interface ScrapeResult {
  url: string;
  title: string;
  metaDescription: string;
  extractedCopy: string;
  domSignals: DomSignals;
  fetchedAt: string;
}

export interface DeterministicSignal {
  id: string;
  ruleId: string;
  label: string;
  category:
    | "CONSENT_DARK_PATTERN"
    | "AI_DATA_PRACTICE"
    | "UNSUBSTANTIATED_CLAIM"
    | "FAKE_URGENCY"
    | "GREENWASHING"
    | "UNDISCLOSED_ENDORSEMENT"
    | "SUBSCRIPTION_TRAP"
    | "MISSING_DISCLOSURE";
  severity: Severity;
  matchedText: string;
  reason: string;
  suggestedArticleIds: string[];
  jurisdictions: MarketId[];
}

export interface RetrievedArticle extends LegalArticle {
  score: number;
  matchReasons: string[];
}

export interface RetrievedCase extends EnforcementCase {
  score: number;
}

export const ExtractedClaimSchema = z.object({
  id: z.string(),
  category: z.enum([
    "MARKETING_CLAIM",
    "CONSENT_FLOW",
    "PRICING_CANCELLATION",
    "AI_DATA_PRACTICE",
    "ENDORSEMENT",
    "ENVIRONMENTAL_CLAIM",
    "COMPLIANCE_SAFEGUARD",
  ]),
  verbatimText: z.string(),
  rationale: z.string(),
});
export type ExtractedClaim = z.infer<typeof ExtractedClaimSchema>;

export const RedTeamFindingSchema = z.object({
  id: z.string(),
  title: z.string(),
  severity: SeveritySchema,
  verbatimQuote: z.string(),
  regulatorAttackScenario: z.string(),
  primaryArticleId: z.string(),
  relatedArticleIds: z.array(z.string()),
  precedentCaseId: z.string(),
  counterEvidenceQuestion: z.string(),
  suggestedRewrite: z.string(),
  jurisdictions: z.array(MarketIdSchema),
});
export type RedTeamFinding = z.infer<typeof RedTeamFindingSchema>;

export const ClearedClaimSchema = z.object({
  id: z.string(),
  verbatimQuote: z.string(),
  status: z.enum(["LIKELY_COMPLIANT", "NEEDS_MINOR_PROOF"]),
  explanation: z.string(),
  relatedArticleId: z.string(),
});
export type ClearedClaim = z.infer<typeof ClearedClaimSchema>;

export interface DebateMessage {
  id: string;
  role: "FOUNDER" | "ADJUDICATOR";
  content: string;
  verdict?: "ACCEPTED" | "PUSHBACK";
  timestamp: string;
}

export interface FindingDecision {
  findingId: string;
  status: AdjudicationStatus;
  revisedText?: string;
  founderRationale: string;
  debateThread: DebateMessage[];
  counselQuestions: string[];
  updatedAt: string;
}

export type InferenceMode = "GROQ_FREE" | "GEMINI_FREE" | "OFFLINE_GROUNDED";

export interface LLMCallTelemetry {
  stage: string;
  provider: "groq" | "gemini" | "offline-rule-engine";
  model: string;
  tierLabel: string;
  mode: InferenceMode;
  fallbackReason?: string;
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
  latencyMs: number;
  costUsd: number;
}

export interface PipelineStageTrace {
  stageId: "scanner" | "retriever" | "claim-extractor" | "red-team-auditor";
  label: string;
  status: "COMPLETED" | "FALLBACK";
  durationMs: number;
  tokensUsed: number;
  modelLabel: string;
  summary: string;
  details: string[];
}

export interface RuntimeTelemetry {
  mode: InferenceMode;
  activeModelLabel: string;
  fallbackBanner?: string;
  totalTokens: number;
  promptTokens: number;
  completionTokens: number;
  totalLatencyMs: number;
  costUsd: number;
  estimatedManualHours: number;
  launchGateMinutes: number;
  calls: LLMCallTelemetry[];
}

export interface AuditResponse {
  auditId: string;
  status: "AWAITING_FOUNDER_JUDGMENT";
  auditedCopy: string;
  targetMarkets: MarketId[];
  sourceUrl?: string;
  deterministicSignals: DeterministicSignal[];
  retrievedArticles: RetrievedArticle[];
  retrievedCases: RetrievedCase[];
  extractedClaims: ExtractedClaim[];
  findings: RedTeamFinding[];
  clearedClaims: ClearedClaim[];
  pipelineTrace: PipelineStageTrace[];
  telemetry: RuntimeTelemetry;
  createdAt: string;
}

export interface AdjudicateResponse {
  findingId: string;
  action: "CHALLENGE" | "ESCALATE";
  verdict: "ACCEPTED" | "PUSHBACK" | "ESCALATED";
  reasoning: string;
  statutoryGapRemaining: string;
  recommendedNextStep: string;
  suggestedStatus: AdjudicationStatus;
  counselQuestions: string[];
  telemetry: LLMCallTelemetry;
}

export interface GatePolicyEvaluation {
  canLock: boolean;
  totalFindings: number;
  adjudicatedCount: number;
  pendingCount: number;
  revisedCount: number;
  verifiedCount: number;
  overriddenCount: number;
  counselHoldCount: number;
  clearanceLevel:
    | "LOCKED_PENDING"
    | "CLEARED"
    | "CLEARED_WITH_RISK_ACCEPTANCE"
    | "CONDITIONAL_COUNSEL_HOLD";
  summaryMessage: string;
}

export interface DecisionLockPayload {
  auditId: string;
  approvedCopy: string;
  targetMarkets: MarketId[];
  adjudicatedFindings: Array<{
    findingId: string;
    title: string;
    severity: Severity;
    primaryArticleId: string;
    verbatimQuote: string;
    status: AdjudicationStatus;
    revisedText?: string;
  }>;
  founderRationales: Array<{
    findingId: string;
    rationale: string;
    counselQuestions: string[];
  }>;
  modelDisclosure: {
    mode: InferenceMode;
    activeModelLabel: string;
    totalTokens: number;
    costUsd: number;
  };
  lockedAt: string;
}

export interface DecisionLockReceipt {
  sha256: string;
  canonicalByteLength: number;
  payload: DecisionLockPayload;
}

export interface TamperVerificationResult {
  isValid: boolean;
  computedHash: string;
  expectedHash: string;
  checkedAt: string;
}

export interface TimeSavedBreakdownRow {
  step: string;
  manualMinutes: number;
  launchGateSeconds: number;
  notes: string;
}

export interface LaunchClearanceReport {
  approvedCopy: string;
  clearanceLevel: GatePolicyEvaluation["clearanceLevel"];
  timeSaved: {
    manualHours: number;
    launchGateMinutes: number;
    savingsPercent: number;
    rows: TimeSavedBreakdownRow[];
  };
  checklist: Array<{
    id: string;
    label: string;
    status: "DONE" | "ACTION_REQUIRED" | "RISK_ACCEPTED";
    articleId: string;
  }>;
  markdownReport: string;
}

export interface ReadinessScoreSummary {
  score: number;
  initialScore: number;
  statusLabel: "BLOCKED" | "AT_RISK" | "READY";
  exposureSummary: string;
  statutoryExposure: string;
  resolvedCount: number;
  totalCount: number;
}

export interface WorkbenchChainEntry {
  sequence: number;
  auditId: string;
  lockedAt: string;
  clearanceLevel: GatePolicyEvaluation["clearanceLevel"];
  targetMarkets: MarketId[];
  approvedCopyPreview: string;
  previousHash: string;
  receiptHash: string;
  entryHash: string;
  receipt: DecisionLockReceipt;
}

export interface WorkbenchChainReport {
  isValid: boolean;
  checkedAt: string;
  entryCount: number;
  headHash: string;
  brokenSequences: number[];
  reason?: string;
}
