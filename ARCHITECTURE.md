# LaunchGate — Production Architecture & Cryptographic Specification

## 1. Architectural Principles

LaunchGate enforces a **Deterministic-First, Grounded Multi-Agent, Human-Gated, Cryptographically Sealed** pre-launch GTM compliance workflow across **5 target markets**: **EU**, **France / EU Marketing**, **UK**, **US**, and **India**:

1. **Zero-Token Deterministic Pre-Flight (`src/lib/deterministic-scanner.ts`):** High-confidence compliance traps (pre-checked marketing consent, silent AI training clauses, guaranteed ROI/yield claims, HIPAA PHI exposure, fake scarcity timers, greenwashing, undisclosed creator quotes, asymmetric cancellation, and India CCPA basket sneaking / drip pricing) are caught synchronously before any LLM runs.
2. **Domain-Aware BM25 Legal Retrieval (`src/lib/retriever.ts`):** Retrieves strictly jurisdiction-filtered citations from **43 real statutory articles** (`src/data/legal-corpus.json`, including 8 Indian statutes) and **22 real enforcement precedents** (`src/data/enforcement-cases.json`, including 4 Indian cases), dampening unrelated AI articles on non-AI copy and boosting climate/fintech statutes when relevant terms appear.
3. **4-Agent Equal Access Pipeline (`src/lib/agents/`):** Runs on `$0.00` free-tier open-weight models (**Groq Free Tier** `openai/gpt-oss-120b` / `openai/gpt-oss-20b` with fallback chains through `qwen/qwen3.8-27b`, `llama-3.3-70b-versatile` / `llama-3.1-8b-instant`, optional **Google AI Studio Free Tier** `gemini-3.5-flash-lite` / `gemini-2.5-flash`, and automatic **Offline Grounded Mode** `deterministic-grounded-v1`), validated by strict Zod schemas.
4. **Mandatory Human-Judgment Pause Gate (`src/lib/gate-policy.ts` & `src/lib/agents/adjudicator.ts`):** Physically blocks signing and export (`0 / N Risks Adjudicated`) until the founder resolves every finding via inline revision, adversarial defense debate (where Agent 3 pushes back on weak excuses), or escalation to legal counsel.
5. **Web Crypto SHA-256 Lock, CI Gate & Chained Audit History (`src/lib/crypto-lock.ts`, `src/lib/workbench-ledger.ts`, `src/lib/lockfile-verifier.ts`):** Signs canonical JSON payloads and approved copy digests (`approvedCopySha256`), detects 1-character post-approval tampering live, exports `.launchgate.json` + `launch-copy.txt` + `verify-launchgate.yml` (GitHub Action), supports offline independent lockfile verification, and chains signed launches in a tamper-evident ledger.

---

## 2. Pipeline Data Flow

```text
Input (4 Presets / Paste Copy / SSRF-Safe Live URL Scraper + 3 Sample Chips)
  │
  ▼
Stage 1 · Deterministic Scanner (0 tokens, <5ms) + HTML DOM Signal Parser
  │
  ▼
Stage 2 · Domain-Aware BM25 Retriever (43 Statutes · 22 Enforcement Cases)
  │
  ▼
Stage 3 · Agent 1: Claim Extractor (openai/gpt-oss-20b · Zod structured JSON)
  │
  ▼
Stage 4 · Agent 2: Adversarial Red-Team Auditor (openai/gpt-oss-120b · 5 Regulator Personas)
  │         Outputs: Findings + Counter-Evidence Ambiguity Questions + Cleared Safeguards
  ▼
Stage 5 · MANDATORY HUMAN PAUSE GATE (Sign & Export Physically Locked)
  │         • Revise & Accept Fix (inline editable rewrite + Redline Diff)
  │         • Challenge / Defend → Agent 3: Human-Checkpoint Adjudicator (pushback on weak excuses)
  │         • Escalate to Counsel → Blocker + 2 jurisdiction-specific lawyer questions
  ▼
Stage 6 · Agent 4: Report Compiler + Web Crypto SHA-256 Lock
            • Canonical Receipt Digest (sha256) + Copy Seal (approvedCopySha256)
            • Live 1-Character Tamper Test + Independent Top-Bar Lockfile Verifier
            • .launchgate.json + launch-copy.txt + verify-launchgate.yml (GitHub Action)
            • Chained Multi-Launch Audit History Drawer (SHA-256 hash chain)
```

---

## 3. Production Folder Structure

