import {
  GENESIS_HASH,
  canonicalSerialize,
  computeSha256,
} from "@/lib/crypto-ledger";
import type {
  DecisionLockReceipt,
  WorkbenchChainEntry,
  WorkbenchChainReport,
} from "@/types/launchgate";

export const WORKBENCH_CHAIN_STORAGE_KEY = "launchgate.workbench_chain.v1";

async function hashChainEntry(params: {
  sequence: number;
  auditId: string;
  lockedAt: string;
  clearanceLevel: WorkbenchChainEntry["clearanceLevel"];
  previousHash: string;
  receiptHash: string;
}): Promise<string> {
  return computeSha256(canonicalSerialize(params));
}

export async function appendWorkbenchChainEntry(
  existing: WorkbenchChainEntry[],
  receipt: DecisionLockReceipt,
): Promise<WorkbenchChainEntry[]> {
  const sequence = existing.length;
  const previousHash =
    sequence === 0 ? GENESIS_HASH : existing[sequence - 1].entryHash;
  const clearanceLevel = receipt.payload.adjudicatedFindings.some(
    (f) => f.status === "BLOCKER_COUNSEL_REQUIRED",
  )
    ? "CONDITIONAL_COUNSEL_HOLD"
    : receipt.payload.adjudicatedFindings.some(
          (f) => f.status === "OVERRIDDEN_RISK_ACCEPTED",
        )
      ? "CLEARED_WITH_RISK_ACCEPTANCE"
      : "CLEARED";

  const entryHash = await hashChainEntry({
    sequence,
    auditId: receipt.payload.auditId,
    lockedAt: receipt.payload.lockedAt,
    clearanceLevel,
    previousHash,
    receiptHash: receipt.sha256,
  });

  const entry: WorkbenchChainEntry = {
    sequence,
    auditId: receipt.payload.auditId,
    lockedAt: receipt.payload.lockedAt,
    clearanceLevel,
    targetMarkets: [...receipt.payload.targetMarkets],
    approvedCopyPreview: receipt.payload.approvedCopy.slice(0, 140),
    previousHash,
    receiptHash: receipt.sha256,
    entryHash,
    receipt,
  };

  return [...existing, entry];
}

export async function verifyWorkbenchChain(
  entries: WorkbenchChainEntry[],
): Promise<WorkbenchChainReport> {
  const brokenSequences: number[] = [];

  for (let i = 0; i < entries.length; i += 1) {
    const entry = entries[i];
    const expectedPrev = i === 0 ? GENESIS_HASH : entries[i - 1].entryHash;

    const recomputedReceiptHash = await computeSha256(
      canonicalSerialize(entry.receipt.payload),
    );
    const recomputedEntryHash = await hashChainEntry({
      sequence: entry.sequence,
      auditId: entry.auditId,
      lockedAt: entry.lockedAt,
      clearanceLevel: entry.clearanceLevel,
      previousHash: entry.previousHash,
      receiptHash: entry.receiptHash,
    });

    if (
      entry.previousHash !== expectedPrev ||
      entry.receiptHash !== recomputedReceiptHash ||
      entry.entryHash !== recomputedEntryHash
    ) {
      brokenSequences.push(entry.sequence);
    }
  }

  return {
    isValid: brokenSequences.length === 0,
    checkedAt: new Date().toISOString(),
    entryCount: entries.length,
    headHash:
      entries.length > 0 ? entries[entries.length - 1].entryHash : GENESIS_HASH,
    brokenSequences,
    reason:
      brokenSequences.length > 0
        ? `Chain integrity mismatch at block(s): ${brokenSequences.map((s) => `#${s}`).join(", ")}`
        : undefined,
  };
}

export function simulateWorkbenchChainTamper(
  entries: WorkbenchChainEntry[],
): WorkbenchChainEntry[] {
  if (entries.length === 0) return entries;
  const lastIndex = entries.length - 1;
  return entries.map((entry, idx) => {
    if (idx !== lastIndex) return entry;
    return {
      ...entry,
      approvedCopyPreview: `${entry.approvedCopyPreview} [TAMPERED]`,
      receipt: {
        ...entry.receipt,
        payload: {
          ...entry.receipt.payload,
          approvedCopy: `${entry.receipt.payload.approvedCopy}\n[TAMPERED_AFTER_SIGN_OFF]`,
        },
      },
    };
  });
}

function isValidChainEntry(candidate: unknown): candidate is WorkbenchChainEntry {
  if (candidate === null || typeof candidate !== "object") return false;
  const item = candidate as Partial<WorkbenchChainEntry>;
  return (
    typeof item.sequence === "number" &&
    typeof item.auditId === "string" &&
    typeof item.previousHash === "string" &&
    typeof item.receiptHash === "string" &&
    typeof item.entryHash === "string" &&
    item.receipt !== null &&
    typeof item.receipt === "object"
  );
}

export function loadWorkbenchChain(): WorkbenchChainEntry[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(WORKBENCH_CHAIN_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isValidChainEntry);
  } catch {
    return [];
  }
}

export function saveWorkbenchChain(entries: WorkbenchChainEntry[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      WORKBENCH_CHAIN_STORAGE_KEY,
      JSON.stringify(entries),
    );
  } catch {
    return;
  }
}

export function clearWorkbenchChain(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(WORKBENCH_CHAIN_STORAGE_KEY);
  } catch {
    return;
  }
}
