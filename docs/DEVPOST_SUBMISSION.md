# HETIC 2026 Devpost Submission Pack — LaunchGate

**Project Name:** LaunchGate — Founder GTM Geo-Compliance Red-Teamer  
**Tagline:** Adversarial pre-launch EU/UK/US marketing & privacy compliance red-teaming with a mandatory Human-Judgment Pause Gate and SHA-256 tamper-proof sign-off.  
**Track:** AI Agents for Founders Challenge — HETIC 2026 (Including the €150 Human-Judgment Checkpoint Award Criteria)

---

## 1. Inspiration
Early-stage startup founders routinely ship landing pages, paid Meta ads, and SaaS pricing checkouts in a single weekend—unwittingly embedding pre-checked GDPR consent boxes, buried AI model-training clauses, evergreen countdown timers, unqualified *"100% Eco-Friendly"* slogans, or *"1-click signup / 15-min call to cancel"* traps. A single CNIL, DGCCRF, UK CMA, or US FTC enforcement notice can freeze growth or wipe out a pre-seed runway. Existing LLM wrappers either hallucinate fake legal citations or silently auto-rewrite copy without teaching or requiring founder accountability.

## 2. What It Does
- **Zero-Friction Founder Onboarding:** Includes **3 one-click launch presets** (*PulseAI SaaS*, *VerdantGlow D2C Skincare France/EU*, *MetricFlow B2B Pricing*), raw copy input, and an **SSRF-hardened live URL scraper** (`/api/scrape`) that inspects real HTML DOM signals (`<input type="checkbox" checked>`, missing privacy links, countdown markup).
- **Grounded Multi-Agent Red-Teaming:** Pairs a **0-token deterministic pre-flight scanner** and **BM25 jurisdiction-weighted retriever** (35 curated statutory articles + 18 real enforcement precedents) with **Agent 1 (Claim Extractor)** and **Agent 2 (Adversarial Red-Team Auditor)**. Every finding shows the exact flagged sentence, clickable statutory citation popovers (`[GDPR-Art7]`, `[DSA-Art25]`, `[FR-LoiInfluenceurs-2023]`, `[FTC-16CFR255]`, etc.), linked real enforcement penalties, and a **Counter-Evidence / Ambiguity Question** where the AI explicitly refuses to guess.
- **Mandatory Human-Judgment Pause Gate:** After the audit, the pipeline halts at `GATE LOCKED: AWAITING FOUNDER JUDGMENT`. Export and signing are physically blocked (`0 / N Risks Adjudicated`) until the founder resolves every finding via:
  1. **Revise & Accept Fix** (inline editable compliant rewrite)
  2. **Challenge / Adversarial Debate** (typed factual defense evaluated by **Agent 3 Adjudicator**, which pushes back on lazy excuses like *"everyone does it"* or logs `CLOSED — FOUNDER VERIFIED` for valid controls)
  3. **Escalate to Human Legal Counsel** (marks `BLOCKER — COUNSEL REQUIRED` + 2 sharp lawyer questions)
- **SHA-256 Cryptographic Lock & Live Tamper Detection:** Once unlocked, Web Crypto (`crypto.subtle.digest('SHA-256', ...)`) signs the canonical payload (`approvedCopy`, `targetMarkets`, `adjudicatedFindings`, `founderRationales`, `modelDisclosure`, `lockedAt`). Modifying **even 1 single character** in the live Tamper Test box immediately flips the receipt to **RED: APPROVAL INVALIDATED — COPY MODIFIED AFTER SIGN-OFF** and locks exports.

## 3. How We Built It
- **Stack:** Next.js App Router, TypeScript (strict), Tailwind CSS v4, Framer Motion, Zod, Web Crypto API, Vitest.
- **Equal Access AI Stack (`$0.00` runtime cost):** Groq Free Tier (`llama-3.3-70b-versatile` + `llama-3.1-8b-instant`), optional Google AI Studio Free Tier (`gemini-2.5-flash`), and an automatic **Offline Grounded Mode** (`Deterministic Rule Engine + BM25`) fallback so demos never crash under missing keys or rate limits.
- **Security & Privacy:** Zero external database; founder copy never persists server-side. `/api/scrape` resolves DNS and blocks loopback, RFC1918 private IPs, and cloud metadata endpoints (`169.254.169.254`) to prevent SSRF.

## 4. Before vs. After Time-Saved Methodology
| Compliance Step | Manual Process | LaunchGate |
|---|---|---|
| Multi-jurisdiction statutory lookup (35 articles) | 95 min | 2 sec |
| Dark-pattern & consent DOM audit | 45 min | 1 sec |
| Precedent matching & attack simulation | 60 min | 4 sec |
| Compliant copy drafting & ambiguity review | 45 min | ~60 sec |
| Audit trail & SHA-256 sign-off certificate | 25 min | 1 sec |
| **Total** | **270 min (4.5 hrs)** | **~1.6 min (99% faster)** |

## 5. Built-In Judge Pack (`/submission`)
Visit `/submission` in the live app for the interactive SVG Architecture Diagram, live AI Model Disclosure Table, Time-Saved Breakdown, Human vs. Agent Judgment Matrix, and Responsible AI & Non-Legal-Advice Limitations Statement.

## 6. Verification
All core modules—deterministic trap detection, BM25 jurisdiction retrieval, canonical SHA-256 tamper invalidation, and human gate lock enforcement—are covered by automated **Vitest** unit tests (`npm test`) and verified with `npx tsc --noEmit` and `npm run build`.
