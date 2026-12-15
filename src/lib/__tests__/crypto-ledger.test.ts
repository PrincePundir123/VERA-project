import { describe, expect, it } from "vitest";
import { COMPLIANCE_PRESETS } from "@/data/compliance-presets";
import {
  GENESIS_HASH,
  appendAuditRecord,
  exportAuditLedgerJson,
  simulateRecordTamper,
  verifyAuditChain,
  withTimeout,
} from "@/lib/crypto-ledger";
import { evaluateComplianceRules } from "@/lib/deterministic-rules";
import type { AuditRecord, HumanGateDecision } from "@/types/compliance";

describe("Web Crypto SHA-256 hash-chained audit ledger", () => {
  it("chains evaluation and human-judgment records from genesis and verifies valid chain", async () => {
    const spec = COMPLIANCE_PRESETS[0].input;
    const evaluation = evaluateComplianceRules(spec);

    let chain: AuditRecord[] = [];
    chain = await appendAuditRecord(chain, {
      eventType: "EVALUATION",
      input: spec,
      evaluation,
      gateStatus: evaluation.gateStatus,
    });

    expect(chain).toHaveLength(1);
    expect(chain[0].previousHash).toBe(GENESIS_HASH);
    expect(chain[0].recordHash).toMatch(/^[0-9a-f]{64}$/);

    const decision: HumanGateDecision = {
      action: "OVERRIDE",
      operatorName: "Principal Founder",
      rationale: "Confirmed EU residency pinning and risk disclosure deployment.",
      decidedAt: "2026-12-15T15:00:00.000Z",
      targetEvaluationId: spec.id,
    };

    chain = await appendAuditRecord(chain, {
      eventType: "HUMAN_OVERRIDE",
      input: spec,
      evaluation: {
        ...evaluation,
        gateStatus: "CLEARED",
        requiresHumanReview: false,
      },
      gateStatus: "CLEARED",
      humanDecision: decision,
    });

    expect(chain).toHaveLength(2);
    expect(chain[1].previousHash).toBe(chain[0].recordHash);

    const report = await verifyAuditChain(chain);
    expect(report.isValid).toBe(true);
    expect(report.issues).toHaveLength(0);
    expect(report.headHash).toBe(chain[1].recordHash);
  });

  it("detects post-sign-off tampering via simulateRecordTamper", async () => {
    const spec = COMPLIANCE_PRESETS[1].input;
    const evaluation = evaluateComplianceRules(spec);

    let chain = await appendAuditRecord([], {
      eventType: "EVALUATION",
      input: spec,
      evaluation,
      gateStatus: evaluation.gateStatus,
    });

    chain = await appendAuditRecord(chain, {
      eventType: "HUMAN_DECISION",
      input: spec,
      evaluation: {
        ...evaluation,
        gateStatus: "BLOCKED",
        requiresHumanReview: false,
      },
      gateStatus: "BLOCKED",
      humanDecision: {
        action: "REJECT",
        operatorName: "Compliance Officer",
        rationale: "Blocked pending HIPAA PHI removal.",
        decidedAt: "2026-12-15T15:05:00.000Z",
        targetEvaluationId: spec.id,
      },
    });

    const tampered = simulateRecordTamper(chain);
    const report = await verifyAuditChain(tampered);

    expect(report.isValid).toBe(false);
    expect(report.issues.length).toBeGreaterThanOrEqual(2);
    expect(report.issues.map((i) => i.issueType)).toContain(
      "PAYLOAD_HASH_MISMATCH",
    );
    expect(report.issues.map((i) => i.issueType)).toContain(
      "RECORD_HASH_MISMATCH",
    );
  });

  it("detects broken chain linkage when an earlier block's recordHash is altered", async () => {
    const spec = COMPLIANCE_PRESETS[2].input;
    const evaluation = evaluateComplianceRules(spec);

    let chain = await appendAuditRecord([], {
      eventType: "EVALUATION",
      input: spec,
      evaluation,
      gateStatus: evaluation.gateStatus,
    });
    chain = await appendAuditRecord(chain, {
      eventType: "HUMAN_DECISION",
      input: spec,
      evaluation: {
        ...evaluation,
        gateStatus: "CLEARED",
        requiresHumanReview: false,
      },
      gateStatus: "CLEARED",
      humanDecision: {
        action: "APPROVE",
        operatorName: "Founder",
        rationale: "Approved after removing silent AI training clause.",
        decidedAt: "2026-12-15T15:10:00.000Z",
        targetEvaluationId: spec.id,
      },
    });

    const corrupted = chain.map((rec, idx) =>
      idx === 0 ? { ...rec, recordHash: "f".repeat(64) } : rec,
    );

    const report = await verifyAuditChain(corrupted);
    expect(report.isValid).toBe(false);
    expect(report.issues.map((i) => i.issueType)).toContain("CHAIN_LINK_BROKEN");
  });

  it("enforces timeout boundaries via withTimeout and exports valid ledger JSON", async () => {
    const slowPromise = new Promise<string>((resolve) => {
      setTimeout(() => resolve("late"), 120);
    });
    await expect(
      withTimeout(slowPromise, 15, "Slow crypto check"),
    ).rejects.toThrow("Slow crypto check timed out after 15ms.");

    const spec = COMPLIANCE_PRESETS[0].input;
    const evaluation = evaluateComplianceRules(spec);
    const chain = await appendAuditRecord([], {
      eventType: "EVALUATION",
      input: spec,
      evaluation,
      gateStatus: evaluation.gateStatus,
    });
    const report = await verifyAuditChain(chain);
    const exported = JSON.parse(exportAuditLedgerJson(chain, report)) as {
      schema: string;
      records: AuditRecord[];
      chainIntegrity: { isValid: boolean };
    };

    expect(exported.schema).toBe("launchgate.sha256.ledger.v1");
    expect(exported.chainIntegrity.isValid).toBe(true);
    expect(exported.records).toHaveLength(1);
  });
});
