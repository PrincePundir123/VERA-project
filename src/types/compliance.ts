export type Jurisdiction = "EU" | "UK" | "US";

export type DataResidencyRegion =
  | "EU_FRANKFURT"
  | "UK_LONDON"
  | "US_EAST"
  | "GLOBAL_UNSPECIFIED";

export type ReleaseStage = "PRE_LAUNCH" | "STAGING" | "PRODUCTION_CHANGE";

export type RuleSeverity = "CRITICAL" | "HIGH" | "MEDIUM";

export type GateStatus = "CLEARED" | "PENDING_HUMAN_REVIEW" | "BLOCKED";

export interface ComplianceCheckInput {
  id: string;
  assetName: string;
  releaseStage: ReleaseStage;
  jurisdictions: Jurisdiction[];
  dataResidency: DataResidencyRegion;
  payloadText: string;
  containsPii: boolean;
  trainsAiModels: boolean;
  collectsHealthData: boolean;
  financialReturnClaims: boolean;
  hasDpaAndBaa: boolean;
  hasPrivacyNotice: boolean;
}

export interface RuleViolation {
  ruleId: string;
  jurisdiction: Jurisdiction;
  framework: string;
  title: string;
  severity: RuleSeverity;
  matchedExcerpt: string;
  reason: string;
  remediation: string;
  weight: number;
}

export interface JurisdictionSummaryItem {
  jurisdiction: Jurisdiction;
  violationCount: number;
  criticalCount: number;
  status: GateStatus;
}

export interface DeterministicEvaluationResult {
  evaluatedAt: string;
  jurisdictionsEvaluated: Jurisdiction[];
  riskScore: number;
  gateStatus: GateStatus;
  requiresHumanReview: boolean;
  passedRuleCount: number;
  totalRuleCount: number;
  violations: RuleViolation[];
  jurisdictionSummary: JurisdictionSummaryItem[];
}

export interface HumanGateDecision {
  action: "APPROVE" | "REJECT" | "OVERRIDE";
  operatorName: string;
  rationale: string;
  decidedAt: string;
  targetEvaluationId: string;
}

export type AuditEventType =
  | "EVALUATION"
  | "HUMAN_DECISION"
  | "HUMAN_OVERRIDE";

export interface AuditRecord {
  id: string;
  sequence: number;
  timestamp: string;
  eventType: AuditEventType;
  assetName: string;
  jurisdictions: Jurisdiction[];
  gateStatus: GateStatus;
  riskScore: number;
  previousHash: string;
  payloadHash: string;
  recordHash: string;
  input: ComplianceCheckInput;
  evaluation: DeterministicEvaluationResult;
  humanDecision?: HumanGateDecision;
}

export type ChainIssueType =
  | "CHAIN_LINK_BROKEN"
  | "PAYLOAD_HASH_MISMATCH"
  | "RECORD_HASH_MISMATCH";

export interface ChainVerificationIssue {
  sequence: number;
  recordId: string;
  issueType: ChainIssueType;
  message: string;
}

export interface ChainVerificationReport {
  isValid: boolean;
  checkedAt: string;
  recordCount: number;
  headHash: string;
  issues: ChainVerificationIssue[];
}

export interface LaunchPreset {
  id: string;
  label: string;
  shortLabel: string;
  description: string;
  input: ComplianceCheckInput;
}