```text
src/
├── app/
│   ├── api/
│   │   ├── adjudicate/route.ts    # Agent 3 founder defense & counsel escalation endpoint
│   │   ├── audit/route.ts         # Full 4-stage red-team pipeline with trace telemetry
│   │   └── scrape/route.ts        # SSRF-hardened URL fetch & DOM signal extractor
│   ├── submission/page.tsx        # Built-in HETIC 2026 Judge Pack & AI Disclosures
│   ├── globals.css                # Linear x Vercel obsidian dark theme tokens
│   ├── layout.tsx                 # Inter & JetBrains Mono font configuration
│   └── page.tsx                   # 3-pane LaunchGate Founder Workbench
├── components/
│   ├── ArchitectureDiagram.tsx    # Interactive SVG pipeline architecture diagram
│   ├── AuditHistoryDrawer.tsx     # Persistent multi-launch SHA-256 chained history drawer
│   ├── CitationPopover.tsx        # Clickable statutory article & precedent modal
│   ├── CryptoLockPanel.tsx        # SHA-256 lock, tamper test, .md/PDF, 2-tab CI Lock
│   ├── FindingsFeed.tsx           # Findings list, Readiness bar, Exposure & Lens badges
│   ├── HumanAdjudicatorGate.tsx   # Sticky human decision, debate thread & counsel controls
│   ├── InputRail.tsx              # Presets, Copy/URL toggle, sample chips, markets & personas
│   ├── LockfileVerifierModal.tsx  # Standalone offline .launchgate.json + copy seal verifier
│   ├── PipelineTraceBar.tsx       # Collapsible stage-by-stage trace & fallback banner
│   ├── RedlineDiffModal.tsx       # Clause-by-clause redline diff & shippable copy export
│   ├── TopTelemetryBar.tsx        # Active model, tokens, $0.00 cost, verifier, history, nav
│   └── compliance/
│       └── ToastStack.tsx         # Non-blocking toast notification stack
├── data/
│   ├── corpus-loader.ts           # Typed corpus & precedent lookup helpers
│   ├── enforcement-cases.json     # 22 real regulatory enforcement cases (EU/FR/UK/US/IN)
│   ├── founder-presets.ts         # 4 launch presets (PulseAI, VerdantGlow, MetricFlow, KinetixFin)
│   └── legal-corpus.json          # 43 curated statutory articles (EU/FR/UK/US/IN)
├── lib/
│   ├── agents/
│   │   ├── adjudicator.ts         # Agent 3 · Human-Checkpoint Adjudicator
│   │   ├── claim-extractor.ts     # Agent 1 · Claim Extractor
│   │   ├── red-team-auditor.ts    # Agent 2 · Adversarial Red-Team Auditor
│   │   └── report-compiler.ts     # Agent 4 · Report Compiler, fuzzy inline diff & time-saved
│   ├── __tests__/                 # Vitest unit test suite (scanner, retriever, crypto, gate, verifier)
│   ├── crypto-ledger.ts           # Genesis hash & hash-chain verification primitives
│   ├── crypto-lock.ts             # Canonical JSON serializer & Web Crypto SHA-256 lock
│   ├── deterministic-scanner.ts   # Zero-token regex + DOM pre-flight rule engine
│   ├── gate-policy.ts             # Strict gate lock & clearance level evaluation
│   ├── llm-provider.ts            # Equal Access Groq/Gemini/Offline abstraction + telemetry
│   ├── lockfile-verifier.ts       # Pure Zod + SHA-256 .launchgate.json verifier
│   ├── readiness-score.ts         # Live 0–100 readiness score & statutory exposure bands
│   ├── retriever.ts               # Domain-aware BM25 + jurisdiction-weighted retriever
│   ├── scraper.ts                 # SSRF-safe HTTP fetcher, DNS guard & DOM parser
│   └── workbench-ledger.ts        # Multi-run SHA-256 chained workbench ledger
└── types/
    └── launchgate.ts              # Core Zod schemas & TypeScript interfaces
```

---

## 4. Core TypeScript Contracts (`src/types/launchgate.ts`)

- **`MarketId`:** `"EU" | "FR_EU_MARKETING" | "UK" | "US" | "IN"`
- **`RegulatorPersona`:** `"MULTI_REGULATOR" | "CNIL_EU" | "DGCCRF_FR" | "FTC_US" | "CCPA_DPDP_IN"`
- **`AdjudicationStatus`:** `"PENDING" | "APPROVED_REVISION" | "CLOSED_FOUNDER_VERIFIED" | "OVERRIDDEN_RISK_ACCEPTED" | "BLOCKER_COUNSEL_REQUIRED"`
- **`DecisionLockPayload` & `DecisionLockReceipt`:** Canonical JSON payload (`auditId`, `approvedCopy`, `targetMarkets`, `adjudicatedFindings`, `founderRationales`, `modelDisclosure`, `lockedAt`) hashed with `crypto.subtle.digest("SHA-256", ...)`.
- **`WorkbenchChainEntry` & `WorkbenchChainReport`:** Multi-launch hash chain linking each signed receipt to `previousHash` (starting from `GENESIS_HASH`).
- **`ReadinessScoreSummary`:** Tracks `initialScore`, live `score` (`0–100`), `statusLabel` (`BLOCKED | AT_RISK | READY`), and `statutoryExposure` penalty bands.

---

## 5. Security, Privacy & SSRF Hardening

- **Zero Server-Side Persistence:** No database is used. Copy, rationales, SHA-256 receipts, and chained history stay exclusively in the user's browser session (`localStorage` for History).
- **SSRF-Hardened URL Scraper (`src/lib/scraper.ts`):** Validates `http:` / `https:` schemes only, rejects embedded credentials, resolves DNS with `node:dns/promises`, blocks loopback (`127.0.0.0/8`, `::1`), RFC1918 private networks (`10/8`, `172.16/12`, `192.168/16`), CGNAT (`100.64/10`), link-local / cloud metadata (`169.254.0.0/16`, `fe80::/10`), re-validates every redirect hop (max 3), enforces an 8-second timeout, and caps response reads at `1.5 MB`.
- **DOM False-Positive Guards:** Strips `<script>`, `<style>`, `<noscript>`, and `<svg>` before scanning visible text for scarcity/countdown triggers, and filters obvious non-consent UI preference toggles (e.g., Monthly/Annual billing switches) from pre-checked GDPR consent alerts.
- **Independent Offline Verification:** `.launchgate.json` (`schema: "launchgate.ci-lock.v1"`) stores both `sha256` (receipt digest) and `approvedCopySha256` (copy digest), verifiable offline in the browser via **Verify Lockfile** or in CI via `.github/workflows/verify-launchgate.yml`.
