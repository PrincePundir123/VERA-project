# LaunchGate — System Architecture & Cryptographic Compliance Specification

## 1. Architectural Principles

LaunchGate enforces a **Deterministic-First, Human-Gated, Tamper-Evident** pre-launch compliance architecture across European Union, United Kingdom, and United States jurisdictions:

1. **Zero-LLM Deterministic Pre-Flight:** Every launch specification and marketing/product payload passes through synchronous, pure-TypeScript EU/UK/US rule evaluation before any generative model is ever invoked.
2. **Mandatory Human-Judgment Pause Gate:** Any critical, high-risk, or ambiguous violation halts clearance in `PENDING_HUMAN_REVIEW`, requiring explicit operator sign-off (`APPROVE`, `REJECT`, or `OVERRIDE` with documented rationale).
3. **SHA-256 Hash-Chained Audit Ledger:** Every evaluation and human decision is hashed using canonical JSON serialization via native Web Crypto (`crypto.subtle.digest('SHA-256', ...)`) and linked to the preceding record's `recordHash` (`GENESIS_HASH` for sequence `0`).
4. **One-Click Integrity Verification:** Any manual state mutation to an evaluation payload, gate status, or human decision breaks hash linkage and is surfaced immediately by the verifier.

---

## 2. Folder Structure

```text
src/
├── app/
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   └── compliance/
│       ├── AuditLedgerPanel.tsx
│       ├── ComplianceTopBar.tsx
│       ├── GatePipelinePanel.tsx
│       ├── LaunchSpecInspector.tsx
│       └── ToastStack.tsx
├── data/
│   └── compliance-presets.ts
├── lib/
│   ├── __tests__/
│   │   ├── crypto-ledger.test.ts
│   │   └── deterministic-rules.test.ts
│   ├── crypto-ledger.ts
│   └── deterministic-rules.ts
└── types/
    └── compliance.ts
```

---

## 3. Core TypeScript Interfaces

Defined in `src/types/compliance.ts`:

```ts
export type Jurisdiction = "EU" | "UK" | "US";
export type DataResidencyRegion =
  | "EU_FRANKFURT"
  | "UK_LONDON"
  | "US_EAST"
  | "GLOBAL_UNSPECIFIED";
export type RuleSeverity = "CRITICAL" | "HIGH" | "MEDIUM";
export type GateStatus = "CLEARED" | "PENDING_HUMAN_REVIEW" | "BLOCKED";

export interface ComplianceCheckInput {
  id: string;
  assetName: string;
  releaseStage: "PRE_LAUNCH" | "STAGING" | "PRODUCTION_CHANGE";
  jurisdictions: Jurisdiction[];
  dataResidency: DataResidencyRegion;
  payloadText: string;
  containsPii: boolean;
  trainsAiModels: boolean;
  collectsHealthData: boolean;
  financialReturnClaims: boolean;
  hasDpaAndBaa: boolean;
  hasPrivacyNotice: boolean;
}

export interface RuleViolation {
  ruleId: string;
  jurisdiction: Jurisdiction;
  framework: string;
  title: string;
  severity: RuleSeverity;
  matchedExcerpt: string;
  reason: string;
  remediation: string;
  weight: number;
}

export interface HumanGateDecision {
  action: "APPROVE" | "REJECT" | "OVERRIDE";
  operatorName: string;
  rationale: string;
  decidedAt: string;
  targetEvaluationId: string;
}

export interface AuditRecord {
  id: string;
  sequence: number;
  timestamp: string;
  eventType: "EVALUATION" | "HUMAN_DECISION" | "HUMAN_OVERRIDE";
  assetName: string;
  jurisdictions: Jurisdiction[];
  gateStatus: GateStatus;
  riskScore: number;
  previousHash: string;
  payloadHash: string;
  recordHash: string;
  input: ComplianceCheckInput;
  evaluation: DeterministicEvaluationResult;
  humanDecision?: HumanGateDecision;
}
```

---

## 4. Deterministic EU / UK / US Compliance Ruleset

