import { describe, expect, it } from "vitest";
import { evaluateGatePolicy } from "@/lib/gate-policy";
import type { FindingDecision, RedTeamFinding } from "@/types/launchgate";

const SAMPLE_FINDINGS: RedTeamFinding[] = [
  {
    id: "finding-1",
    title: "Pre-Checked Consent",
    severity: "CRITICAL",
    verbatimQuote: "[x] Subscribe me",
    regulatorAttackScenario: "Violates GDPR Art. 7.",
    primaryArticleId: "GDPR-Art7",
    relatedArticleIds: ["EPRIVACY-Art13-1"],
    precedentCaseId: "CASE-CNIL-GOOGLE-150M",
    counterEvidenceQuestion: "Is this unchecked in EU via GeoIP?",
    suggestedRewrite: "[ ] Optional updates",
    jurisdictions: ["EU"],
  },
  {
    id: "finding-2",
    title: "Guaranteed 10x ROI",
    severity: "HIGH",
    verbatimQuote: "Guaranteed 10x ROI in 14 days",
    regulatorAttackScenario: "Violates FTC Sec. 5 & UCPD Art. 6.",
    primaryArticleId: "UCPD-Art6",
    relatedArticleIds: ["FTC-AIClaims"],
    precedentCaseId: "CASE-FTC-DONOTPAY-193K",
    counterEvidenceQuestion: "Do you have empirical cohort proof?",
    suggestedRewrite: "Cut research time by up to 60%.",
    jurisdictions: ["EU", "US"],
  },
  {
    id: "finding-3",
    title: "Silent AI Training",
    severity: "CRITICAL",
    verbatimQuote: "Train foundation models on workspace prompts",
    regulatorAttackScenario: "Violates GDPR Art. 5 & 6.",
    primaryArticleId: "GDPR-Art5",
    relatedArticleIds: ["GDPR-Art6"],
    precedentCaseId: "CASE-GARANTE-OPENAI-2023",
    counterEvidenceQuestion: "Is there an explicit default-off toggle?",
    suggestedRewrite: "Workspace data is never used for training by default.",
    jurisdictions: ["EU"],
  },
];

describe("evaluateGatePolicy", () => {
  it("strictly blocks locking when findings exist with no decisions", () => {
    const policy = evaluateGatePolicy(SAMPLE_FINDINGS, {});
    expect(policy.canLock).toBe(false);
    expect(policy.pendingCount).toBe(3);
    expect(policy.clearanceLevel).toBe("LOCKED_PENDING");
  });

  it("blocks locking if even one finding remains PENDING", () => {
    const decisions: Record<string, FindingDecision> = {
      "finding-1": {
        findingId: "finding-1",
        status: "APPROVED_REVISION",
        revisedText: "[ ] Optional updates",
        founderRationale: "Fixed checkbox.",
        debateThread: [],
        counselQuestions: [],
        updatedAt: "2026-12-15T12:00:00.000Z",
      },
      "finding-2": {
        findingId: "finding-2",
        status: "CLOSED_FOUNDER_VERIFIED",
        founderRationale: "Audited customer benchmark attached.",
        debateThread: [],
        counselQuestions: [],
        updatedAt: "2026-12-15T12:01:00.000Z",
      },
      "finding-3": {
        findingId: "finding-3",
        status: "PENDING",
        founderRationale: "",
        debateThread: [],
        counselQuestions: [],
        updatedAt: "2026-12-15T12:02:00.000Z",
      },
    };

    const policy = evaluateGatePolicy(SAMPLE_FINDINGS, decisions);
    expect(policy.canLock).toBe(false);
    expect(policy.adjudicatedCount).toBe(2);
    expect(policy.pendingCount).toBe(1);
    expect(policy.clearanceLevel).toBe("LOCKED_PENDING");
  });

  it("unlocks with CLEARED when all findings are revised or founder-verified", () => {
    const decisions: Record<string, FindingDecision> = {
      "finding-1": {
        findingId: "finding-1",
        status: "APPROVED_REVISION",
        revisedText: "[ ] Optional updates",
        founderRationale: "Fixed checkbox.",
        debateThread: [],
        counselQuestions: [],
        updatedAt: "2026-12-15T12:00:00.000Z",
      },
      "finding-2": {
        findingId: "finding-2",
        status: "CLOSED_FOUNDER_VERIFIED",
        founderRationale: "Verified.",
        debateThread: [],
        counselQuestions: [],
        updatedAt: "2026-12-15T12:01:00.000Z",
      },
      "finding-3": {
        findingId: "finding-3",
        status: "APPROVED_REVISION",
        revisedText: "Never trained by default.",
        founderRationale: "Updated footer.",
        debateThread: [],
        counselQuestions: [],
        updatedAt: "2026-12-15T12:02:00.000Z",
      },
    };

    const policy = evaluateGatePolicy(SAMPLE_FINDINGS, decisions);
    expect(policy.canLock).toBe(true);
    expect(policy.pendingCount).toBe(0);
    expect(policy.clearanceLevel).toBe("CLEARED");
  });

  it("tracks OVERRIDDEN_RISK_ACCEPTED and BLOCKER_COUNSEL_REQUIRED clearance levels accurately", () => {
    const withOverride: Record<string, FindingDecision> = {
      "finding-1": {
        findingId: "finding-1",
        status: "APPROVED_REVISION",
        revisedText: "[ ] Optional updates",
        founderRationale: "Fixed.",
        debateThread: [],
        counselQuestions: [],
        updatedAt: "2026-12-15T12:00:00.000Z",
      },
      "finding-2": {
        findingId: "finding-2",
        status: "OVERRIDDEN_RISK_ACCEPTED",
        founderRationale: "Accepted risk.",
        debateThread: [],
        counselQuestions: [],
        updatedAt: "2026-12-15T12:01:00.000Z",
      },
      "finding-3": {
        findingId: "finding-3",
        status: "BLOCKER_COUNSEL_REQUIRED",
        founderRationale: "Counsel review scheduled.",
        debateThread: [],
        counselQuestions: ["Q1", "Q2"],
        updatedAt: "2026-12-15T12:02:00.000Z",
      },
    };

    const policy = evaluateGatePolicy(SAMPLE_FINDINGS, withOverride);
    expect(policy.canLock).toBe(true);
    expect(policy.overriddenCount).toBe(1);
    expect(policy.counselHoldCount).toBe(1);
    expect(policy.clearanceLevel).toBe("CONDITIONAL_COUNSEL_HOLD");
  });
});
