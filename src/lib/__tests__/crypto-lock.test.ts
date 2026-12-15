import { describe, expect, it } from "vitest";
import {
  canonicalStringify,
  createDecisionLock,
  verifyDecisionLock,
} from "@/lib/crypto-lock";
import type { DecisionLockPayload } from "@/types/launchgate";

function makeSamplePayload(): DecisionLockPayload {
  return {
    auditId: "lg-test-001",
    approvedCopy:
      "Cut outbound research time by up to 60% in 14 days.\n[ ] Optional email updates.",
    targetMarkets: ["EU", "US"],
    adjudicatedFindings: [
      {
        findingId: "finding-1",
        title: "Invalid Pre-Checked Marketing Consent Checkbox",
        severity: "CRITICAL",
        primaryArticleId: "GDPR-Art7",
        verbatimQuote: "[x] Yes, subscribe me (pre-checked)",
        status: "APPROVED_REVISION",
        revisedText: "[ ] Optional email updates.",
      },
    ],
    founderRationales: [
      {
        findingId: "finding-1",
        rationale: "Unchecked by default prior to production deploy.",
        counselQuestions: [],
      },
    ],
    modelDisclosure: {
      mode: "GROQ_FREE",
      activeModelLabel: "Groq Free · llama-3.3-70b-versatile",
      totalTokens: 1850,
      costUsd: 0,
    },
    lockedAt: "2026-12-15T12:00:00.000Z",
  };
}

describe("Web Crypto SHA-256 Decision Lock", () => {
  it("produces deterministic canonical JSON regardless of key insertion order", () => {
    const a = canonicalStringify({ b: 2, a: { y: 10, x: 5 } });
    const b = canonicalStringify({ a: { x: 5, y: 10 }, b: 2 });
    expect(a).toBe(b);
  });

  it("produces deterministic SHA-256 digest and verifies unchanged payload as valid", async () => {
    const payload = makeSamplePayload();
    const lock1 = await createDecisionLock(payload);
    const lock2 = await createDecisionLock(payload);

    expect(lock1.sha256).toMatch(/^[0-9a-f]{64}$/);
    expect(lock1.sha256).toBe(lock2.sha256);

    const verified = await verifyDecisionLock(payload, lock1.sha256);
    expect(verified.isValid).toBe(true);
    expect(verified.computedHash).toBe(lock1.sha256);
  });

  it("immediately invalidates approval when a single character in approvedCopy is modified", async () => {
    const payload = makeSamplePayload();
    const receipt = await createDecisionLock(payload);

    // Modify 1 single character: "60%" -> "61%"
    const tamperedPayload: DecisionLockPayload = {
      ...payload,
      approvedCopy: payload.approvedCopy.replace("60%", "61%"),
    };

    const verification = await verifyDecisionLock(
      tamperedPayload,
      receipt.sha256,
    );
    expect(verification.isValid).toBe(false);
    expect(verification.computedHash).not.toBe(receipt.sha256);
  });
});
