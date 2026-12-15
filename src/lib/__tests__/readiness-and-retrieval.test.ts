import { describe, expect, it } from "vitest";
import { createDecisionLock } from "@/lib/crypto-lock";
import { runDeterministicScanner } from "@/lib/deterministic-scanner";
import { computeReadinessScore } from "@/lib/readiness-score";
import { retrieveLegalContext } from "@/lib/retriever";
import {
  appendWorkbenchChainEntry,
  simulateWorkbenchChainTamper,
  verifyWorkbenchChain,
} from "@/lib/workbench-ledger";
import type { FindingDecision, RedTeamFinding } from "@/types/launchgate";

describe("domain-smart retrieval, HIPAA/SEC rules, readiness score & workbench chain", () => {
  it("prioritizes Green Claims over FTC-AIClaims on non-AI climate supply-chain text", () => {
    const climateCopy =
      "Every climate claim begins with evidence. Agricultural residue custody, soil carbon, and emissions tracking from field to facility.";
    const signals = runDeterministicScanner(climateCopy, ["EU", "UK", "US"]);
    const result = retrieveLegalContext({
      copy: climateCopy,
      targetMarkets: ["EU", "UK", "US"],
      signals,
    });

    const ids = result.articles.map((a) => a.id);
    expect(ids).toContain("EU-EMP-GreenClaims");
    const greenIdx = ids.indexOf("EU-EMP-GreenClaims");
    const aiIdx = ids.indexOf("FTC-AIClaims");
    expect(aiIdx === -1 || greenIdx < aiIdx).toBe(true);
  });

  it("detects HIPAA PHI exposure and SEC guaranteed-APY claims deterministically", () => {
    const copy =
      "Patient Name: John Doe | MRN-99210 | Guaranteed Cure! Plus earn Guaranteed 18% Risk-Free APY on your health savings.";
    const signals = runDeterministicScanner(copy, ["US", "EU", "UK"]);
    const ruleIds = signals.map((s) => s.ruleId);

    expect(ruleIds).toContain("DET-HIPAA-PHI");
    expect(ruleIds).toContain("DET-SEC-GUARANTEED-YIELD");
  });

  it("computes Readiness Score climbing from blocked to READY as findings resolve", () => {
    const findings: RedTeamFinding[] = [
      {
        id: "f1",
        title: "Pre-Checked Box",
        severity: "CRITICAL",
        verbatimQuote: "[x] Subscribe",
        regulatorAttackScenario: "GDPR Art. 7",
        primaryArticleId: "GDPR-Art7",
        relatedArticleIds: [],
        precedentCaseId: "CASE-CNIL-GOOGLE-150M",
        counterEvidenceQuestion: "GeoIP?",
        suggestedRewrite: "[ ] Optional",
        jurisdictions: ["EU"],
      },
      {
        id: "f2",
        title: "Guaranteed 10x ROI",
        severity: "HIGH",
        verbatimQuote: "Guaranteed 10x ROI",
        regulatorAttackScenario: "UCPD Art. 6",
        primaryArticleId: "UCPD-Art6",
        relatedArticleIds: [],
        precedentCaseId: "CASE-FTC-DONOTPAY-193K",
        counterEvidenceQuestion: "Cohort proof?",
        suggestedRewrite: "Cut research time",
        jurisdictions: ["EU", "US"],
      },
    ];

    const initial = computeReadinessScore(findings, {});
    expect(initial.score).toBe(56);
    expect(initial.statusLabel).toBe("AT_RISK");
    expect(initial.statutoryExposure).toContain("GDPR");

    const resolvedDecisions: Record<string, FindingDecision> = {
      f1: {
        findingId: "f1",
        status: "APPROVED_REVISION",
        revisedText: "[ ] Optional",
        founderRationale: "Fixed",
        debateThread: [],
        counselQuestions: [],
        updatedAt: "2026-12-15T16:00:00.000Z",
      },
      f2: {
        findingId: "f2",
        status: "CLOSED_FOUNDER_VERIFIED",
        founderRationale: "Verified",
        debateThread: [],
        counselQuestions: [],
        updatedAt: "2026-12-15T16:01:00.000Z",
      },
    };

    const finalReadiness = computeReadinessScore(findings, resolvedDecisions);
    expect(finalReadiness.score).toBe(100);
    expect(finalReadiness.statusLabel).toBe("READY");
    expect(finalReadiness.statutoryExposure).toBe("No active statutory exposure");

    const indiaReadiness = computeReadinessScore(
      [
        {
          id: "in-1",
          title: "Basket Sneaking",
          severity: "CRITICAL",
          verbatimQuote: "₹199 fee auto-added to cart",
          regulatorAttackScenario: "CCPA Dark Patterns",
          primaryArticleId: "IN-CCPA-DarkPatterns-2023",
          relatedArticleIds: [],
          precedentCaseId: "CASE-CCPA-DARKPATTERNS-2024",
          counterEvidenceQuestion: "Opt-in?",
          suggestedRewrite: "Explicit checkbox",
          jurisdictions: ["IN"],
        },
      ],
      {},
    );
    expect(indiaReadiness.statutoryExposure).toContain("CCPA");
    expect(indiaReadiness.statutoryExposure).toContain("DPDP");
  });

  it("chains multiple signed LaunchGate receipts and detects simulated chain tampering", async () => {
    const receipt1 = await createDecisionLock({
      auditId: "lg-001",
      approvedCopy: "Clean launch copy v1",
      targetMarkets: ["EU"],
      adjudicatedFindings: [],
      founderRationales: [],
      modelDisclosure: {
        mode: "GROQ_FREE",
        activeModelLabel: "Groq Free",
        totalTokens: 1200,
        costUsd: 0,
      },
      lockedAt: "2026-12-15T16:00:00.000Z",
    });

    const receipt2 = await createDecisionLock({
      auditId: "lg-002",
      approvedCopy: "Clean launch copy v2",
      targetMarkets: ["US"],
      adjudicatedFindings: [],
      founderRationales: [],
      modelDisclosure: {
        mode: "GROQ_FREE",
        activeModelLabel: "Groq Free",
        totalTokens: 1500,
        costUsd: 0,
      },
      lockedAt: "2026-12-15T16:05:00.000Z",
    });

    let chain = await appendWorkbenchChainEntry([], receipt1);
    chain = await appendWorkbenchChainEntry(chain, receipt2);

    const okReport = await verifyWorkbenchChain(chain);
    expect(okReport.isValid).toBe(true);
    expect(okReport.entryCount).toBe(2);
    expect(chain[1].previousHash).toBe(chain[0].entryHash);

    const tampered = simulateWorkbenchChainTamper(chain);
    const badReport = await verifyWorkbenchChain(tampered);
    expect(badReport.isValid).toBe(false);
    expect(badReport.brokenSequences).toContain(1);
  });
});
