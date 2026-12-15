import type {
  DecisionLockPayload,
  DecisionLockReceipt,
  TamperVerificationResult,
} from "@/types/launchgate";

function sortKeysRecursively(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map((item) => sortKeysRecursively(item));
  }
  if (value !== null && typeof value === "object") {
    const record = value as Record<string, unknown>;
    const sorted: Record<string, unknown> = {};
    for (const key of Object.keys(record).sort()) {
      const val = record[key];
      if (val !== undefined) {
        sorted[key] = sortKeysRecursively(val);
      }
    }
    return sorted;
  }
  return value;
}

export function canonicalStringify(value: unknown): string {
  return JSON.stringify(sortKeysRecursively(value));
}

export async function sha256Hex(input: string): Promise<string> {
  const cryptoApi = globalThis.crypto;
  if (!cryptoApi?.subtle) {
    throw new Error(
      "Web Crypto subtle.digest is unavailable in this runtime environment.",
    );
  }
  const bytes = new TextEncoder().encode(input);
  const digestBuffer = await cryptoApi.subtle.digest("SHA-256", bytes);
  const digestArray = Array.from(new Uint8Array(digestBuffer));
  return digestArray.map((b) => b.toString(16).padStart(2, "0")).join("");
}

export async function createDecisionLock(
  payload: DecisionLockPayload,
): Promise<DecisionLockReceipt> {
  const canonical = canonicalStringify(payload);
  const sha256 = await sha256Hex(canonical);
  return {
    sha256,
    canonicalByteLength: new TextEncoder().encode(canonical).byteLength,
    payload,
  };
}

export async function verifyDecisionLock(
  payload: DecisionLockPayload,
  expectedHash: string,
): Promise<TamperVerificationResult> {
  const canonical = canonicalStringify(payload);
  const computedHash = await sha256Hex(canonical);
  const normalizedExpected = expectedHash.trim().toLowerCase();

  return {
    isValid: computedHash === normalizedExpected,
    computedHash,
    expectedHash: normalizedExpected,
    checkedAt: new Date().toISOString(),
  };
}
