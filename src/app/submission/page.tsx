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
    provider: "Groq Free Tier (Fallback: Offline)",
    model: "openai/gpt-oss-20b / qwen3.8",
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
    <div className="bg-studio-grid min-h-screen text-[#FAFAFA]">
      <TopTelemetryBar
        telemetry={null}
        extraAdjudicationTokens={0}
        activeNav="submission"
      />

      <main className="mx-auto max-w-[1340px] space-y-6 px-4 py-7 sm:px-6">
        {/* Hero Dossier Header */}
        <section className="studio-panel rounded-2xl p-6 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-6">
            <div className="max-w-3xl">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full border border-[#38BDF8]/35 bg-[#38BDF8]/10 px-3 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#7DD3FC]">
                  HETIC 2026 · AI Agents for Founders
                </span>
                <span className="rounded-full border border-[#10B981]/35 bg-[#10B981]/10 px-3 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#6EE7B7]">
                  Strict Equal Access AI · $0.00 Runtime
                </span>
              </div>
              <h1 className="font-editorial mt-4 text-3xl leading-[1.08] tracking-tight text-[#FAFAFA] sm:text-4xl">
                LaunchGate —{" "}
                <span className="italic text-[#A1A1AA]">
                  Judge Pack & Architectural Disclosures
                </span>
              </h1>
              <p className="mt-3 text-xs leading-relaxed text-[#A1A1AA] sm:text-[13px]">
                Complete jury verification dossier: 4-agent pipeline, Equal
                Access free-tier open-weight models, {LEGAL_CORPUS.length}
                -article EU/UK/US statutory corpus, {ENFORCEMENT_CASES.length}{" "}
                real enforcement precedents, Time-Saved methodology, mandatory
                Human Pause Gate, and Web Crypto SHA-256 tamper verification.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2.5 text-center">
              <div className="studio-subpanel rounded-xl px-4 py-3">
                <div className="font-mono text-2xl font-bold tabular-nums text-[#10B981]">
                  {timeSaved.savingsPercent}%
                </div>
                <div className="mt-0.5 font-mono text-[10px] uppercase tracking-wider text-[#8E8E98]">
                  Faster
                </div>
              </div>
              <div className="studio-subpanel rounded-xl px-4 py-3">
                <div className="font-mono text-2xl font-bold tabular-nums text-[#38BDF8]">
                  {LEGAL_CORPUS.length}
                </div>
                <div className="mt-0.5 font-mono text-[10px] uppercase tracking-wider text-[#8E8E98]">
                  Statutes
                </div>
              </div>
              <div className="studio-subpanel rounded-xl px-4 py-3">
                <div className="font-mono text-2xl font-bold tabular-nums text-[#F59E0B]">
                  $0.00
                </div>
                <div className="mt-0.5 font-mono text-[10px] uppercase tracking-wider text-[#8E8E98]">
                  Per Audit
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 1. Interactive SVG Architecture Diagram */}
        <ArchitectureDiagram />

        {/* 2. AI Disclosure Table */}
        <section className="studio-panel rounded-2xl p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] pb-3.5">
            <div className="flex items-center gap-2">
              <Cpu className="h-4 w-4 text-[#38BDF8]" />
              <h2 className="text-sm font-semibold text-[#FAFAFA]">
                Equal Access AI Model & Agent Disclosure Table
              </h2>
            </div>
            <span className="rounded-full border border-[#10B981]/30 bg-[#10B981]/10 px-2.5 py-0.5 font-mono text-[10px] text-[#6EE7B7]">
              Zero Paid-Only APIs
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-white/[0.08] font-mono text-[10px] uppercase tracking-wider text-[#8E8E98]">
                  <th className="py-2.5 pr-4">Stage / Agent</th>
                  <th className="py-2.5 pr-4">Provider</th>
                  <th className="py-2.5 pr-4">Model</th>
                  <th className="py-2.5 pr-4">Plan / Tier</th>
                  <th className="py-2.5 pr-4">Role</th>
                  <th className="py-2.5 pr-4">Est. Tokens</th>
                  <th className="py-2.5">Cost</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {AI_DISCLOSURE_ROWS.map((row) => (
                  <tr
                    key={row.stage}
                    className="transition hover:bg-white/[0.02]"
                  >
                    <td className="py-3 pr-4 font-semibold text-[#FAFAFA]">
                      {row.stage}
                    </td>
                    <td className="py-3 pr-4 text-[#D4D4D8]">{row.provider}</td>
                    <td className="py-3 pr-4 font-mono text-[11px] text-[#7DD3FC]">
                      {row.model}
                    </td>
                    <td className="py-3 pr-4">
                      <span className="rounded-full border border-[#10B981]/30 bg-[#10B981]/10 px-2 py-0.5 font-mono text-[10px] text-[#6EE7B7]">
                        {row.tier}
                      </span>
                    </td>
                    <td className="py-3 pr-4 text-[#A1A1AA]">{row.role}</td>
                    <td className="py-3 pr-4 font-mono text-[11px] tabular-nums text-[#D4D4D8]">
                      {row.estTokens}
                    </td>
                    <td className="py-3 font-mono text-[11px] font-semibold text-[#10B981]">
                      {row.cost}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* 3. Before vs. After Time-Saved Breakdown */}
        <section className="studio-panel rounded-2xl p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] pb-3.5">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-[#38BDF8]" />
              <h2 className="text-sm font-semibold text-[#FAFAFA]">
                Before vs. After Time-Saved Methodology ({timeSaved.manualHours}{" "}
                hrs → {timeSaved.launchGateMinutes} min)
              </h2>
            </div>
            <span className="rounded-full border border-[#38BDF8]/30 bg-[#38BDF8]/10 px-2.5 py-0.5 font-mono text-[10.5px] text-[#7DD3FC]">
              270 min manual → ~1.6 min w/ LaunchGate
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-white/[0.08] font-mono text-[10px] uppercase tracking-wider text-[#8E8E98]">
                  <th className="py-2.5 pr-4">Pre-Launch Compliance Step</th>
                  <th className="py-2.5 pr-4">Manual Founder / Counsel</th>
                  <th className="py-2.5 pr-4">LaunchGate</th>
                  <th className="py-2.5">Mechanism</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {timeSaved.rows.map((row) => (
                  <tr
                    key={row.step}
                    className="transition hover:bg-white/[0.02]"
                  >
                    <td className="py-3 pr-4 font-medium text-[#FAFAFA]">
                      {row.step}
                    </td>
                    <td className="py-3 pr-4 font-mono tabular-nums text-[#FDA4AF]">
                      {row.manualMinutes} min
                    </td>
                    <td className="py-3 pr-4 font-mono tabular-nums text-[#10B981]">
                      {row.launchGateSeconds} sec
                    </td>
                    <td className="py-3 text-[#A1A1AA]">{row.notes}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* 4. Human vs. Agent Judgment Matrix */}
        <section className="studio-panel rounded-2xl p-6">
          <div className="mb-4 flex items-center gap-2 border-b border-white/[0.08] pb-3.5">
            <Scale className="h-4 w-4 text-[#F59E0B]" />
            <h2 className="text-sm font-semibold text-[#FAFAFA]">
              Human vs. Agent Judgment Matrix (Why the Pause Gate Exists)
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
            {JUDGMENT_MATRIX.map((item) => (
              <div
                key={item.area}
                className="studio-subpanel flex flex-col justify-between rounded-xl p-4 text-xs"
              >
                <div>
                  <h3 className="font-semibold text-[#FAFAFA]">{item.area}</h3>
                  <div className="mt-3 flex items-start gap-2 text-[11px] leading-relaxed text-[#A1A1AA]">
                    <Bot className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#38BDF8]" />
                    <span>
                      <strong className="text-[#7DD3FC]">Agent:</strong>{" "}
                      {item.agentAutomates}
                    </span>
                  </div>
                  <div className="mt-2.5 flex items-start gap-2 text-[11px] leading-relaxed text-[#E4E4E7]">
                    <UserCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#F59E0B]" />
                    <span>
                      <strong className="text-[#FCD34D]">Founder:</strong>{" "}
                      {item.founderDecides}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 5. Responsible AI & Limitations Statement */}
        <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="studio-panel rounded-2xl p-6 text-xs">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#FAFAFA]">
              <AlertTriangle className="h-4 w-4 text-[#F59E0B]" />
              <span>Responsible AI & Explicit Non-Legal-Advice Disclaimer</span>
            </div>
            <ul className="mt-3.5 list-disc space-y-2.5 pl-4 leading-relaxed text-[#D4D4D8]">
              <li>
                <strong>Not Legal Advice:</strong> LaunchGate is a pre-launch
                adversarial compliance red-teaming tool, not a law firm or
                substitute for qualified EU/UK/US counsel.
              </li>
              <li>
                <strong>Anti-Hallucination Grounding:</strong> Every citation is
                constrained to a curated 35-article statutory corpus (updated
                through 2024–2026 frameworks including EU AI Act Art. 50, EmpCo
                Directive 2024/825, and UK DMCC Act 2024).
              </li>
              <li>
                <strong>Mandatory Human Accountability:</strong> The AI never
                auto-publishes or auto-approves copy; founders must adjudicate
                every risk and can escalate blockers with counsel questions.
              </li>
            </ul>
          </div>

          <div className="studio-panel rounded-2xl p-6 text-xs">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#FAFAFA]">
              <Lock className="h-4 w-4 text-[#10B981]" />
              <span>Privacy Posture, SSRF Security & Known Limitations</span>
            </div>
            <ul className="mt-3.5 list-disc space-y-2.5 pl-4 leading-relaxed text-[#D4D4D8]">
              <li>
                <strong>Zero Server-Side Persistence:</strong> No database is
                used. Founder copy, rationales, and SHA-256 receipts live in the
                browser session only and are never stored server-side.
              </li>
              <li>
                <strong>SSRF-Hardened URL Fetcher:</strong> Live URL scraping
                validates DNS records and blocks loopback, RFC1918 private
                networks, and cloud metadata IPs.
              </li>
              <li>
                <strong>Known Failure Modes:</strong> Heavy client-rendered SPAs
                or bot-walled sites may block server-side HTML fetch (mitigated
                by direct copy paste); free-tier LLM rate limits automatically
                fall back to Offline Grounded Mode without crashing.
              </li>
            </ul>
          </div>
        </section>

        <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.08] pt-4 text-[11px] text-[#8E8E98]">
          <span className="flex items-center gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5 text-[#10B981]" />
            Built for HETIC 2026 — AI Agents for Founders Challenge
          </span>
          <span className="font-mono">
            LaunchGate v1.0 · Equal Access Open-Weight Stack
          </span>
        </footer>
      </main>
    </div>
  );
}
