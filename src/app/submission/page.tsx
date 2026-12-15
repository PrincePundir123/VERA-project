import {
  AlertTriangle,
  Bot,
  Clock,
  Cpu,
  Lock,
  Scale,
  ShieldCheck,
  UserCheck,
} from "lucide-react";
import { ArchitectureDiagram } from "@/components/ArchitectureDiagram";
import { TopTelemetryBar } from "@/components/TopTelemetryBar";
import { ENFORCEMENT_CASES, LEGAL_CORPUS } from "@/data/corpus-loader";
import { buildTimeSavedBreakdown } from "@/lib/agents/report-compiler";

const AI_DISCLOSURE_ROWS = [
  {
    stage: "Pre-Flight Scanner & BM25 Retriever",
    provider: "Local Deterministic Engine",
    model: "Regex + DOM Parser + BM25",
    tier: "Zero-Token Local",
    role: "Detects consent/urgency/greenwashing traps and retrieves top statutory articles",
    estTokens: "0 tokens",
    cost: "$0.00",
  },
  {
    stage: "Agent 1 · Claim Extractor",
    provider: "Groq Free Tier (Fallback: Gemini Free / Offline)",
    model: "openai/gpt-oss-20b",
    tier: "Free Open-Weight",
    role: "Extracts testable claims, consent flows, pricing terms, and legitimate safeguards",
    estTokens: "~2,400 tokens / audit",
    cost: "$0.00",
  },
  {
    stage: "Agent 2 · Adversarial Red-Team Auditor",
    provider: "Groq Free Tier (Fallback: Gemini Free / Offline)",
    model: "openai/gpt-oss-120b",
    tier: "Free Open-Weight",
    role: "Generates regulator attack scenarios, Counter-Evidence questions & compliant rewrites",
    estTokens: "~5,800 tokens / audit",
    cost: "$0.00",
  },
  {
    stage: "Agent 3 · Human-Checkpoint Adjudicator",
    provider: "Groq Free Tier (Fallback: Gemini Free / Offline)",
    model: "openai/gpt-oss-120b",
    tier: "Free Open-Weight",
    role: "Critically evaluates founder defenses; pushes back on weak excuses before gate unlock",
    estTokens: "~900 tokens / challenge",
    cost: "$0.00",
  },
  {
    stage: "Agent 4 · Report Compiler & Crypto Lock",
    provider: "Local Deterministic + Web Crypto",
    model: "SHA-256 Canonical Serializer",
    tier: "Zero-Token Local",
    role: "Compiles approved copy, time-saved metrics, Markdown/PDF cert & tamper-proof digest",
    estTokens: "0 tokens",
    cost: "$0.00",
  },
];

const JUDGMENT_MATRIX = [
  {
    area: "Consent & Cookie Flows (GDPR Art. 7, ePrivacy)",
    agentAutomates:
      "Detects pre-checked checkboxes in copy & HTML DOM; retrieves CNIL/EDPB precedents.",
    founderDecides:
      "Confirms whether GeoIP disables pre-checks in production or approves unbundled opt-in rewrite.",
  },
  {
    area: "AI Training & Data Use (GDPR Art. 5/6, FTC)",
    agentAutomates:
      "Flags buried footer clauses permitting foundation model training on workspace inputs.",
    founderDecides:
      "Verifies workspace admin opt-in/opt-out architecture or revises clause to default-off.",
  },
  {
    area: "Urgency & Scarcity (UCPD Annex I, UK CMA, DSA Art. 25)",
    agentAutomates:
      "Catches 'Only 2 left' and '04:59' countdown traps; links Emma Sleep & DGCCRF cases.",
    founderDecides:
      "Proves timer is tied to real warehouse inventory API & fixed campaign end date, or removes it.",
  },
  {
    area: "Green & ROI Claims (EmpCo 2024/825, FTC Sec. 5)",
    agentAutomates:
      "Flags '100% Eco-Friendly', 'Climate Neutral', and 'Guaranteed 10x ROI' hyperbole.",
    founderDecides:
      "Supplies accredited ISO 14040 LCA / empirical cohort proof, or narrows copy to factual scope.",
  },
  {
    area: "India DPDP Act 2023, CCPA Dark Patterns & SEBI/ASCI",
    agentAutomates:
      "Detects pre-checked WhatsApp opt-ins, ₹ basket sneaking, fake timers, assured-APY ads & omitted influencer disclosures.",
    founderDecides:
      "Confirms Mumbai grievance contact, explicit opt-in fee UX, upfront RBI KFS & ASCI Paid Promotion tags.",
  },
  {
    area: "Final Launch Sign-Off & Risk Acceptance",
    agentAutomates:
      "Physically locks export/certificate until every finding has an explicit recorded resolution.",
    founderDecides:
      "Exercises final business & legal accountability, logs overrides, or escalates blockers to counsel.",
  },
];

