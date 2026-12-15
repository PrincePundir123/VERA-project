import type {
  AuditEventType,
  AuditRecord,
  ChainVerificationIssue,
  ChainVerificationReport,
  ComplianceCheckInput,
  DeterministicEvaluationResult,
  GateStatus,
  HumanGateDecision,
} from "@/types/compliance";

export const GENESIS_HASH = "0".repeat(64);
export const LEDGER_STORAGE_KEY = "launchgate.audit_ledger.v1";

function sortKeysRecursively(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map((item) => sortKeysRecursively(item));
  }
  if (value !== null && typeof value === "object") {
    const obj = value as Record<string, unknown>;
    const sorted: Record<string, unknown> = {};
    for (const key of Object.keys(obj).sort()) {
      const prop = obj[key];
      if (prop !== undefined) {
        sorted[key] = sortKeysRecursively(prop);
      }
    }
    return sorted;
  }
  return value;
}

export function canonicalSerialize(value: unknown): string {
  return JSON.stringify(sortKeysRecursively(value));
}

export async function withTimeout<T>(
  promise: Promise<T>,
  timeoutMs: number,
  operationName: string,
): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      promise,
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => {
          reject(
            new Error(
              `${operationName} timed out after ${timeoutMs}ms.`,
            ),
          );
        }, timeoutMs);
      }),
    ]);
  } finally {
    if (timer !== undefined) {
      clearTimeout(timer);
    }
  }
}

export async function computeSha256(input: string): Promise<string> {
  const cryptoApi = globalThis.crypto;
  if (!cryptoApi?.subtle) {
    throw new Error("Web Crypto API subtle.digest is unavailable.");
  }
  const encoded = new TextEncoder().encode(input);
  const digest = await cryptoApi.subtle.digest("SHA-256", encoded);
  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

async function hashPayload(params: {
  input: ComplianceCheckInput;
  evaluation: DeterministicEvaluationResult;
  humanDecision?: HumanGateDecision;
}): Promise<string> {
  return computeSha256(
    canonicalSerialize({
      input: params.input,
      evaluation: params.evaluation,
      humanDecision: params.humanDecision ?? null,
    }),
  );
}

async function hashRecordHeader(params: {
  id: string;
  sequence: number;
  timestamp: string;
  eventType: AuditEventType;
  assetName: string;
  jurisdictions: ComplianceCheckInput["jurisdictions"];
  gateStatus: GateStatus;
  riskScore: number;
  previousHash: string;
  payloadHash: string;
}): Promise<string> {
  return computeSha256(canonicalSerialize(params));
}

export async function appendAuditRecord(
  existingChain: AuditRecord[],
  params: {
    eventType: AuditEventType;
    input: ComplianceCheckInput;
    evaluation: DeterministicEvaluationResult;
    gateStatus: GateStatus;
    humanDecision?: HumanGateDecision;
  },
): Promise<AuditRecord[]> {
  const sequence = existingChain.length;
  const previousHash =
    sequence === 0 ? GENESIS_HASH : existingChain[sequence - 1].recordHash;
  const timestamp = new Date().toISOString();
  const id = `rec-${String(sequence + 1).padStart(3, "0")}-${Math.random()
    .toString(36)
    .slice(2, 7)}`;

  const payloadHash = await hashPayload({
    input: params.input,
    evaluation: params.evaluation,
    humanDecision: params.humanDecision,
  });

  const recordHash = await hashRecordHeader({
    id,
    sequence,
    timestamp,
    eventType: params.eventType,
    assetName: params.input.assetName,
    jurisdictions: params.input.jurisdictions,
    gateStatus: params.gateStatus,
    riskScore: params.evaluation.riskScore,
    previousHash,
    payloadHash,
  });

  const clonedInput = JSON.parse(
    JSON.stringify(params.input),
  ) as ComplianceCheckInput;
  const clonedEvaluation = JSON.parse(
    JSON.stringify(params.evaluation),
  ) as DeterministicEvaluationResult;
  const clonedDecision = params.humanDecision
    ? (JSON.parse(JSON.stringify(params.humanDecision)) as HumanGateDecision)
    : undefined;

  const newRecord: AuditRecord = {
    id,
    sequence,
    timestamp,
    eventType: params.eventType,
    assetName: clonedInput.assetName,
    jurisdictions: [...clonedInput.jurisdictions],
    gateStatus: params.gateStatus,
    riskScore: clonedEvaluation.riskScore,
    previousHash,
    payloadHash,
    recordHash,
    input: clonedInput,
    evaluation: clonedEvaluation,
    humanDecision: clonedDecision,
  };

  return [...existingChain, newRecord];
}

export async function verifyAuditChain(
  records: AuditRecord[],
): Promise<ChainVerificationReport> {
  const issues: ChainVerificationIssue[] = [];

  for (let i = 0; i < records.length; i += 1) {
    const record = records[i];
    const expectedPrev = i === 0 ? GENESIS_HASH : records[i - 1].recordHash;

    if (record.previousHash !== expectedPrev) {
      issues.push({
        sequence: record.sequence,
        recordId: record.id,
        issueType: "CHAIN_LINK_BROKEN",
        message: `Block #${record.sequence} previousHash does not match ${
          i === 0 ? "GENESIS_HASH" : `block #${i - 1} recordHash`
        }.`,
      });
    }

    const expectedPayloadHash = await hashPayload({
      input: record.input,
      evaluation: record.evaluation,
      humanDecision: record.humanDecision,
    });

    if (record.payloadHash !== expectedPayloadHash) {
      issues.push({
        sequence: record.sequence,
        recordId: record.id,
        issueType: "PAYLOAD_HASH_MISMATCH",
        message: `Block #${record.sequence} payload digest mismatch — evaluation or input payload was altered after signing.`,
      });
    }

    const expectedRecordHash = await hashRecordHeader({
      id: record.id,
      sequence: record.sequence,
      timestamp: record.timestamp,
      eventType: record.eventType,
      assetName: record.assetName,
      jurisdictions: record.jurisdictions,
      gateStatus: record.gateStatus,
      riskScore: record.riskScore,
      previousHash: record.previousHash,
      payloadHash: record.payloadHash,
    });

    if (record.recordHash !== expectedRecordHash) {
      issues.push({
        sequence: record.sequence,
        recordId: record.id,
        issueType: "RECORD_HASH_MISMATCH",
        message: `Block #${record.sequence} header recordHash mismatch — gate status, score, or metadata was modified.`,
      });
    }
  }

  return {
    isValid: issues.length === 0,
    checkedAt: new Date().toISOString(),
    recordCount: records.length,
    headHash:
      records.length > 0 ? records[records.length - 1].recordHash : GENESIS_HASH,
    issues,
  };
}

