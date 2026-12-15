# LaunchGate — Founder GTM Geo-Compliance Red-Teamer

> **HETIC 2026 — AI Agents for Founders Challenge**  
> Pre-launch adversarial compliance red-teaming across **EU (GDPR, DSA, AI Act Art. 50, UCPD, EmpCo 2024/825, French Law 2023-451)**, **UK (CMA, ASA, DMCC Act 2024)**, **US (FTC Section 5, 16 CFR 255, ROSCA, AI Claims, HIPAA/SEC)**, and **India (DPDP Act 2023 Secs. 5/6/9, CCPA Dark Patterns 2023, CPA 2019 Sec. 2(28), CCPA Greenwashing 2024, CCPA/ASCI Influencer Rules, SEBI/RBI KFS)**—with a **Mandatory Human-Judgment Pause Gate**, **`.launchgate.json` CI Lock**, and **Web Crypto SHA-256 Tamper-Proof Sign-Off**.

**Live Demo:** `https://YOUR-VERCEL-PROJECT.vercel.app` *(replace after Vercel deployment)* · **Demo Script:** [docs/DEMO_SCRIPT.md](docs/DEMO_SCRIPT.md)

---

## Why LaunchGate?

Early-stage founders move fast—and accidentally ship launch pages, Meta ads, and pricing flows with pre-checked GDPR or DPDP consent boxes, silent AI model-training clauses, fake countdown timers, unqualified *"100% Eco-Friendly"* claims, ₹199 checkout basket sneaking, assured APY promises, or *"1-click signup vs. 15-min call to cancel"* traps. A single CNIL, DGCCRF, CMA, FTC, CCPA, or SEBI enforcement notice can derail a seed-stage launch.

**LaunchGate** acts as an adversarial pre-launch regulator simulator across **5 target markets** (**EU**, **France / EU Marketing**, **UK**, **US**, **India**) and **4 one-click founder presets** (*PulseAI*, *VerdantGlow*, *MetricFlow*, and *KinetixFin India*):
1. Scans copy & live staging HTML in **0 tokens** using deterministic regex + DOM rules (including `DET-HIPAA-PHI`, `DET-SEC-GUARANTEED-YIELD`, and `DET-IN-BASKET-SNEAKING-DRIP`).
2. Grounds every critique via **domain-aware BM25 + jurisdiction-weighted retrieval** (dampening unrelated AI citations on non-AI copy while boosting climate and fintech articles) over **43 curated real statutory articles** (`src/data/legal-corpus.json`, including 8 Indian statutes) and **22 historical enforcement precedents** (`src/data/enforcement-cases.json`, including 4 Indian cases).
3. Orchestrates **4 specialized AI agents** with strict Zod validation and **5 selectable Regulator Personas** (*All Regulators*, *CNIL France*, *DGCCRF FR*, *US FTC*, *India CCPA/DPDP*).
4. Enforces a **Mandatory Human-Judgment Pause Gate**—physically blocking export until the founder revises, defends (under Agent 3 pushback), or escalates every risk to counsel.
5. Signs the approved copy & rationales with **Web Crypto SHA-256**, chains launches in a persistent **Audit History Drawer**, and exports a **`.launchgate.json` + GitHub Actions CI Lock**.

---

## Architecture & 4-Agent Pipeline