export default function SubmissionJudgePackPage() {
  const timeSaved = buildTimeSavedBreakdown(1.6);

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#09090B] text-[#F4F4F5]">
      <TopTelemetryBar
        telemetry={null}
        extraAdjudicationTokens={0}
        activeNav="submission"
      />

      <main className="mx-auto max-w-[1320px] space-y-5 px-4 py-6 sm:px-6">
        <section className="lg-surface rounded-lg p-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="max-w-3xl">
              <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-wider">
                <span className="rounded border border-white/[0.08] bg-[#18181B] px-2 py-0.5 text-[#A1A1AA]">
                  HETIC 2026 · AI Agents for Founders
                </span>
                <span className="rounded border border-[#10B981]/35 bg-[#10B981]/10 px-2 py-0.5 text-[#10B981]">
                  Equal Access AI · $0.00 Runtime
                </span>
              </div>
              <h1 className="mt-3 text-xl font-semibold tracking-tight text-[#F4F4F5]">
                LaunchGate — Judge Pack & Disclosures
              </h1>
              <p className="mt-1.5 text-xs leading-relaxed text-[#A1A1AA]">
                4-agent pipeline, free open-weight model disclosures,{" "}
                {LEGAL_CORPUS.length}-article EU/UK/US/India statutory corpus,{" "}
                {ENFORCEMENT_CASES.length} real regulatory enforcement
                precedents, time-saved breakdown, mandatory Human Pause Gate,
                and Web Crypto SHA-256 verification.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="lg-elevated rounded-md px-3.5 py-2.5">
                <div className="font-mono text-lg font-semibold tabular-nums text-[#10B981]">
                  {timeSaved.savingsPercent}%
                </div>
                <div className="font-mono text-[10px] uppercase text-[#71717A]">
                  Faster
                </div>
              </div>
              <div className="lg-elevated rounded-md px-3.5 py-2.5">
                <div className="font-mono text-lg font-semibold tabular-nums text-[#38BDF8]">
                  {LEGAL_CORPUS.length}
                </div>
                <div className="font-mono text-[10px] uppercase text-[#71717A]">
                  Statutes
                </div>
              </div>
              <div className="lg-elevated rounded-md px-3.5 py-2.5">
                <div className="font-mono text-lg font-semibold tabular-nums text-[#F59E0B]">
                  $0.00
                </div>
                <div className="font-mono text-[10px] uppercase text-[#71717A]">
                  Per Audit
                </div>
              </div>
            </div>
          </div>
        </section>

        <ArchitectureDiagram />

        <section className="lg-surface rounded-lg p-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] pb-3">
            <div className="flex items-center gap-2">
              <Cpu className="h-4 w-4 text-[#38BDF8]" strokeWidth={1.75} />
              <h2 className="text-sm font-semibold text-[#F4F4F5]">
                Equal Access AI Model & Agent Disclosure Table
              </h2>
            </div>
            <span className="font-mono text-[10px] uppercase text-[#10B981]">
              Zero Paid-Only APIs
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-white/[0.08] font-mono text-[10px] uppercase text-[#71717A]">
                  <th className="py-2 pr-4">Stage / Agent</th>
                  <th className="py-2 pr-4">Provider</th>
                  <th className="py-2 pr-4">Model</th>
                  <th className="py-2 pr-4">Plan / Tier</th>
                  <th className="py-2 pr-4">Role</th>
                  <th className="py-2 pr-4">Est. Tokens</th>
                  <th className="py-2">Cost</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {AI_DISCLOSURE_ROWS.map((row) => (
                  <tr
                    key={row.stage}
                    className="transition-colors hover:bg-[#1E1E22]"
                  >
                    <td className="py-2.5 pr-4 font-medium text-[#F4F4F5]">
                      {row.stage}
                    </td>
                    <td className="py-2.5 pr-4 text-[#A1A1AA]">
                      {row.provider}
                    </td>
                    <td className="py-2.5 pr-4 font-mono text-[11px] text-[#38BDF8]">
                      {row.model}
                    </td>
                    <td className="py-2.5 pr-4">
                      <span className="rounded border border-[#10B981]/30 bg-[#10B981]/10 px-1.5 py-0.5 font-mono text-[10px] text-[#10B981]">
                        {row.tier}
                      </span>
                    </td>
                    <td className="py-2.5 pr-4 text-[#A1A1AA]">{row.role}</td>
                    <td className="py-2.5 pr-4 font-mono text-[11px] tabular-nums text-[#F4F4F5]">
                      {row.estTokens}
                    </td>
                    <td className="py-2.5 font-mono text-[11px] font-semibold text-[#10B981]">
                      {row.cost}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 font-mono text-[10.5px] leading-relaxed text-[#71717A]">
            Fallback chains — Fast tier (Agent 1): openai/gpt-oss-20b →
            openai/gpt-oss-120b → qwen/qwen3.8-27b → llama-3.1-8b-instant.
            Reasoning tier (Agents 2 &amp; 3): openai/gpt-oss-120b →
            qwen/qwen3.8-27b → openai/gpt-oss-20b → llama-3.3-70b-versatile.
            Secondary Google AI Studio Free Tier fallback (non-open-weight):
            gemini-3.5-flash-lite → gemini-2.5-flash, followed by Offline
            Grounded Mode (deterministic-grounded-v1).
          </p>
        </section>

        <section className="lg-surface rounded-lg p-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] pb-3">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-[#38BDF8]" strokeWidth={1.75} />
              <h2 className="text-sm font-semibold text-[#F4F4F5]">
                Before vs. After Time-Saved ({timeSaved.manualHours}h →{" "}
                {timeSaved.launchGateMinutes}m)
              </h2>
            </div>
            <span className="font-mono text-[10px] text-[#A1A1AA]">
              270 min manual → ~1.6 min w/ LaunchGate
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-white/[0.08] font-mono text-[10px] uppercase text-[#71717A]">
                  <th className="py-2 pr-4">Pre-Launch Step</th>
                  <th className="py-2 pr-4">Manual</th>
                  <th className="py-2 pr-4">LaunchGate</th>
                  <th className="py-2">Mechanism</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {timeSaved.rows.map((row) => (
                  <tr
                    key={row.step}
                    className="transition-colors hover:bg-[#1E1E22]"
                  >
                    <td className="py-2.5 pr-4 font-medium text-[#F4F4F5]">
                      {row.step}
                    </td>
                    <td className="py-2.5 pr-4 font-mono tabular-nums text-[#F43F5E]">
                      {row.manualMinutes} min
                    </td>
                    <td className="py-2.5 pr-4 font-mono tabular-nums text-[#10B981]">
                      {row.launchGateSeconds} sec
                    </td>
                    <td className="py-2.5 text-[#A1A1AA]">{row.notes}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 font-mono text-[10.5px] leading-relaxed text-[#71717A]">
            Fallback chains — Fast tier (Agent 1): openai/gpt-oss-20b →
            openai/gpt-oss-120b → qwen/qwen3.8-27b → llama-3.1-8b-instant.
            Reasoning tier (Agents 2 &amp; 3): openai/gpt-oss-120b →
            qwen/qwen3.8-27b → openai/gpt-oss-20b → llama-3.3-70b-versatile.
            Secondary Google AI Studio Free Tier fallback (non-open-weight):
            gemini-3.5-flash-lite → gemini-2.5-flash, followed by Offline
            Grounded Mode (deterministic-grounded-v1).
          </p>
        </section>

        <section className="lg-surface rounded-lg p-5">
          <div className="mb-3 flex items-center gap-2 border-b border-white/[0.08] pb-3">
            <Scale className="h-4 w-4 text-[#F59E0B]" strokeWidth={1.75} />
            <h2 className="text-sm font-semibold text-[#F4F4F5]">
              Human vs. Agent Judgment Matrix
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
            {JUDGMENT_MATRIX.map((item) => (
              <div key={item.area} className="lg-elevated rounded-md p-3.5 text-xs">
                <h3 className="font-semibold text-[#F4F4F5]">{item.area}</h3>
                <div className="mt-2.5 flex items-start gap-2 text-[11px] leading-relaxed text-[#A1A1AA]">
                  <Bot
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#38BDF8]"
                    strokeWidth={1.75}
                  />
                  <span>
                    <strong className="text-[#38BDF8]">Agent:</strong>{" "}
                    {item.agentAutomates}
                  </span>
                </div>
                <div className="mt-2 flex items-start gap-2 text-[11px] leading-relaxed text-[#F4F4F5]">
                  <UserCheck
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#F59E0B]"
                    strokeWidth={1.75}
                  />
                  <span>
                    <strong className="text-[#F59E0B]">Founder:</strong>{" "}
                    {item.founderDecides}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="lg-surface rounded-lg p-5 text-xs">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#F4F4F5]">
              <AlertTriangle
                className="h-4 w-4 text-[#F59E0B]"
                strokeWidth={1.75}
              />
              <span>Responsible AI & Non-Legal-Advice Disclaimer</span>
            </div>
            <ul className="mt-3 list-disc space-y-2 pl-4 leading-relaxed text-[#A1A1AA]">
              <li>
                <strong className="text-[#F4F4F5]">Not Legal Advice:</strong>{" "}
                LaunchGate is an adversarial red-teaming and decision-logging
                workbench, not a substitute for qualified EU/UK/US/India counsel.
              </li>
              <li>
                <strong className="text-[#F4F4F5]">
                  Anti-Hallucination Grounding:
                </strong>{" "}
                All citations are constrained to the {LEGAL_CORPUS.length}-article statutory corpus
                (GDPR, DSA, AI Act Art. 50, EmpCo 2024/825, UK DMCC 2024, FTC, India DPDP Act 2023, CCPA Dark Patterns & Greenwashing, ASCI, SEBI/RBI).
              </li>
              <li>
                <strong className="text-[#F4F4F5]">
                  Mandatory Human Accountability:
                </strong>{" "}
                LaunchGate never auto-publishes or auto-approves copy; founders
                must adjudicate every finding or escalate blockers.
              </li>
            </ul>
          </div>

          <div className="lg-surface rounded-lg p-5 text-xs">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#F4F4F5]">
              <Lock className="h-4 w-4 text-[#10B981]" strokeWidth={1.75} />
              <span>Privacy Posture, SSRF Security & Limitations</span>
            </div>
            <ul className="mt-3 list-disc space-y-2 pl-4 leading-relaxed text-[#A1A1AA]">
              <li>
                <strong className="text-[#F4F4F5]">
                  Zero Server-Side Persistence:
                </strong>{" "}
                No database is used. Copy, rationales, and SHA-256 receipts
                stay in the browser session.
              </li>
              <li>
                <strong className="text-[#F4F4F5]">
                  SSRF-Hardened Scraper:
                </strong>{" "}
                DNS resolution validates every host and blocks loopback, RFC1918
                private ranges, and cloud metadata IPs.
              </li>
              <li>
                <strong className="text-[#F4F4F5]">Known Limitations:</strong>{" "}
                Bot-walled SPAs may block server HTML fetch (use Paste Copy);
                free-tier rate limits smoothly fall back to Offline Grounded
                Mode.
              </li>
            </ul>
          </div>
        </section>

        <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.08] pt-4 text-[11px] text-[#71717A]">
          <span className="flex items-center gap-1.5">
            <ShieldCheck
              className="h-3.5 w-3.5 text-[#10B981]"
              strokeWidth={1.75}
            />
            HETIC 2026 — AI Agents for Founders Challenge
          </span>
          <span className="font-mono">
            LaunchGate · Equal Access Open-Weight Stack
          </span>
        </footer>
      </main>
    </div>
  );
}