export function simulateRecordTamper(
  records: AuditRecord[],
  targetIndex?: number,
): AuditRecord[] {
  if (records.length === 0) return records;
  const idx =
    targetIndex !== undefined && targetIndex >= 0 && targetIndex < records.length
      ? targetIndex
      : records.length - 1;

  return records.map((record, i) => {
    if (i !== idx) return record;
    const tamperedStatus: GateStatus =
      record.gateStatus === "CLEARED" ? "BLOCKED" : "CLEARED";
    return {
      ...record,
      gateStatus: tamperedStatus,
      riskScore: record.riskScore === 0 ? 12 : 0,
      input: {
        ...record.input,
        payloadText: `${record.input.payloadText}\n[TAMPERED_POST_SIGN_OFF]`,
      },
    };
  });
}

function isValidAuditRecord(candidate: unknown): candidate is AuditRecord {
  if (candidate === null || typeof candidate !== "object") return false;
  const rec = candidate as Partial<AuditRecord>;
  return (
    typeof rec.id === "string" &&
    typeof rec.sequence === "number" &&
    typeof rec.timestamp === "string" &&
    typeof rec.previousHash === "string" &&
    typeof rec.payloadHash === "string" &&
    typeof rec.recordHash === "string" &&
    typeof rec.assetName === "string" &&
    Array.isArray(rec.jurisdictions) &&
    rec.input !== null &&
    typeof rec.input === "object" &&
    typeof rec.input.payloadText === "string" &&
    rec.evaluation !== null &&
    typeof rec.evaluation === "object" &&
    Array.isArray(rec.evaluation.violations)
  );
}

export function loadLedgerWithDiagnostics(): {
  records: AuditRecord[];
  recoveredFromCorruption: boolean;
} {
  if (typeof window === "undefined") {
    return { records: [], recoveredFromCorruption: false };
  }
  try {
    const raw = window.localStorage.getItem(LEDGER_STORAGE_KEY);
    if (!raw) return { records: [], recoveredFromCorruption: false };
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return { records: [], recoveredFromCorruption: true };
    }
    const valid = parsed.filter(isValidAuditRecord);
    return {
      records: valid,
      recoveredFromCorruption: valid.length !== parsed.length,
    };
  } catch {
    return { records: [], recoveredFromCorruption: true };
  }
}

export function loadLedgerFromStorage(): AuditRecord[] {
  return loadLedgerWithDiagnostics().records;
}

export function saveLedgerToStorage(records: AuditRecord[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(LEDGER_STORAGE_KEY, JSON.stringify(records));
  } catch {
    return;
  }
}

export function clearLedgerStorage(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(LEDGER_STORAGE_KEY);
  } catch {
    return;
  }
}

export function exportAuditLedgerJson(
  records: AuditRecord[],
  chainReport: ChainVerificationReport,
): string {
  return JSON.stringify(
    {
      exportedAt: new Date().toISOString(),
      schema: "launchgate.sha256.ledger.v1",
      chainIntegrity: chainReport,
      records,
    },
    null,
    2,
  );
}