1. **Deterministic Pre-Flight Scanner (`src/lib/deterministic-scanner.ts` · 0 tokens):** Catches pre-checked boxes (`[x]` or `<input type="checkbox" checked>`), silent AI training clauses, guaranteed-ROI claims, fake countdowns, greenwashing, undisclosed influencer quotes, hidden auto-renewals, asymmetric cancellation, HIPAA PHI exposure, SEC/SEBI guaranteed yields, and checkout basket sneaking / drip pricing (`DET-IN-BASKET-SNEAKING-DRIP`).
2. **Domain-Aware BM25 & Jurisdiction-Weighted Retriever (`src/lib/retriever.ts`):** Matches copy + pre-flight signals against **43 statutory articles** & **22 real enforcement precedents** (`CNIL v. Google` €150M, `Garante v. OpenAI`, `FTC v. Epic Games` \$245M, `FTC v. DoNotPay`, `UK CMA v. Emma Sleep`, `DGCCRF` influencer sweep, `CCPA Dark Patterns Notices`, `SEBI & ASCI Finfluencer Orders`, etc.) with AI dampening on non-AI pages and domain boosts for climate/fintech copy.
3. **Agent 1 — Claim Extractor (`src/lib/agents/claim-extractor.ts`):** Pulls testable claims, consent boxes, pricing terms, and legitimate safeguards.
4. **Agent 2 — Adversarial Red-Team Auditor (`src/lib/agents/red-team-auditor.ts`):** Applies the selected Regulator Persona (`MULTI_REGULATOR`, `CNIL_EU`, `DGCCRF_FR`, `FTC_US`, `CCPA_DPDP_IN`) to generate regulator attack scenarios, exact verbatim quotes, clickable legal citation pills, enforcement precedents, safe rewrites, and **Counter-Evidence / Ambiguity Questions** where the AI refuses to guess.
5. **Agent 3 — Human-Checkpoint Adjudicator (`src/lib/agents/adjudicator.ts`):** Evaluates the founder's typed defense during the Pause Gate; pushes back on lazy excuses (*"everyone does it"*, *"just ignore"*) and accepts verified operational controls (GeoIP default-off checkboxes, self-serve cancellation, RBI KFS, Grievance Officer, etc.).
6. **Agent 4 — Report Compiler, SHA-256 Lock & Chained Ledger (`src/lib/agents/report-compiler.ts`, `src/lib/crypto-lock.ts`, `src/lib/workbench-ledger.ts`):** Computes canonical JSON SHA-256 digests (`crypto.subtle.digest`), generates Markdown + Print-to-PDF Clearance Certificates, and maintains a multi-run chained ledger.

---

## Workbench Features

- **1-Click Live URL Sample Chips (`src/components/InputRail.tsx`):** Quick-fill public URL chips (**StubbleTrail · Climate**, **Linear · SaaS Pricing**, **Allbirds · D2C Eco**) let founders and judges test the SSRF-hardened live HTML DOM scraper in one click without typing a URL.
- **Animated Readiness Score & Statutory Exposure Band (`src/lib/readiness-score.ts`):** Shows live `initial → current` readiness (`0–100`) with a Framer Motion progress bar, **Regulator Lens** badge, and active statutory penalty band (GDPR, UK DMCC, EU DSA, India DPDP/CCPA/SEBI, UCPD, FTC) that updates dynamically as risks resolve.
- **Inline Clause-by-Clause Redline Diff (`src/components/RedlineDiffModal.tsx`):** Displays struck-through original risky sentences paired with emerald approved rewrites alongside assembled shippable copy and 1-click **Copy Clean Copy**.
- **Two-Tab CI Lock & Live 1-Character Tamper Test (`src/components/CryptoLockPanel.tsx`):** Computes both canonical `sha256` and `approvedCopySha256`, offers live post-approval tamper invalidation if 1 character changes, and exports **`.launchgate.json`**, **`launch-copy.txt`**, and **`verify-launchgate.yml` (GitHub Action)** to block CI deploys if copy drifts after sign-off.
- **Independent Lockfile Verifier (`src/components/LockfileVerifierModal.tsx` + `src/lib/lockfile-verifier.ts`):** Accessible via **Verify Lockfile** in the persistent top bar across both `/` and `/submission` so any judge, lawyer, or investor can paste or upload `.launchgate.json` + `launch-copy.txt` and independently verify the SHA-256 seal in a fresh browser session.
- **Chained Audit History Drawer (`src/components/AuditHistoryDrawer.tsx`):** Persists signed launches as SHA-256 hash-chained blocks with target market pills (`EU`, `UK`, `US`, `IN`, etc.), per-block lockfile download (including `approvedCopySha256`), **Verify Chain**, **Simulate Tamper**, **Restore Clean Chain**, and **Clear**.

---

## Strict Equal Access AI Policy (Zero Paid Models)

LaunchGate strictly uses **free-tier / open-weight Groq models** (and optional **Google AI Studio Free Tier** fallback) at **\$0.00 runtime cost**, never calling paid-only APIs:

