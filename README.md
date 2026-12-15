# LaunchGate — Founder GTM Geo-Compliance Red-Teamer

> **HETIC 2026 — AI Agents for Founders Challenge**  
> Pre-launch adversarial compliance red-teaming across **EU (GDPR, DSA, AI Act, UCPD, EmpCo Green Claims, French Influencer Law)**, **UK (CMA, ASA, DMCC Act 2024)**, and **US (FTC Section 5, 16 CFR 255, ROSCA, AI Claims)**—with a **Mandatory Human-Judgment Pause Gate** and **Web Crypto SHA-256 Tamper-Proof Sign-Off**.

---

## Why LaunchGate?

Early-stage founders move fast—and accidentally ship launch pages, Meta ads, and pricing flows with pre-checked GDPR consent boxes, silent AI model-training footer clauses, fake countdown timers, unqualified *"100% Eco-Friendly"* claims, or *"1-click signup vs. 15-min call to cancel"* traps. A single CNIL, DGCCRF, CMA, or FTC warning can derail a seed-stage launch.

**LaunchGate** acts as an adversarial pre-launch regulator simulator that:
1. Scans copy & live staging HTML in **0 tokens** using deterministic regex + DOM rules.
2. Grounds every critique via **BM25 + jurisdiction-weighted retrieval** over **35 curated real statutory articles** (`src/data/legal-corpus.json`) and **18 historical enforcement precedents** (`src/data/enforcement-cases.json`).
3. Orchestrates **4 specialized AI agents** with strict Zod validation.
4. Enforces a **Mandatory Human-Judgment Pause Gate**—physically blocking export until the founder revises, defends (under Agent 3 pushback), or escalates every risk to counsel.
5. Signs the approved copy & rationales with a real **Web Crypto SHA-256 digest**—and includes a live **1-Character Tamper Test** that immediately invalidates approval if copy changes post-sign-off.

---

## Architecture & 4-Agent Pipeline

1. **Deterministic Pre-Flight Scanner (`src/lib/deterministic-scanner.ts` · 0 tokens):** Catches pre-checked boxes (`[x]` or `<input type="checkbox" checked>`), silent AI training clauses, guaranteed-ROI claims, fake countdowns, greenwashing, undisclosed influencer quotes, hidden auto-renewals, and asymmetric cancellation.
2. **BM25 & Jurisdiction-Weighted Retriever (`src/lib/retriever.ts`):** Matches copy + pre-flight signals against 35 statutory articles & 18 real fines (CNIL v. Google €150M, Garante v. OpenAI, FTC v. Epic Games \$245M, FTC v. DoNotPay, UK CMA v. Emma Sleep, DGCCRF influencer sweep, etc.).
3. **Agent 1 — Claim Extractor (`src/lib/agents/claim-extractor.ts`):** Pulls testable claims, consent boxes, pricing terms, and legitimate safeguards.
4. **Agent 2 — Adversarial Red-Team Auditor (`src/lib/agents/red-team-auditor.ts`):** Produces regulator attack scenarios, exact verbatim quotes, clickable legal citation pills, enforcement precedents, safe rewrites, and **Counter-Evidence / Ambiguity Questions** where the AI refuses to guess.
5. **Agent 3 — Human-Checkpoint Adjudicator (`src/lib/agents/adjudicator.ts`):** Evaluates the founder's typed defense during the Pause Gate; pushes back on lazy excuses (*"everyone does it"*, *"just ignore"*) and accepts verified operational controls.
6. **Agent 4 — Report Compiler & SHA-256 Decision Lock (`src/lib/agents/report-compiler.ts` & `src/lib/crypto-lock.ts`):** Computes canonical JSON SHA-256 hash (`crypto.subtle.digest`) and generates Markdown + Print-to-PDF Clearance Certificates.

---

## Strict Equal Access AI Policy (Zero Paid Models)

LaunchGate strictly uses **free-tier / open-weight** inference at **\$0.00 runtime cost**:
- **Primary:** Groq Free Tier (`llama-3.3-70b-versatile` for reasoning, `llama-3.1-8b-instant` for fast extraction)
- **Optional Fallback:** Google AI Studio Free Tier (`gemini-2.5-flash`)
- **Resilient Demo Guarantee:** If no API key is configured—or if a free-tier rate limit occurs during judging—the backend smoothly switches to **Offline Grounded Mode** (`Rule Engine + BM25 + 35-Article Corpus`) with a visible UI badge, guaranteeing **zero crashes**.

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

Open `http://localhost:3000` for the 3-pane LaunchGate workbench, or `http://localhost:3000/submission` for the **HETIC 2026 Judge Pack** (Interactive Architecture SVG, AI Disclosure Table, Time-Saved Breakdown, and Responsible AI Statement).

### Obtaining Free API Keys
- **Groq Free Tier (Recommended):** Visit [https://console.groq.com/keys](https://console.groq.com/keys), sign in (no credit card required), create an API key, and set `GROQ_API_KEY=...` in `.env.local`.
- **Google AI Studio Free Tier (Optional Fallback):** Visit [https://aistudio.google.com/apikey](https://aistudio.google.com/apikey), generate a key, and set `GEMINI_API_KEY=...` in `.env.local`.

---

## Verification & Testing

```bash
npx tsc --noEmit   # Strict TypeScript check
npm test           # Vitest unit tests (scanner, retriever, SHA-256 tamper, gate lock)
npm run lint       # ESLint check
npm run build      # Production Next.js build
```

---

## 2-Minute Vercel Deployment

1. Push this repository to GitHub.
2. Import the repository in [Vercel](https://vercel.com/new) (Framework Preset: **Next.js** — zero database or external services required).
3. Under **Environment Variables**, add `GROQ_API_KEY` (and optionally `GEMINI_API_KEY`).
4. Click **Deploy**. LaunchGate deploys as a single serverless Next.js application.
