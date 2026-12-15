import { describe, expect, it } from "vitest";
import { createDecisionLock, sha256Hex } from "@/lib/crypto-lock";
import { verifyLaunchLockfile } from "@/lib/lockfile-verifier";

async function buildSampleLockfile(approvedCopy: string, omitCopySeal = false) {
  const lockedAt = "2026-12-15T16:40:00.000Z";
  const receipt = await createDecisionLock({
    auditId: "lg-verify-test",
    approvedCopy,
    targetMarkets: ["EU", "IN"],
    adjudicatedFindings: [],
    founderRationales: [],
    modelDisclosure: {
      mode: "GROQ_FREE",
      activeModelLabel: "Groq Free · openai/gpt-oss-120b",
      totalTokens: 2400,
      costUsd: 0,
    },
    lockedAt,
  });

  const payload: Record<string, unknown> = {
    schema: "launchgate.ci-lock.v1",
    auditId: receipt.payload.auditId,
    sha256: receipt.sha256,
    clearanceLevel: "CLEARED",
    targetMarkets: receipt.payload.targetMarkets,
    lockedAt,
  };

  if (!omitCopySeal) {
    payload.approvedCopySha256 = await sha256Hex(
      approvedCopy.replace(/\r\n/g, "\n"),
    );
  }

  return JSON.stringify(payload, null, 2);
}

describe("verifyLaunchLockfile", () => {
  const cleanCopy =
    "LaunchGate India & EU Ready\nCancel anytime in 2 clicks.\nNo pre-checked opt-ins.";

  it("returns VALID when launch copy matches approvedCopySha256", async () => {
    const lockfile = await buildSampleLockfile(cleanCopy);
    const result = await verifyLaunchLockfile(lockfile, cleanCopy);

    expect(result.status).toBe("VALID");
    expect(result.auditId).toBe("lg-verify-test");
    expect(result.clearanceLevel).toBe("CLEARED");
    expect(result.expectedCopyHash).toBe(result.computedCopyHash);
  });

  it("returns COPY_MISMATCH when a single character in launch copy changes", async () => {
    const lockfile = await buildSampleLockfile(cleanCopy);
    const editedCopy = cleanCopy.replace("2 clicks", "3 clicks");
    const result = await verifyLaunchLockfile(lockfile, editedCopy);

    expect(result.status).toBe("COPY_MISMATCH");
    expect(result.computedCopyHash).toBeDefined();
    expect(result.expectedCopyHash).toBeDefined();
    expect(result.computedCopyHash).not.toBe(result.expectedCopyHash);
  });

  it("normalizes CRLF line endings and returns VALID", async () => {
    const lockfile = await buildSampleLockfile(cleanCopy);
    const crlfCopy = cleanCopy.replace(/\n/g, "\r\n");
    const result = await verifyLaunchLockfile(lockfile, crlfCopy);

    expect(result.status).toBe("VALID");
  });

  it("returns INVALID_LOCKFILE on malformed JSON", async () => {
    const result = await verifyLaunchLockfile("{ invalid json", cleanCopy);

    expect(result.status).toBe("INVALID_LOCKFILE");
  });

  it("returns NO_COPY_SEAL when approvedCopySha256 is omitted", async () => {
    const lockfile = await buildSampleLockfile(cleanCopy, true);
    const result = await verifyLaunchLockfile(lockfile, cleanCopy);

    expect(result.status).toBe("NO_COPY_SEAL");
    expect(result.auditId).toBe("lg-verify-test");
  });
});
