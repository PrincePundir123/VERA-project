# HETIC 2026 Devpost Submission Pack — LaunchGate

**Project Name:** LaunchGate — Founder GTM Geo-Compliance Red-Teamer  
**Tagline:** Adversarial pre-launch EU/UK/US/India marketing & privacy compliance red-teaming with a mandatory Human-Judgment Pause Gate, `.launchgate.json` CI lockfile, and SHA-256 tamper-proof sign-off.  
**Track:** AI Agents for Founders Challenge — HETIC 2026 (Including the €150 Human-Judgment Checkpoint Award Criteria)

---

## 1. Inspiration
Early-stage startup founders routinely ship landing pages, paid Meta ads, UPI/card checkouts, and SaaS pricing pages in a single weekend—unwittingly embedding pre-checked GDPR/DPDP consent boxes, buried AI model-training clauses, evergreen countdown timers, unqualified *"100% Eco-Friendly"* slogans, ₹199 checkout basket sneaking, assured-APY promises, or *"1-click signup / 15-min call to cancel"* traps. A single CNIL, DGCCRF, UK CMA, US FTC, India CCPA, or SEBI enforcement notice can freeze growth or wipe out a pre-seed runway. Existing LLM wrappers either hallucinate fake legal citations or silently auto-rewrite copy without teaching or requiring founder accountability.

## 2. What It Does
- **Zero-Friction Founder Onboarding:** Includes **4 one-click launch presets** (*PulseAI SaaS*, *VerdantGlow D2C Skincare France/EU*, *MetricFlow B2B Pricing*, and *KinetixFin India Wealth & UPI Checkout*), **5 target markets** (**EU**, **France / EU Marketing**, **UK**, **US**, **India**), **5 selectable Regulator Personas** (*All Regulators*, *CNIL France*, *DGCCRF FR*, *US FTC*, *India CCPA/DPDP*), raw copy input, and an **SSRF-hardened live URL scraper** (`/api/scrape`) that inspects real HTML DOM signals (`<input type="checkbox" checked>`, missing privacy links, countdown markup).
- **Grounded Multi-Agent Red-Teaming & India Coverage:** Pairs a **0-token deterministic pre-flight scanner** (covering consent dark patterns, HIPAA PHI, SEC/SEBI guaranteed yields, and `DET-IN-BASKET-SNEAKING-DRIP`) and **domain-aware BM25 jurisdiction-weighted retriever** (**43 curated statutory articles** + **22 real enforcement precedents**, including 8 Indian articles across **DPDP Act 2023 Secs. 5/6/9**, **CCPA Dark Patterns 2023**, **CPA 2019 Sec. 2(28)**, **CCPA Greenwashing 2024**, **CCPA/ASCI Influencer Rules**, and **SEBI/RBI Assured-Return & KFS rules** + 4 Indian cases) with **Agent 1 (Claim Extractor)** and **Agent 2 (Adversarial Red-Team Auditor)**. Every finding shows the exact flagged sentence, clickable statutory citation popovers (`[GDPR-Art7]`, `[DSA-Art25]`, `[FR-LoiInfluenceurs-2023]`, `[FTC-16CFR255]`, `[IN-DPDP-Sec6]`, `[IN-CCPA-DarkPatterns-2023]`, `[IN-SEBI-RBI-FinPromotions]`, etc.), linked real enforcement penalties, and a **Counter-Evidence / Ambiguity Question** where the AI explicitly refuses to guess.
- **Live Readiness Score, Regulator Lens & Inline Redline Diff:** Surfaces a live animated **Readiness Score (`initial → current` out of 100)** via Framer Motion alongside the active **Statutory Exposure band** and **Regulator Lens** badge, plus a **Redline Diff** modal showing struck-through flagged clauses next to emerald approved rewrites and 1-click **Copy Clean Copy**.
- **Mandatory Human-Judgment Pause Gate:** After the audit, the pipeline halts at `GATE LOCKED: AWAITING FOUNDER JUDGMENT`. Export and signing are physically blocked (`0 / N Risks Adjudicated`) until the founder resolves every finding via:
  1. **Revise & Accept Fix** (inline editable compliant rewrite)
  2. **Challenge / Adversarial Debate** (typed factual defense evaluated by **Agent 3 Adjudicator**, which pushes back on lazy excuses like *"everyone does it"* or logs `CLOSED — FOUNDER VERIFIED` for valid controls)
  3. **Escalate to Human Legal Counsel** (marks `BLOCKER — COUNSEL REQUIRED` + 2 sharp lawyer questions)
- **SHA-256 Lock, `.launchgate.json` CI Gate & Chained Audit History:** Web Crypto (`crypto.subtle.digest('SHA-256', ...)`) signs the canonical payload and computes `approvedCopySha256`. Modifying **even 1 single character** in the live Tamper Test box immediately flips the receipt to **RED: APPROVAL INVALIDATED** and locks exports. Founders can export a **two-tab CI Lock** (`.launchgate.json` + `.github/workflows/verify-launchgate.yml`) and inspect multi-launch cryptographic blocks inside the persistent **Chained Audit History Drawer** (Verify Chain, Simulate Tamper, Restore, Clear, market pills, and per-block lockfile download).

