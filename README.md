# LaunchGate — Pre-Launch Geo-Compliance Red-Teamer for Founders

Pre-launch marketing and privacy red-teaming across **EU**, **France**, **UK**, **US**, and **India** regulations—enforced by a **deterministic rule engine**, **grounded legal retrieval**, a **mandatory Human-Judgment Pause Gate**, and **Web Crypto SHA-256 tamper-proof sign-off** at **$0.00 runtime cost**.

Built for **HETIC 2026 — AI Agents for Founders Challenge** *(targeting the Human-Judgment Checkpoint track)*.

- **GitHub Repository:** [github.com/PrincePundir123/VERA-project](https://github.com/PrincePundir123/VERA-project) *(linked via the persistent GitHub icon in the app header)*
- **Architecture & Spec:** [ARCHITECTURE.md](ARCHITECTURE.md)
- **Devpost Submission Pack:** [docs/DEVPOST_SUBMISSION.md](docs/DEVPOST_SUBMISSION.md)
- **2-Minute Live Demo Script:** [docs/DEMO_SCRIPT.md](docs/DEMO_SCRIPT.md)
- **Built-In Judge Pack Route:** `/submission` *(interactive SVG architecture diagram, live AI model disclosure table, time-saved breakdown, and responsible-AI matrix)*

---

![LaunchGate 3-pane pre-launch compliance workbench auditing PulseAI](docs/screenshots/01-workbench-audit.png)

---

## Why We Built LaunchGate

Early-stage startup teams ship landing pages, paid ad campaigns, and pricing flows over a single weekend. Under launch pressure, small copy or UX shortcuts turn into high-penalty compliance traps:

- Pre-checked marketing boxes wrapped around email capture forms (`[x] Yes, send me partner offers`)
- Passive consent clauses buried in footer fine print (*"we may train our proprietary models on workspace prompts and call transcripts"*)
- Fake countdown timers, undisclosed influencer endorsements, or `₹199` priority fees auto-added before UPI checkout
- Frictionless *"Start Free Trial"* flows paired with *"email support 5 days in advance to cancel"* dark patterns

Most AI compliance wrappers fail founders in two opposite ways: either they hallucinate statutory citations from model weights without reading actual law, or they silently rewrite the page with zero accountability or decision record.

**LaunchGate fixes both:** deterministic checks run first (`0` tokens), LLM reasoning stays anchored to a curated **43-statute / 22-case corpus**, a **Human-Judgment Pause Gate** physically locks export until the founder actively resolves every finding, and Web Crypto seals the signed decision in SHA-256 so any post-approval edit is caught immediately.

---

## How It Works (Walkthrough)

### 1. Deterministic Pre-Flight + Grounded Multi-Regulator Audit
Load one of four realistic presets (*PulseAI EU+US*, *VerdantGlow France D2C*, *MetricFlow EU+UK SaaS*, *KinetixFin India Fintech*), paste custom copy, or test **Live URL** mode with one-click SSRF-safe sample chips (*StubbleTrail*, *Linear*, *Allbirds*). LaunchGate runs synchronous regex and HTML DOM rules (`<input type="checkbox" checked>`, missing privacy links, countdown markup) before invoking open-weight reasoning models.

Every finding displays the exact offending sentence, active statutory penalty band, live **Readiness Score (`0–100`)**, **Regulator Lens**, cleared compliant safeguards, and clickable citation pills backed by real enforcement penalties:

![Clickable GDPR Article 7 citation popover with CNIL v. Criteo enforcement precedent](docs/screenshots/02-citation-precedent.png)

### 2. Mandatory Human-Judgment Pause Gate (`Agent 3 Pushback`)
Once red-teaming completes, execution stops in a physically locked state (`0 / N adjudicated`). Signing and export buttons remain disabled until the founder handles every flag using one of three explicit controls:
1. **Revise:** Edit or approve a compliant rewrite inline.
2. **Debate:** Submit a factual operational defense (e.g., GeoIP default-off boxes or self-serve cancellation). **Agent 3** challenges weak excuses (*"everyone does this"* / *"we are too small"*) and refuses to close the statutory gap unless the mitigation genuinely holds—or forces an explicit **Logged Risk Override**.
3. **Counsel:** Escalate the item as `BLOCKER — COUNSEL REQUIRED` with two concrete questions drafted for legal counsel.

![Agent 3 Adjudicator pushing back on a weak founder defense inside the Debate tab](docs/screenshots/03-human-gate-pushback.png)

### 3. Inline Clause-by-Clause Redline Diff
Before locking sign-off, founders can open the **Redline Diff** view to review original flagged sentences struck through in rose next to their emerald approved rewrites and copy the assembled shippable page text in one click:

![Redline Diff modal comparing struck-through original clauses against approved rewrites](docs/screenshots/04-redline-diff.png)

### 4. Web Crypto SHA-256 Lock, 1-Char Tamper Detection & CI Lockfile
Signing computes canonical SHA-256 digests (`sha256` over the full signed audit payload and `approvedCopySha256` over the shippable text) in the browser via `crypto.subtle.digest`.

Inside **Post-Approval Tamper Test**, modifying **even 1 single character** re-hashes the buffer live, immediately flips the receipt to **Approval Invalidated — Modified**, and disables `.md`, PDF, and `.launchgate.json` exports until re-verified. Signed runs append to a persistent **SHA-256 Chained Audit History Drawer**, and **Verify Lockfile** in the top navigation lets any reviewer validate a `.launchgate.json` + `launch-copy.txt` pair independently offline.

![SHA-256 lock receipt detecting a single exclamation mark change as Approval Invalidated](docs/screenshots/05-crypto-tamper-proof.png)

### 5. Built-In HETIC 2026 Judge Pack (`/submission`)
The `/submission` route packages the interactive 6-stage architecture diagram, open-weight model disclosure table, before-vs-after time savings, human-vs-agent responsibility matrix, and responsible-AI limitations directly inside the live app:

![Built-in Judge Pack page with interactive SVG pipeline diagram and open-weight AI disclosures](docs/screenshots/06-judge-pack.png)

---

## System Architecture

![LaunchGate End-to-End System Architecture](docs/screenshots/00-system-architecture.png)

### Human-Judgment Pause Gate & Sign-Off Flow

```mermaid
flowchart TB
    Input["Onboarding<br/>4 Presets · Paste Copy · SSRF-Safe URL Scraper + 3 Sample Chips"] --> Scan
    Scan["1 · Deterministic Scanner (0 tokens, &lt;5ms)<br/>Regex + HTML DOM Checkbox &amp; Timer Traps"] --> Retrieve
    Retrieve["2 · Domain-Aware BM25 Retriever<br/>43 Curated Statutes · 22 Enforcement Cases"] --> Extract
    Extract["3 · Agent 1: Claim Extractor<br/>openai/gpt-oss-20b (Zod Structured JSON)"] --> RedTeam
    RedTeam["4 · Agent 2: Adversarial Red-Teamer<br/>openai/gpt-oss-120b · 5 Regulator Personas<br/>Findings + Ambiguity Questions + Safeguards"] --> Gate
    Gate{{"5 · MANDATORY HUMAN PAUSE GATE<br/>Export Locked Until Every Flag Adjudicated"}}
    Gate -->|"Revise"| Resolve["Inline Rewrite + Redline Diff"]
    Gate -->|"Debate"| Agent3["Agent 3: Adjudicator<br/>Pushes Back on Weak Excuses"]
    Gate -->|"Escalate"| Counsel["Legal Blocker + 2 Counsel Questions"]
    Resolve --> Lock
    Agent3 -->|"Verified or Override"| Lock
    Counsel --> Lock
    Lock["6 · Agent 4 + Web Crypto SHA-256 Seal<br/>Tamper Proof · .launchgate.json + GitHub Action · Audit Chain"]
```

### Every Building Block Explained (Mapped to HETIC 2026 Criteria)

Each module has a single responsibility and directly reinforces HETIC's evaluation criteria—zero-cost open-weight inference, verifiable grounding, and accountable human decision-making:

| Component / Module | What It Does Under the Hood | Hackathon Criterion Addressed |
|---|---|---|
| **SSRF-Safe Scraper** (`src/lib/scraper.ts`, `/api/scrape`) | Validates `http:`/`https:` schemes, resolves DNS via `node:dns/promises`, blocks loopback (`127.0.0.0/8`, `::1`), RFC1918 private ranges, CGNAT, and cloud metadata IPs (`169.254.0.0/16`) across up to 3 redirects, strips `<script>`/`<style>`/`<svg>`, and extracts DOM checkboxes, urgency copy, and form fields. | **Security & Production Rigor:** Lets judges scan live staging URLs safely without SSRF exposure. |
| **Pre-Flight Rule Engine** (`src/lib/deterministic-scanner.ts`) | Runs regex and DOM checks synchronously in `<5ms` (`0` tokens) to catch `[x]` opt-ins, silent AI training clauses, fake scarcity countdowns, greenwashing slogans, HIPAA/SEC guaranteed yields, and India CCPA ₹199 checkout basket sneaking (`DET-IN-BASKET-SNEAKING-DRIP`). | **Efficiency & Guardrails:** Catches hard statutory traps deterministically before spending a single inference token. |
| **Legal Corpus & Cases** (`src/data/legal-corpus.json`, `enforcement-cases.json`, `corpus-loader.ts`) | Stores **43 real statutory articles** and **22 historical enforcement cases** across EU, France, UK, US, and India with normalized lookup helpers so no statutory ID or penalty figure is fabricated. | **Accuracy & Real-World Scope:** Eliminates invented legal citations across 5 founder launch jurisdictions. |
| **Domain-Aware Retriever** (`src/lib/retriever.ts`) | Scores the copy and pre-flight signals against jurisdiction-filtered laws using BM25 + tag weighting, suppressing unrelated AI articles on plain retail pages while boosting green-claims (`EmpCo 2024/825`) and fintech rules (`SEBI`, `RBI KFS`). | **Citation Precision:** Grounds downstream agents in only the relevant articles for the selected market. |
| **Equal Access AI Router** (`src/lib/llm-provider.ts`) | Routes calls across **Groq Free Tier** (`openai/gpt-oss-20b` / `120b` → `qwen/qwen3.8-27b` → `llama-3.3-70b-versatile`) with JSON repair + Zod validation, falling back to Gemini Free Tier (`gemini-3.5-flash-lite`) or `deterministic-grounded-v1` offline synthesis. | **Equal Access AI ($0.00) & Resilience:** Zero paid APIs; guaranteed demo continuity even offline or rate-limited. |
| **Agents 1 & 2** (`claim-extractor.ts`, `red-team-auditor.ts`, `/api/audit`) | Agent 1 extracts testable claims and compliant safeguards (`ClaimExtractionSchema`); Agent 2 simulates the chosen Regulator Persona (`MULTI_REGULATOR`, `CNIL_EU`, `DGCCRF_FR`, `FTC_US`, `CCPA_DPDP_IN`) and outputs flagged risks, precedents, and **Counter-Evidence Ambiguity Questions**. | **Agent Specialization:** Shows concrete attack scenarios while explicitly flagging what only the human founder knows. |
| **Readiness & Gate Policy** (`readiness-score.ts`, `gate-policy.ts`) | Tracks live `0–100` readiness and active statutory exposure bands; enforces `canSignAndExport()` so lock/export stays disabled (`0 / N`) until zero findings remain `PENDING`. | **Mandatory Pause Gate (€150 Track):** Turns human oversight into a hard technical invariant, not a disclaimer. |
| **Agent 3 Adjudicator** (`adjudicator.ts`, `/api/adjudicate`, `HumanAdjudicatorGate.tsx`) | Evaluates typed founder defenses during the Pause Gate. Explicitly pushes back on lazy excuses (*"everyone does this"*, *"just ignore"*) and logs either `CLOSED_FOUNDER_VERIFIED`, explicit `OVERRIDDEN_RISK_ACCEPTED`, or `BLOCKER_COUNSEL_REQUIRED`. | **Adversarial Human Judgment:** Prevents rubber-stamping and preserves exact decision rationale for auditability. |
| **Compiler & Redline Diff** (`report-compiler.ts`, `RedlineDiffModal.tsx`) | Compiles clause-level diffs (struck-through originals vs. approved rewrites), builds copy-ready launch text, calculates per-audit time savings (`4.5h → ~1.6m`), and generates Markdown/PDF clearance reports. | **Founder UX & Measurable ROI:** Ships copy founders can drop straight into production with documented time savings. |
| **Web Crypto Seal & CI Lock** (`crypto-lock.ts`, `CryptoLockPanel.tsx`) | Serializes canonical JSON and hashes the full decision (`sha256`) plus final copy (`approvedCopySha256`) using `crypto.subtle.digest`. Re-hashes live on keystroke to flag 1-character post-approval edits (`Approval Invalidated`) and exports `.launchgate.json` + `.github/workflows/verify-launchgate.yml`. | **Tamper-Evident Deployment Gate:** Ties human sign-off directly to CI/CD so unreviewed copy edits block deploys. |
| **Offline Verifier & Hash Chain** (`lockfile-verifier.ts`, `workbench-ledger.ts`, `AuditHistoryDrawer.tsx`) | Lets any third party verify `.launchgate.json` + `launch-copy.txt` offline in `Verify Lockfile`, and links sequential signed launches into a SHA-256 hash chain with built-in chain tamper simulation. | **Verifiable Accountability:** Proves audit receipts remain independently checkable outside the signing session. |
| **Global Header & Judge Pack** (`TopTelemetryBar.tsx`, `/submission`) | Renders live runtime model, token count, `$0.00` cost, time saved, `Verify Lockfile`, chained history count, interactive `/submission` Judge Pack, and a direct GitHub repository icon button. | **Judge Transparency:** Surfaces architecture, open-weight model disclosures, and source code in one click. |

---

## Jurisdictional Coverage (`43` Statutes · `22` Precedents)

| Jurisdiction / Market | Key Regulations Covered | Real Precedents & Enforcement Signals |
|---|---|---|
| **European Union (`EU`)** | GDPR Arts. 5, 6, 7, 12, 13, 17, 21, 22, 25, 83 · ePrivacy Art. 13 · DSA Arts. 14, 25, 26, 28 · EU AI Act Art. 50 · UCPD & EmpCo `2024/825` | CNIL v. Criteo (€40M), Garante v. OpenAI, NOYB / DPA dark-pattern & opt-in enforcement |
| **France (`FR_EU_MARKETING`)** | Loi `2023-451` (Influencer Commercial Transparency) · French Consumer Code / DGCCRF Price & Urgency Rules | CNIL v. Google (€150M cookie symmetry), DGCCRF influencer & fake-promo sweeps |
| **United Kingdom (`UK`)** | UK GDPR & DPA 2018 · CMA Online Choice Architecture · ASA CAP Code · DMCC Act 2024 (Drip Pricing & Fake Reviews) | CMA v. Emma Sleep (urgency countdowns), ASA greenwashing rulings |
| **United States (`US`)** | FTC Section 5 · 16 CFR Part 255 (Endorsements) · ROSCA (Negative Option / Click-to-Cancel) · FTC AI Claims · HIPAA / SEC marketing guardrails | FTC v. Epic Games ($245M dark patterns), FTC v. DoNotPay ($193k "Operation AI Comply") |
| **India (`IN`)** | DPDP Act 2023 Secs. 5, 6, 9 · CCPA Dark Patterns Guidelines 2023 (Basket Sneaking / False Urgency) · CPA 2019 Sec. 2(28) · CCPA Greenwashing 2024 · ASCI / CCPA Influencer Rules · SEBI / RBI KFS | CCPA Dark Pattern Show-Cause Notices, CCPA / ASCI Finfluencer & Disgorgement Orders (`₹17+ Cr`), SEBI assured-return takedowns |

---

## Equal Access AI Disclosure (`$0.00` Runtime Cost)

LaunchGate never calls paid-only proprietary APIs. Every agent uses **Groq Free Tier** open-weight models with automatic **Google AI Studio Free Tier** fallback and a deterministic **Offline Grounded Mode** (`deterministic-grounded-v1`) if no key is configured or rate limits hit.

| Stage / Agent | Provider | Primary Model | Fallback Chain | Tier | Cost |
|---|---|---|---|---|---|
| Pre-Flight Scanner & BM25 Retriever | Local Engine | Regex + DOM Parser + BM25 | Deterministic (`43` statutes / `22` cases) | Zero-Token Local | `$0.00` |
| Agent 1 · Claim Extractor | Groq Free Tier | `openai/gpt-oss-20b` | `openai/gpt-oss-120b` → `qwen/qwen3.8-27b` → `llama-3.1-8b-instant` → `gemini-3.5-flash-lite` → `gemini-2.5-flash` → Offline Grounded | Free Open-Weight (Gemini free fallback) | `$0.00` |
| Agent 2 · Adversarial Red-Team Auditor | Groq Free Tier | `openai/gpt-oss-120b` | `qwen/qwen3.8-27b` → `openai/gpt-oss-20b` → `llama-3.3-70b-versatile` → `gemini-3.5-flash-lite` → `gemini-2.5-flash` → Offline Grounded | Free Open-Weight (Gemini free fallback) | `$0.00` |
| Agent 3 · Human-Checkpoint Adjudicator | Groq Free Tier | `openai/gpt-oss-120b` | `qwen/qwen3.8-27b` → `openai/gpt-oss-20b` → `llama-3.3-70b-versatile` → `gemini-3.5-flash-lite` → `gemini-2.5-flash` → Offline Grounded | Free Open-Weight (Gemini free fallback) | `$0.00` |
| Agent 4 · Report Compiler & Crypto Lock | Local Web Crypto | Canonical JSON + SHA-256 | Local deterministic (`crypto.subtle.digest`) | Zero-Token Local | `$0.00` |

---

## Before vs. After Impact (Time-Saved Breakdown)

| Compliance Task | Manual Process | LaunchGate |
|---|---|---|
| Multi-jurisdiction statutory lookup (`43` articles across 5 regions) | 95 min | ~2 sec |
| Dark-pattern & pre-checked consent DOM check | 45 min | ~1 sec |
| Historical enforcement matching & attack simulation | 60 min | ~4 sec |
| Ambiguity resolution & compliant rewrite drafting | 45 min | ~60 sec |
| Cryptographic audit certificate & CI lock export | 25 min | ~1 sec |
| **Total per Launch Asset** | **270 min (4.5 hrs)** | **~1.6 min (99% faster)** |

---

## CI Deployment Lock (`.launchgate.json`)

After signing off inside the workbench, click **CI Lock** to download:
1. `.launchgate.json` (`schema: "launchgate.ci-lock.v1"`) containing canonical `sha256` and `approvedCopySha256`
2. `launch-copy.txt` (your exact signed launch copy)
3. `.github/workflows/verify-launchgate.yml` (blocks PRs or deployments in GitHub Actions if shipped copy hashes no longer match the signed seal)

Anyone can also verify `.launchgate.json` + `launch-copy.txt` offline in a fresh browser session via **Verify Lockfile** in the top navigation bar.

---

## Quick Start (Local Development)

### Prerequisites
- **Node.js 20+** and **npm 10+**

### 1. Clone and install
```bash
git clone https://github.com/PrincePundir123/VERA-project.git
cd VERA-project
npm install
```

### 2. Configure environment variables *(optional — works out of the box in Offline Grounded Mode too)*
```bash
cp .env.example .env.local
```

Add free keys to `.env.local`:
- **Groq Free Tier (Recommended):** Create a free key at [console.groq.com/keys](https://console.groq.com/keys) (no credit card required) → set `GROQ_API_KEY=...`
- **Google AI Studio Free Tier (Optional Fallback):** Create a free key at [aistudio.google.com/apikey](https://aistudio.google.com/apikey) → set `GEMINI_API_KEY=...`

Defaults from `.env.example`:
```env
GROQ_API_KEY=
GEMINI_API_KEY=
GROQ_REASONING_MODEL=openai/gpt-oss-120b
GROQ_FAST_MODEL=openai/gpt-oss-20b
GEMINI_FALLBACK_MODEL=gemini-3.5-flash-lite
```

### 3. Run the workbench
```bash
npm run dev
```
- Main 3-pane workbench: `http://localhost:3000`
- HETIC 2026 Judge Pack & Disclosures: `http://localhost:3000/submission`

---

## Verification & Test Suite

All deterministic scanners, BM25 retrieval weighting across EU/FR/UK/US/India, readiness scoring, gate lock enforcement, SHA-256 tamper detection, chained ledger integrity, SSRF URL guards, and independent lockfile verification are covered by automated checks:

```bash
npx tsc --noEmit   # Strict TypeScript check
npm test           # Vitest unit suite (37 tests across 9 test files)
npm run lint       # ESLint check
npm run build      # Production Next.js build
```

---

## Deployment Guide

LaunchGate is a single self-contained Next.js App Router application with zero database dependencies and built-in Node SSRF scraping routes (`/api/scrape`, `/api/audit`, `/api/adjudicate`).

### Recommended: Vercel (2-Minute Serverless Deploy)
1. Push your fork/repo to GitHub.
2. Open [vercel.com/new](https://vercel.com/new) and import `PrincePundir123/VERA-project` (Framework Preset: **Next.js**).
3. Add Environment Variables under **Project Settings → Environment Variables**:
   - `GROQ_API_KEY` *(free key from Groq Console)*
   - `GROQ_REASONING_MODEL=openai/gpt-oss-120b`
   - `GROQ_FAST_MODEL=openai/gpt-oss-20b`
   - Optional fallback: `GEMINI_API_KEY` and `GEMINI_FALLBACK_MODEL=gemini-3.5-flash-lite`
4. Click **Deploy**. After deployment, copy your live URL into the top link of this `README.md` and `docs/DEVPOST_SUBMISSION.md`.

### Alternative Hosting Platforms
Because `/api/scrape` uses Node's `node:dns/promises` to enforce SSRF IP blocking before making HTTP fetches, any **Node.js 20+ server or serverless runtime** works cleanly:
- **Render (Web Service):** Connect GitHub repo → Build Command: `npm install && npm run build` → Start Command: `npm run start` → Add env vars.
- **Railway:** Import repo → auto-detects Next.js → set env vars → generates public HTTPS URL automatically.
- **Netlify (Next.js Runtime):** Import repo → Build Command: `npm run build` → Netlify's Next.js plugin handles `/api/*` routes on Node functions.
- **Fly.io / Self-Hosted VPS / Docker:** Run `npm ci && npm run build && npm run start` on port `3000` with Node 20+.

---

## Responsible AI & Limitations

- **Not Legal Advice:** LaunchGate is a pre-launch operational red-teaming and documentation aid designed to help founders spot high-frequency GTM regulatory traps early; it is not a licensed law firm or formal legal opinion.
- **Corpus Scope:** Curated statutory retrieval covers **43** articles and **22** enforcement precedents across EU, France, UK, US, and India marketing, consumer, AI transparency, and fintech promotion rules. Domain-specific regimes (e.g., medical device approvals, GDPR Article 35 DPIAs, full securities filings) still require qualified counsel.
- **Client-Side Privacy:** No audited copy or receipt is persisted to any backend database; `.launchgate.json` bundles and chained audit logs live strictly on the founder's device.