| Stage / Agent | Provider | Primary Model | Fallback Chain | Plan / Tier | Cost |
|---|---|---|---|---|---|
| Pre-Flight Scanner & BM25 Retriever | Local Deterministic Engine | Regex + DOM Parser + BM25 | Deterministic (`43` statutes / `22` cases) | Zero-Token Local | \$0.00 |
| Agent 1 · Claim Extractor | Groq Free Tier (Fallback: Gemini Free / Offline) | `openai/gpt-oss-20b` | `openai/gpt-oss-120b` → `qwen/qwen3.8-27b` → `llama-3.1-8b-instant` → `gemini-3.5-flash-lite` → `gemini-2.5-flash` → Offline Grounded | Free Open-Weight (Gemini free-tier fallback) | \$0.00 |
| Agent 2 · Adversarial Red-Team Auditor | Groq Free Tier (Fallback: Gemini Free / Offline) | `openai/gpt-oss-120b` | `qwen/qwen3.8-27b` → `openai/gpt-oss-20b` → `llama-3.3-70b-versatile` → `gemini-3.5-flash-lite` → `gemini-2.5-flash` → Offline Grounded | Free Open-Weight (Gemini free-tier fallback) | \$0.00 |
| Agent 3 · Human-Checkpoint Adjudicator | Groq Free Tier (Fallback: Gemini Free / Offline) | `openai/gpt-oss-120b` | `qwen/qwen3.8-27b` → `openai/gpt-oss-20b` → `llama-3.3-70b-versatile` → `gemini-3.5-flash-lite` → `gemini-2.5-flash` → Offline Grounded | Free Open-Weight (Gemini free-tier fallback) | \$0.00 |
| Agent 4 · Report Compiler & Crypto Lock | Local Deterministic + Web Crypto | SHA-256 Canonical Serializer | Local deterministic (`crypto.subtle.digest`) | Zero-Token Local | \$0.00 |

- **Resilient Demo Guarantee:** If no API key is configured—or if a free-tier rate limit occurs during judging—the backend smoothly switches to **Offline Grounded Mode** (`deterministic-grounded-v1`: rule engine + BM25 + **43-article corpus**) with a visible UI badge, guaranteeing **zero crashes**.

---

## Quick Local Setup

```bash
# 1. Install dependencies
npm install

# 2. Create local env file (optional — works offline out of the box too!)
cp .env.example .env.local
# Add your free GROQ_API_KEY (and optional GEMINI_API_KEY) to .env.local

# 3. Run dev server
npm run dev
```

Open `http://localhost:3000` for the 3-pane LaunchGate workbench, or `http://localhost:3000/submission` for the **HETIC 2026 Judge Pack** (Interactive Architecture SVG, live AI Model Disclosure Table, Time-Saved Breakdown, Human vs. Agent Judgment Matrix, and Responsible AI Statement).

### Obtaining Free API Keys
- **Groq Free Tier (Recommended):** Visit [https://console.groq.com/keys](https://console.groq.com/keys), sign in (no credit card required), create an API key, and set `GROQ_API_KEY=...` in `.env.local`.
- **Google AI Studio Free Tier (Optional Fallback):** Visit [https://aistudio.google.com/apikey](https://aistudio.google.com/apikey), generate a key, and set `GEMINI_API_KEY=...` in `.env.local`.

---

## Verification & Testing

```bash
npx tsc --noEmit   # Strict TypeScript check
npm test           # Vitest unit tests (34 tests across 8 files)
npm run lint       # ESLint check
npm run build      # Production Next.js build
```

---

## 2-Minute Vercel Deployment

1. Push this repository to GitHub.
2. Import the repository in [Vercel](https://vercel.com/new) (Framework Preset: **Next.js** — zero database or external services required).
3. Under **Environment Variables**, add:
   - `GROQ_API_KEY`
   - `GROQ_REASONING_MODEL=openai/gpt-oss-120b`
   - `GROQ_FAST_MODEL=openai/gpt-oss-20b`
   - Optional: `GEMINI_API_KEY` and `GEMINI_FALLBACK_MODEL=gemini-3.5-flash-lite`
4. Click **Deploy**. LaunchGate deploys as a single serverless Next.js application.
