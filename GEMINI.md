# LaunchGate — Engineering, Compliance & UI Standards

## Tech Stack & Architecture
- **Framework:** Next.js (App Router), React, TypeScript (`"strict": true` in `tsconfig.json`).
- **Styling & Motion:** Tailwind CSS v4, Framer Motion for purposeful state/layout transitions, `lucide-react` for all iconography.
- **AI & Cryptography:** `@google/genai` (primary) with deterministic fallback handling for free-tier rate limits; native Web Crypto API (`crypto.subtle.digest('SHA-256', ...)`) for tamper-evident audit logs.
- **Code Hygiene:** Write clean, self-documenting, comment-free production code. Never leave `// TODO`, `// FIXME`, stubbed handlers, or truncated files.

## Visual & UI Craft
- **Palette:** High-contrast obsidian and monochrome dark surfaces (`#050505` canvas, `#0C0C0E` elevated cards, `1px` `border-white/10` crisp glassmorphic borders, `#FAFAFA` primary text, `#A1A1AA` secondary text). Reserve semantic accents strictly for compliance status (`emerald-400` verified, `amber-400` human gate required, `rose-400` blocked/tampered).
- **Typography & Data:** Enforce clear typographic hierarchy and `tabular-nums` (`font-mono`) on all SHA-256 hashes, timestamps, risk scores, and rule IDs.
- **States & Feedback:** Every async action and view must include dimension-matched shimmer skeletons, designed empty states with a primary action, disabled pending states, and non-blocking toast notifications. Never use raw emojis as UI icons.

## Domain Guardrails (Compliance & Audit Integrity)
- **Deterministic First:** Run rule-based EU/UK/US compliance checks synchronously before invoking any LLM so hard regulatory violations are caught deterministically.
- **Human-Judgment Gates:** High-risk or ambiguous flags must pause execution in a `PENDING_HUMAN_REVIEW` state requiring explicit operator sign-off (Approve / Reject / Override with rationale).
- **Tamper-Evident Ledger:** Hash every evaluation payload, decision, and human override using SHA-256 chained to the previous record's hash, and provide a one-click integrity verifier that detects any manual state tampering.

## Mandatory Antigravity Verification Loop
You are NOT finished after writing or editing files. Before concluding any turn, you MUST execute this sequence:
1. Run `npx tsc --noEmit` and resolve every TypeScript error.
2. Run `npm run build` and fix all build or lint failures.
3. Start the dev server, open the live URL in the browser preview, click through the primary user flow, and verify zero runtime or console errors.
