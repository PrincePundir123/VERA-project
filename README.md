<div align="center">

# LaunchGate — Pre-Launch Geo-Compliance Red-Teamer

**Adversarial marketing and privacy red-teaming across EU, France, UK, US, and India regulations—enforced by deterministic rules, grounded legal retrieval, a mandatory Human-Judgment Pause Gate, and SHA-256 tamper-proof sign-off at `$0.00` runtime cost.**

Built for **HETIC 2026 — AI Agents for Founders Challenge** *(Human-Judgment Checkpoint Track)*

[![Watch Demo Video](https://img.shields.io/badge/▶_Watch_Demo_Video-YouTube-FF0000?style=for-the-badge)](https://youtu.be/SvsQLg4jkz0)
[![GitHub Repository](https://img.shields.io/badge/GitHub-VERA--project-18181B?style=for-the-badge&logo=github)](https://github.com/PrincePundir123/VERA-project)
[![Devpost Write-Up](https://img.shields.io/badge/Docs-Devpost_Submission-0EA5E9?style=for-the-badge)](docs/DEVPOST_SUBMISSION.md)
[![Architecture Spec](https://img.shields.io/badge/Spec-ARCHITECTURE.md-10B981?style=for-the-badge)](ARCHITECTURE.md)

</div>

> **Click the workbench preview below to watch the full 4:53 demo on YouTube:** [youtu.be/SvsQLg4jkz0](https://youtu.be/SvsQLg4jkz0)

[![LaunchGate 3-pane compliance workbench — click to watch the demo video](docs/screenshots/01-workbench-audit.png)](https://youtu.be/SvsQLg4jkz0)

---

## Why This Project Matters for HETIC 2026

Early-stage founders routinely ship landing pages, pricing flows, and Meta ads in a weekend without legal counsel. Small UI shortcuts turn directly into heavy regulatory exposure—pre-checked GDPR/DPDP marketing boxes, silent AI model-training clauses in footer fine print, fake countdown timers, undisclosed creator quotes, ₹199 checkout basket sneaking, or frictionless sign-ups paired with phone/email cancellation traps.

Existing LLM wrappers make this worse in two ways:
1. They **hallucinate statutory citations** instead of grounding critiques in real law.
2. They **auto-rewrite copy silently**, giving founders zero understanding of the risk and zero accountable sign-off record.

**LaunchGate keeps founders fast without removing human judgment.** It runs zero-token checks first, grounds every finding in a curated **43-statute / 22-precedent corpus**, forces a physical execution stop at a **Human-Judgment Pause Gate**, and locks approved copy behind a **Web Crypto SHA-256** seal and GitHub CI gate.

### How LaunchGate Maps to Official HETIC Judging Criteria

| HETIC Criterion (Weight) | How LaunchGate Delivers & Proves It |
|---|---|
| **Business Value & Time Saved (25%)** | Collapses multi-region pre-launch GTM checks across 5 markets from **4.5 hours** of manual lookup down to **~1.6 minutes** (`99%` faster), producing shippable copy diffs immediately. |
| **Human Judgment by Design (20%)** | Sign-off is physically disabled (`0 / N`) at the Pause Gate. Agent 3 challenges lazy excuses (*"everyone does this"*) in the Debate tab, asks Counter-Evidence questions where the AI refuses to assume facts, and logs explicit human rationales or legal escalations. |
| **Agent Design & Reliability (20%)** | Deterministic rules (`<5ms`, `0` tokens) + domain-aware BM25 retrieval run before any LLM call. All 4 agents enforce strict Zod schemas with JSON repair and seamless failover from Groq to Gemini Free to **Offline Grounded Mode** (`deterministic-grounded-v1`). |
| **Frugality & Accessibility (15%)** | Strictly **`$0.00` runtime cost**: uses free open-weight models (`openai/gpt-oss-20b` & `120b` via Groq Free Tier), zero paid-only APIs, and zero external databases. |
| **User Experience (10%)** | Opens straight into a 3-pane workbench with **4 one-click presets**, **3 live URL sample chips**, live `0–100` readiness bar, clickable citation popovers, and a header **GitHub** repository link on every route. |
| **Documentation & Responsible AI (10%)** | Includes a built-in `/submission` **Judge Pack** (interactive pipeline SVG, live model disclosure table, time-saved breakdown, human-vs-agent matrix), **33 Vitest specs**, and zero server-side storage of founder copy. |

---

## System Architecture

![LaunchGate System Design Blueprint showing Onboarding, Zero-Token Grounding, Open-Weight Agents, Mandatory Human Pause Gate, and Crypto Seal](docs/screenshots/00-system-architecture.png)

### How Data Flows End-to-End

1. **Onboarding & Safe Ingestion (`src/components/InputRail.tsx`, `/api/scrape`):** Founders pick one of 4 launch presets (*PulseAI EU+US*, *VerdantGlow France D2C*, *MetricFlow EU+UK SaaS*, *KinetixFin India Fintech*), paste custom copy, or click a **Live URL** chip (*StubbleTrail*, *Linear*, *Allbirds*). `/api/scrape` validates URL schemes, blocks private/loopback/metadata IPs via DNS lookup before fetching, strips `<script>`/`<style>`/`<svg>`, and extracts live DOM checkboxes and urgency timers.
2. **Zero-Token Pre-Flight + Legal RAG (`src/lib/deterministic-scanner.ts`, `src/lib/retriever.ts`):** Synchronously flags high-confidence patterns (`[x]` opt-ins, AI training fine print, drip fees, guaranteed ROI/APY, asymmetric cancellation) in `<5ms` at `0` tokens, then retrieves the top jurisdiction-weighted statutes (**43 articles**) and enforcement fines (**22 cases**) with domain-aware boosting (suppressing unrelated AI laws on non-AI copy).
3. **4-Agent Open-Weight Pipeline (`src/lib/agents/`, `src/lib/llm-provider.ts`):**
   - **Agent 1 (`claim-extractor.ts`):** Extracts testable claims and compliant safeguards on `openai/gpt-oss-20b`.
   - **Agent 2 (`red-team-auditor.ts`):** Simulates the chosen Regulator Persona (*All Regulators*, *CNIL France*, *DGCCRF FR*, *US FTC*, *India CCPA/DPDP*) on `openai/gpt-oss-120b`, emitting clickable statutory citations, real fines, safe rewrites, and **Counter-Evidence Ambiguity Questions**.
   - Automatic JSON repair + failover chain (`Groq Free Tier` → `Gemini Free Tier` → `Offline Grounded Mode`) ensures audits never crash.
4. **Mandatory Human-Judgment Pause Gate (`src/lib/gate-policy.ts`, `src/lib/agents/adjudicator.ts`):** The pipeline halts in `AWAITING_FOUNDER_JUDGMENT`. Signing remains locked until every flag is resolved via inline **Revise**, adversarial **Debate** (where **Agent 3** pushes back on weak defenses), or **Escalate to Counsel** (`+2` tailored lawyer questions).
5. **Web Crypto SHA-256 Seal & CI Lock (`src/lib/agents/report-compiler.ts`, `src/lib/crypto-lock.ts`, `src/lib/lockfile-verifier.ts`, `src/lib/workbench-ledger.ts`):** Compiles an inline **Redline Diff**, calculates time saved, signs the canonical decision + `approvedCopySha256` in the browser via `crypto.subtle.digest`, flags any **1-character post-approval edit** live as `Approval Invalidated`, appends a hash-chained record to **Audit History**, and exports `.launchgate.json` + `.github/workflows/verify-launchgate.yml` (independently verifiable via **Verify Lockfile** in the header).

---

## Judge Q&A — Anticipating Key Evaluation Questions

<details open>
<summary><strong>1. Why not just paste landing page copy into ChatGPT or Claude?</strong></summary>

General chat models have no hard grounding guarantee, frequently invent statutory article numbers, cannot safely inspect live HTML DOM checkboxes, never force the founder to confront missing operational evidence, and leave zero cryptographic trail linking the approved copy to deployment. LaunchGate executes deterministic rules first, anchors every critique in real curated citations, enforces a physical sign-off lock, and exports a CI-checkable SHA-256 lockfile.
</details>

<details open>
<summary><strong>2. How do we know the Human-Judgment Gate isn't a fake checkbox founders rubber-stamp?</strong></summary>

- First, `gate-policy.ts` physically locks signing (`0 / N adjudicated`) until each individual flag moves out of `PENDING`.
- Second, if a founder tries to dismiss a flag in **Debate** with an excuse like *"everyone does this"* or *"just ignore it"*, **Agent 3 (`adjudicator.ts`)** explicitly rejects the defense under the cited statute and forces either a real operational control (e.g., GeoIP opt-in gating) or an explicit logged Risk Override.
- Third, Agent 2 attaches **Ambiguity Questions** specifically for facts hidden in backend code (like whether a countdown timer reads real inventory) that an LLM must never assume.
</details>

<details open>
<summary><strong>3. What happens if Groq API keys are missing or hit rate limits during judging?</strong></summary>

`llm-provider.ts` cascades automatically through Groq open-weight models (`openai/gpt-oss-120b`/`20b` → `qwen/qwen3.8-27b` → `llama-3.3-70b-versatile`) → Google AI Studio Free Tier (`gemini-3.5-flash-lite`) → **Offline Grounded Mode (`deterministic-grounded-v1`)**, which synthesizes cited findings directly from the 0-token rule engine and BM25 corpus and surfaces an unmistakable status badge in the top telemetry bar. Every demo preset works even offline.
</details>

<details>
<summary><strong>4. How can a reviewer verify the SHA-256 approval seal outside the signing session?</strong></summary>

Click **CI Lock** after signing to download `.launchgate.json` + `launch-copy.txt` + a GitHub Actions workflow (`verify-launchgate.yml`). Anyone—a judge, investor, or lawyer—can click **Verify Lockfile** in the top navigation bar across `/` or `/submission`, paste or load those files (or click **Load Sample Proof** + **Tamper 1 Char**), and verify both hashes offline via `crypto.subtle.digest`.
</details>

<details>
<summary><strong>5. Does LaunchGate store founder marketing drafts or claim to replace lawyers?</strong></summary>

No. There is zero backend database; audited drafts, rationales, and chained history stay in the user's browser session. Findings are strictly a pre-launch operational red-team and documentation workflow—not formal legal advice.
</details>

---

## Product Walkthrough

| Clickable Statutory Precedent (`[GDPR-Art7]`) | Mandatory Human Gate (`Agent 3 Pushback`) |
| :---: | :---: |
| ![Clickable GDPR Article 7 citation popover with CNIL v. Criteo fine](docs/screenshots/02-citation-precedent.png) | ![Agent 3 Adjudicator pushing back on weak founder excuse inside Debate tab](docs/screenshots/03-human-gate-pushback.png) |
| **Inline Redline Diff (`Original vs. Shippable`)** | **Web Crypto SHA-256 & 1-Char Tamper Proof** |
| ![Redline Diff modal comparing struck-through risky clauses against emerald rewrites](docs/screenshots/04-redline-diff.png) | ![Post-approval tamper test detecting a single exclamation mark change as Approval Invalidated](docs/screenshots/05-crypto-tamper-proof.png) |

**Built-In Judge Pack (`/submission`)** — Interactive pipeline visualizer, live AI disclosure table, time-saved methodology, and human-vs-agent responsibility matrix:

![Built-in HETIC 2026 Judge Pack page](docs/screenshots/06-judge-pack.png)

---

## Jurisdictional Coverage (`43` Statutes · `22` Cases)

| Jurisdiction | Covered Laws & Frameworks | Historical Enforcement Precedents |
|---|---|---|
| **EU (`EU`)** | GDPR Arts. 5, 6, 7, 12, 13, 17, 21, 22, 25, 83 · ePrivacy Art. 13 · DSA Arts. 14, 25, 26, 28 · EU AI Act Art. 50 · UCPD & EmpCo `2024/825` | CNIL v. Criteo (€40M), Garante v. OpenAI (€15M proceedings), DPA opt-in & dark-pattern orders |
| **France (`FR_EU_MARKETING`)** | Loi `2023-451` (Influencer Commercial Disclosure) · DGCCRF Price & Urgency Rules | CNIL v. Google (€150M cookie symmetry), DGCCRF creator & fake-discount sweeps |
| **United Kingdom (`UK`)** | UK GDPR & DPA 2018 · CMA Online Choice Architecture · ASA CAP Code · DMCC Act 2024 | CMA v. Emma Sleep (urgency timers), ASA greenwashing rulings |
| **United States (`US`)** | FTC Section 5 · 16 CFR Part 255 · ROSCA (Click-to-Cancel) · FTC AI Claims · HIPAA / SEC marketing rules | FTC v. Epic Games ($245M dark patterns), FTC v. DoNotPay ($193k) |
| **India (`IN`)** | DPDP Act 2023 Secs. 5, 6, 9 · CCPA Dark Patterns 2023 · CPA 2019 · CCPA Greenwashing 2024 · ASCI Rules · SEBI / RBI KFS | CCPA Dark Pattern Show-Cause Notices, CCPA/ASCI Finfluencer orders (`₹17+ Cr`), SEBI assured-return actions |

---

## Equal Access AI Disclosure & Impact (`$0.00` / Audit)

| Stage / Agent | Provider | Primary Model | Fallback Chain | Cost |
|---|---|---|---|---|
| Pre-Flight & BM25 Retriever | Local Engine | Regex + DOM Parser + BM25 | `43` statutes / `22` cases | `$0.00` |
| Agent 1 · Claim Extractor | Groq Free Tier | `openai/gpt-oss-20b` | `gpt-oss-120b` → `qwen3.8-27b` → `llama-3.1-8b-instant` → `gemini-3.5-flash-lite` → `gemini-2.5-flash` → Offline Grounded | `$0.00` |
| Agent 2 · Red-Team Auditor | Groq Free Tier | `openai/gpt-oss-120b` | `qwen3.8-27b` → `gpt-oss-20b` → `llama-3.3-70b-versatile` → `gemini-3.5-flash-lite` → `gemini-2.5-flash` → Offline Grounded | `$0.00` |
| Agent 3 · Adjudicator | Groq Free Tier | `openai/gpt-oss-120b` | `qwen3.8-27b` → `gpt-oss-20b` → `llama-3.3-70b-versatile` → `gemini-3.5-flash-lite` → `gemini-2.5-flash` → Offline Grounded | `$0.00` |
| Agent 4 · Report & Seal | Browser Web Crypto | Canonical JSON + SHA-256 | `crypto.subtle.digest` | `$0.00` |

| Before LaunchGate (Manual Pre-Launch Check) | With LaunchGate |
|---|---|
| **270 min (4.5 hrs)** — statutory search, dark-pattern DOM audit, precedent check, copy edits, sign-off doc | **~1.6 min (99% faster)** — automated grounding, interactive gate debate, redline copy, SHA-256 lockfile |

---

## Quick Start & Verification

**Requirements:** Node.js `20+` and npm `10+`. Works out of the box in **Offline Grounded Mode**, or add a free [Groq API key](https://console.groq.com/keys) (optional fallback: [Google AI Studio Free Key](https://aistudio.google.com/apikey)).

```bash
git clone https://github.com/PrincePundir123/VERA-project.git
cd VERA-project
npm install
cp .env.example .env.local   # Optional: add GROQ_API_KEY / GEMINI_API_KEY
npm run dev
```

Open `http://localhost:3000` for the workbench or `http://localhost:3000/submission` for the built-in **Judge Pack**.

```bash
npx tsc --noEmit   # Strict TypeScript check
npm test           # Vitest suite (33 tests across 8 active test files)
npm run lint       # ESLint check
npm run build      # Production Next.js build
```

> Deployable to **Vercel** in one click (Framework: `Next.js`, zero database required; set `GROQ_API_KEY` from `.env.example`).

---

## Responsible AI & Limitations

- **Not Legal Advice:** LaunchGate is a pre-launch red-teaming and audit documentation aid, not a law firm or formal legal opinion.
- **Scoped Regulatory Corpus:** Retrieval covers **43** high-impact GTM statutes and **22** precedents across EU, France, UK, US, and India marketing, privacy, AI transparency, and fintech rules; regulated medical, securities filing, and full GDPR Art. 35 DPIAs still require counsel.
- **Zero Server-Side Data Retention:** All audited copy, defenses, SHA-256 receipts, and chained history remain strictly in the browser session.
