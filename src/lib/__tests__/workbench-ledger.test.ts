import { describe, expect, it } from "vitest";
import { GENESIS_HASH } from "@/lib/crypto-ledger";
import { createDecisionLock } from "@/lib/crypto-lock";
import {
  appendWorkbenchChainEntry,
  simulateWorkbenchChainTamper,
  verifyWorkbenchChain,
} from "@/lib/workbench-ledger";
import type { DecisionLockPayload, WorkbenchChainEntry } from "@/types/launchgate";

function createTestPayload(
  auditId: string,
  status: DecisionLockPayload["adjudicatedFindings"][number]["status"] = "APPROVED_REVISION",
): DecisionLockPayload {
  return {
    auditId,
    approvedCopy: `Launch copy for ${auditId}: explicit opt-in checkbox (unchecked by default).`,
    targetMarkets: ["EU", "US"],
    adjudicatedFindings: [
      {
        findingId: "R01",
        title: "Pre-checked marketing consent checkbox",
        severity: "CRITICAL",
        primaryArticleId: "GDPR-Art7",
        verbatimQuote: "[x] Yes, subscribe me to updates",
        status,
        revisedText: "[ ] I would like to receive updates (optional)",
      },
    ],
    founderRationales: [
      {
        findingId: "R01",
        rationale: "Updated marketing checkbox to require explicit unchecked opt-in.",
        counselQuestions: [],
      },
    ],
    modelDisclosure: {
      mode: "GROQ_FREE",
      activeModelLabel: "Groq Free · openai/gpt-oss-120b",
      totalTokens: 7070,
      costUsd: 0,
    },
    lockedAt: "2026-12-18T10:00:00.000Z",
  };
}

describe("workbench hash-chain ledger", () => {
  it("verifies an empty chain anchored at GENESIS_HASH", async () => {
    const report = await verifyWorkbenchChain([]);
    expect(report.isValid).toBe(true);
    expect(report.entryCount).toBe(0);
    expect(report.headHash).toBe(GENESIS_HASH);
    expect(report.brokenSequences).toEqual([]);
  });

  it("chains multiple signed launches with sequential entry hashes", async () => {
    const receiptA = await createDecisionLock(createTestPayload("audit-1"));
    const chain1: WorkbenchChainEntry[] = await appendWorkbenchChainEntry([], receiptA);
    expect(chain1).toHaveLength(1);
    expect(chain1[0].previousHash).toBe(GENESIS_HASH);
    expect(chain1[0].clearanceLevel).toBe("CLEARED");

    const receiptB = await createDecisionLock(
      createTestPayload("audit-2", "OVERRIDDEN_RISK_ACCEPTED"),
    );
    const chain2 = await appendWorkbenchChainEntry(chain1, receiptB);
    expect(chain2).toHaveLength(2);
    expect(chain2[1].previousHash).toBe(chain1[0].entryHash);
    expect(chain2[1].clearanceLevel).toBe("CLEARED_WITH_RISK_ACCEPTANCE");

    const report = await verifyWorkbenchChain(chain2);
    expect(report.isValid).toBe(true);
    expect(report.entryCount).toBe(2);
    expect(report.headHash).toBe(chain2[1].entryHash);
  });

  it("detects post-sign-off payload tampering inside the audit chain", async () => {
    const receipt = await createDecisionLock(createTestPayload("audit-tamper"));
    const chain = await appendWorkbenchChainEntry([], receipt);

    const tampered = simulateWorkbenchChainTamper(chain);
    const report = await verifyWorkbenchChain(tampered);

    expect(report.isValid).toBe(false);
    expect(report.brokenSequences).toContain(0);
    expect(report.reason).toContain("#0");
  });

  it("marks counsel blockers cleanly as CONDITIONAL_COUNSEL_HOLD", async () => {
    const receipt = await createDecisionLock(
      createTestPayload("audit-counsel", "BLOCKER_COUNSEL_REQUIRED"),
    );
    const chain = await appendWorkbenchChainEntry([], receipt);
    expect(chain[0].clearanceLevel).toBe("CONDITIONAL_COUNSEL_HOLD");
  });
});