## 3. How We Built It
- **Stack:** Next.js App Router, TypeScript (`"strict": true`), Tailwind CSS v4, Framer Motion, Zod, Web Crypto API, Vitest.
- **Security & Privacy:** Zero external database; founder copy never persists server-side. `/api/scrape` resolves DNS and blocks loopback, RFC1918 private IPs, and cloud metadata endpoints (`169.254.169.254`) to prevent SSRF.
- **Equal Access AI Stack (`$0.00` runtime cost — Zero Paid-Only APIs):**

| Stage / Agent | Provider | Primary Model | Fallback Chain | Plan / Tier | Cost |
|---|---|---|---|---|---|
| Pre-Flight Scanner & BM25 Retriever | Local Deterministic Engine | Regex + DOM Parser + BM25 | Deterministic (`43` statutes / `22` cases) | Zero-Token Local | \$0.00 |
| Agent 1 · Claim Extractor | Groq Free Tier (Fallback: Gemini Free / Offline) | `openai/gpt-oss-20b` | `openai/gpt-oss-120b` → `qwen/qwen3.8-27b` → `llama-3.1-8b-instant` → `gemini-3.5-flash-lite` → `gemini-2.5-flash` → Offline Grounded | Free Open-Weight (Gemini free-tier fallback) | \$0.00 |
| Agent 2 · Adversarial Red-Team Auditor | Groq Free Tier (Fallback: Gemini Free / Offline) | `openai/gpt-oss-120b` | `qwen/qwen3.8-27b` → `openai/gpt-oss-20b` → `llama-3.3-70b-versatile` → `gemini-3.5-flash-lite` → `gemini-2.5-flash` → Offline Grounded | Free Open-Weight (Gemini free-tier fallback) | \$0.00 |
| Agent 3 · Human-Checkpoint Adjudicator | Groq Free Tier (Fallback: Gemini Free / Offline) | `openai/gpt-oss-120b` | `qwen/qwen3.8-27b` → `openai/gpt-oss-20b` → `llama-3.3-70b-versatile` → `gemini-3.5-flash-lite` → `gemini-2.5-flash` → Offline Grounded | Free Open-Weight (Gemini free-tier fallback) | \$0.00 |
| Agent 4 · Report Compiler & Crypto Lock | Local Deterministic + Web Crypto | SHA-256 Canonical Serializer | Local deterministic (`crypto.subtle.digest`) | Zero-Token Local | \$0.00 |

## 4. Before vs. After Time-Saved Methodology
| Compliance Step | Manual Process | LaunchGate |
|---|---|---|
| Multi-jurisdiction statutory lookup (43 articles) | 95 min | 2 sec |
| Dark-pattern & consent DOM audit | 45 min | 1 sec |
| Precedent matching & attack simulation | 60 min | 4 sec |
| Compliant copy drafting & ambiguity review | 45 min | ~60 sec |
| Audit trail & SHA-256 sign-off certificate | 25 min | 1 sec |
| **Total** | **270 min (4.5 hrs)** | **~1.6 min (99% faster)** |

## 5. Built-In Judge Pack (`/submission`)
Visit `/submission` in the live app for the interactive SVG Architecture Diagram, live Equal Access AI Model Disclosure Table, Time-Saved Breakdown, Human vs. Agent Judgment Matrix (including EU/UK/US/India), and Responsible AI & Non-Legal-Advice Limitations Statement.

## 6. 2-Minute Demo Script
1. **0:00–0:20 (Hook):** Show LaunchGate opening directly into the obsidian workbench—zero marketing bloat, `$0.00` Equal Access AI stack across EU, France, UK, US, and India.
2. **0:20–0:45 (Audit & Citations):** Click **KinetixFin India** (or **PulseAI**), point out the **0-token Pre-Flight Scanner**, **43-statute BM25 Retriever**, **Readiness Score + Statutory Exposure band**, and open an inline **Citation Popover** showing the exact statute + real enforcement penalty.
3. **0:45–1:15 (Human Pause Gate):** Show **Sign & Lock** physically locked (`0/N Adjudicated`). Challenge a finding with *"everyone does this"* to trigger **Agent 3 pushback**, then approve an inline rewrite and open **Redline Diff** (`Readiness` climbs toward `100/100`).
4. **1:15–1:45 (SHA-256 Tamper Test, CI Lock & Chain History):** Click **Sign & Lock** → change **1 single character** in *Post-Approval Tamper Test* → show instant **RED: Approval Invalidated** lock → restore → open **CI Lock** (`.launchgate.json` + GitHub Action `.yml`) and the **Chained Audit History Drawer**.
5. **1:45–2:00 (Judge Pack):** Switch to `/submission` to walk through the Architecture SVG, AI Disclosure Table, and Time-Saved breakdown.

## 7. Verification
All core modules—deterministic trap detection, domain-aware BM25 jurisdiction retrieval across EU/FR/UK/US/India, readiness & exposure scoring, multi-run chain integrity, canonical SHA-256 tamper invalidation, and human gate lock enforcement—are covered by **29 passing Vitest unit tests across 7 test files** (`npm test`) and verified with `npx tsc --noEmit`, `npm run lint`, and `npm run build`.
