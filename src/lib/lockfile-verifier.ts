import { z } from "zod";
import { sha256Hex } from "@/lib/crypto-lock";

const LockfileSchema = z
  .object({
    schema: z.literal("launchgate.ci-lock.v1"),
    auditId: z.string().min(1),
    sha256: z.string().regex(/^[a-f0-9]{64}$/),
    approvedCopySha256: z.string().optional(),
    clearanceLevel: z.string(),
    targetMarkets: z.array(z.string()),
    lockedAt: z.string(),
  })
  .passthrough();

export interface LockfileVerificationResult {
  status: "VALID" | "COPY_MISMATCH" | "NO_COPY_SEAL" | "INVALID_LOCKFILE";
  message: string;
  auditId?: string;
  clearanceLevel?: string;
  targetMarkets?: string[];
  lockedAt?: string;
  receiptSha256?: string;
  expectedCopyHash?: string;
  computedCopyHash?: string;
  checkedAt: string;
}

export async function verifyLaunchLockfile(
  lockfileText: string,
  launchCopy: string,
): Promise<LockfileVerificationResult> {
  const checkedAt = new Date().toISOString();
  let parsedJson: unknown;

  try {
    parsedJson = JSON.parse(lockfileText);
  } catch {
    return {
      status: "INVALID_LOCKFILE",
      message: "Lockfile is not valid JSON.",
      checkedAt,
    };
  }

  const parsed = LockfileSchema.safeParse(parsedJson);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    const path = firstIssue?.path.join(".") || "lockfile";
    const issueMessage = firstIssue?.message ?? "Invalid lockfile schema.";
    return {
      status: "INVALID_LOCKFILE",
      message: `${path}: ${issueMessage}`,
      checkedAt,
    };
  }

  const data = parsed.data;
  const baseMeta = {
    auditId: data.auditId,
    clearanceLevel: data.clearanceLevel,
    targetMarkets: data.targetMarkets,
    lockedAt: data.lockedAt,
    receiptSha256: data.sha256,
    checkedAt,
  };

  const expected = data.approvedCopySha256?.trim().toLowerCase();
  if (!expected || !/^[a-f0-9]{64}$/.test(expected)) {
    return {
      ...baseMeta,
      status: "NO_COPY_SEAL",
      message:
        "Lockfile has no approvedCopySha256 copy seal; regenerate it from the CI Lock panel.",
    };
  }

  const normalized = launchCopy.replace(/\r\n/g, "\n");
  const computed = await sha256Hex(normalized);

  if (computed === expected) {
    return {
      ...baseMeta,
      status: "VALID",
      message:
        "SHA-256 copy digest matches approvedCopySha256 in .launchgate.json.",
      expectedCopyHash: expected,
      computedCopyHash: computed,
    };
  }

  const trimmedComputed = await sha256Hex(normalized.trimEnd());
  const suffix =
    trimmedComputed === expected
      ? " (differs only by trailing whitespace/newline)"
      : "";

  return {
    ...baseMeta,
    status: "COPY_MISMATCH",
    message: `SHA-256 digest mismatch — launch copy differs from the signed .launchgate.json seal${suffix}.`,
    expectedCopyHash: expected,
    computedCopyHash: computed,
  };
}