| Rule ID | Jurisdiction | Framework | Severity | Trigger & Statutory Basis |
|---|---|---|---|---|
| `EU-GDPR-01` | EU | GDPR Ch. V (Arts. 44–49) | CRITICAL | EU selected with `containsPii` and non-EEA residency (`US_EAST` or `GLOBAL_UNSPECIFIED`) without active DPA/SCC safeguards. |
| `EU-GDPR-02` | EU | GDPR Art. 7 & ePrivacy Art. 13 | CRITICAL | Pre-checked consent (`[x]`, `checked by default`, `pre-checked`) or bundled promotional opt-in. |
| `EU-GDPR-03` | EU | GDPR Arts. 5, 6, 13, 17 | CRITICAL | `trainsAiModels` or payload clauses training foundation models on customer/workspace PII. |
| `EU-GDPR-04` | EU | GDPR Arts. 12 & 13 | HIGH | Missing point-of-collection privacy notice (`!hasPrivacyNotice`) on EU data-collecting asset. |
| `EU-GDPR-05` | EU | GDPR Art. 5(1)(f) & Art. 32 | HIGH | Raw IBAN, passport, or unmasked email PII detected directly inside marketing/release payload. |
| `UK-DPA-01` | UK | UK GDPR / DPA 2018 (IDTA) | CRITICAL | UK selected with `containsPii` and non-UK/non-EEA residency without UK IDTA/DPA safeguards. |
| `UK-DPA-02` | UK | UK PECR Reg. 22 & UK GDPR Art. 7 | HIGH | Unconsented direct electronic marketing or pre-ticked opt-in targeting UK individuals. |
| `UK-DMCC-01` | UK | UK DMCC Act 2024 / CMA OCA | CRITICAL | Hidden auto-renewal trial traps (`£0/€0/$0 due now*`), fake countdown timers, or asymmetric cancellation (`email/call to cancel`). |
| `UK-ASA-01` | UK | UK ASA CAP Code Sec. 3 & 11 | HIGH | Unsubstantiated `#1` claims, guaranteed ROI, or unqualified `100% Eco-Friendly / Climate Neutral` copy. |
| `US-FTC-01` | US | FTC Act Section 5 (15 U.S.C. § 45) | CRITICAL | Absolute performance guarantees (`Guaranteed 10x ROI`, `guaranteed cure`, `risk-free`) or deceptive scarcity timers. |
| `US-FTC-02` | US | FTC 16 CFR Part 255 & ROSCA | HIGH | Undisclosed paid/gifted creator endorsements (`@handle`, `ambassador`, omitted `#Ad`) or negative-option billing traps. |
| `US-HIPAA-01` | US | HIPAA Privacy Rule (45 CFR § 164.514) | CRITICAL | Protected Health Information (PHI) identifiers (`SSN`, `MRN`, patient diagnosis/prescription paired with patient name) inside GTM copy. |
| `US-HIPAA-02` | US | HIPAA §§ 164.502 / 164.508 | CRITICAL | `collectsHealthData` enabled without active BAA/authorization (`!hasDpaAndBaa`). |
| `US-SEC-01` | US | SEC Rule 206(4)-1 & Exchange Act 10b-5 | CRITICAL | `financialReturnClaims` or payload promising guaranteed APY, risk-free yields, or promissory investment returns. |
| `US-SEC-02` | US | SEC Marketing Rule (Substantiation & Risk) | HIGH | Quantitative investment/yield projections (`APY`, `projected return`) lacking clear capital-at-risk disclosure. |

---

## 5. SHA-256 Hash-Chaining Specification

### 5.1 Genesis Anchor
The first record (`sequence === 0`) sets:
```text
previousHash = "0000000000000000000000000000000000000000000000000000000000000000"
```

### 5.2 Canonical Serialization
All objects are serialized recursively with keys sorted lexicographically (`canonicalSerialize`), omitting `undefined` properties so hashing is 100% deterministic across browsers and Node.js runtimes.

### 5.3 Two-Stage Record Digest
For each `AuditRecord`:

```text
payloadHash = SHA-256(canonicalSerialize({
  input,
  evaluation,
  humanDecision: humanDecision ?? null
}))

recordHash = SHA-256(canonicalSerialize({
  id,
  sequence,
  timestamp,
  eventType,
  assetName,
  jurisdictions,
  gateStatus,
  riskScore,
  previousHash,
  payloadHash
}))
```

### 5.4 Integrity Verification Invariants
`verifyAuditChain(records)` scans records `0 .. n-1` and verifies all three invariants per record:
1. **Linkage:** `record[i].previousHash === (i === 0 ? GENESIS_HASH : record[i - 1].recordHash)`.
2. **Payload Integrity:** Recomputed `payloadHash === record[i].payloadHash`.
3. **Header & Chain Integrity:** Recomputed `recordHash === record[i].recordHash`.

Any mismatch produces an explicit `ChainVerificationIssue` identifying the corrupted `sequence`, `recordId`, and failure type (`CHAIN_LINK_BROKEN`, `PAYLOAD_HASH_MISMATCH`, or `RECORD_HASH_MISMATCH`).
