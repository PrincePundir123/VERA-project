"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  AlertOctagon,
  ArrowUpRight,
  BookMarked,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Gavel,
  HelpCircle,
  Lock,
  Radar,
  Scale,
  ShieldCheck,
} from "lucide-react";
import { getCaseById } from "@/data/corpus-loader";
import { FOUNDER_PRESETS } from "@/data/founder-presets";
import type {
  ClearedClaim,
  EnforcementCase,
  FindingDecision,
  FounderPreset,
  RedTeamFinding,
  Severity,
} from "@/types/launchgate";

interface FindingsFeedProps {
  findings: RedTeamFinding[];
  clearedClaims: ClearedClaim[];
  decisions: Record<string, FindingDecision>;
  selectedFindingId: string | null;
  onSelectFinding: (findingId: string) => void;
  onOpenCitation: (articleId: string, precedent?: EnforcementCase | null) => void;
  onSelectPreset: (preset: FounderPreset) => void;
  isAuditing: boolean;
}

const SEVERITY_BADGE: Record<Severity, string> = {
  CRITICAL: "border-[#F43F5E]/50 bg-[#F43F5E]/15 text-[#FDA4AF]",
  HIGH: "border-[#F59E0B]/50 bg-[#F59E0B]/15 text-[#FCD34D]",
  MEDIUM: "border-[#38BDF8]/40 bg-[#38BDF8]/10 text-[#7DD3FC]",
};

const SEVERITY_BAR: Record<Severity, string> = {
  CRITICAL: "bg-[#F43F5E]",
  HIGH: "bg-[#F59E0B]",
  MEDIUM: "bg-[#38BDF8]",
};

function getDecisionBadge(decision?: FindingDecision) {
  switch (decision?.status) {
    case "APPROVED_REVISION":
      return {
        label: "REVISION APPROVED",
        className: "border-[#10B981]/50 bg-[#10B981]/15 text-[#6EE7B7]",
      };
    case "CLOSED_FOUNDER_VERIFIED":
      return {
        label: "CLOSED · VERIFIED",
        className: "border-[#10B981]/50 bg-[#10B981]/15 text-[#6EE7B7]",
      };
    case "OVERRIDDEN_RISK_ACCEPTED":
      return {
        label: "RISK OVERRIDE LOGGED",
        className: "border-[#F59E0B]/50 bg-[#F59E0B]/15 text-[#FCD34D]",
      };
    case "BLOCKER_COUNSEL_REQUIRED":
      return {
        label: "COUNSEL ESCALATED",
        className: "border-[#F43F5E]/50 bg-[#F43F5E]/15 text-[#FDA4AF]",
      };
    default:
      return {
        label: "AWAITING JUDGMENT",
        className: "border-[#F59E0B]/40 bg-[#F59E0B]/10 text-[#F59E0B]",
      };
  }
}

export function FindingsFeed({
  findings,
  clearedClaims,
  decisions,
  selectedFindingId,
  onSelectFinding,
  onOpenCitation,
  onSelectPreset,
  isAuditing,
}: FindingsFeedProps) {
  const [severityFilter, setSeverityFilter] = useState<"ALL" | Severity>("ALL");
  const [showCleared, setShowCleared] = useState(true);

  const filtered =
    severityFilter === "ALL"
      ? findings
      : findings.filter((f) => f.severity === severityFilter);

  if (isAuditing) {
    return (
      <section className="studio-panel flex min-h-[520px] flex-col items-center justify-center rounded-2xl p-8 text-center">
        <div className="relative flex h-14 w-14 items-center justify-center">
          <span className="absolute inset-0 animate-ping rounded-full bg-[#38BDF8]/20" />
          <span className="h-12 w-12 animate-spin rounded-full border-2 border-white/10 border-t-[#38BDF8]" />
        </div>
        <h3 className="font-editorial mt-5 text-2xl text-[#FAFAFA]">
          Cross-Examining Launch Copy…
        </h3>
        <p className="mt-2 max-w-md text-xs leading-relaxed text-[#A1A1AA]">
          Simulating EU CNIL, DGCCRF, UK CMA/DMCC, and US FTC enforcement
          reviews across 35 statutory articles and 18 historical precedents.
        </p>
      </section>
    );
  }

  if (findings.length === 0) {
    return (
      <section className="studio-panel overflow-hidden rounded-2xl p-6 sm:p-8">
        <div className="border-b border-white/[0.07] pb-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#38BDF8]/30 bg-[#38BDF8]/10 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-[#38BDF8]">
            <span>Pre-Launch Adversarial Red-Teamer</span>
          </div>
          <h1 className="font-editorial mt-4 text-3xl leading-[1.08] tracking-tight text-[#FAFAFA] sm:text-4xl">
            Audit every launch claim{" "}
            <span className="italic text-[#A1A1AA]">before regulators do.</span>
          </h1>
          <p className="mt-3 max-w-xl text-xs leading-relaxed text-[#A1A1AA]">
            LaunchGate pairs zero-token dark-pattern detection and BM25 legal
            retrieval with a mandatory Human-Judgment Pause Gate and Web Crypto
            SHA-256 sign-off—built on Equal Access open-weight models at $0.00.
          </p>
        </div>

        {/* 3-Step Visual Workflow Strip */}
        <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          <div className="studio-subpanel rounded-xl p-3">
            <Radar className="h-4 w-4 text-[#F43F5E]" />
            <div className="mt-2 text-xs font-semibold text-[#FAFAFA]">
              01 · Pre-Flight & BM25
            </div>
            <p className="mt-0.5 text-[11px] text-[#8E8E98]">
              35 real EU/UK/US statutes & 18 enforcement precedents.
            </p>
          </div>
          <div className="studio-subpanel rounded-xl p-3">
            <Scale className="h-4 w-4 text-[#F59E0B]" />
            <div className="mt-2 text-xs font-semibold text-[#FAFAFA]">
              02 · Human Pause Gate
            </div>
            <p className="mt-0.5 text-[11px] text-[#8E8E98]">
              Revise inline, debate Agent 3, or escalate to counsel.
            </p>
          </div>
          <div className="studio-subpanel rounded-xl p-3">
            <Lock className="h-4 w-4 text-[#10B981]" />
            <div className="mt-2 text-xs font-semibold text-[#FAFAFA]">
              03 · SHA-256 Lock
            </div>
            <p className="mt-0.5 text-[11px] text-[#8E8E98]">
              Cryptographic receipt with 1-char live tamper alert.
            </p>
          </div>
        </div>

        {/* Interactive Launchpad Preset Cards */}
        <div className="mt-6 space-y-2.5">
          <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.14em] text-[#8E8E98]">
            <span>Launch a 1-Click Red-Team Simulation</span>
            <span>3 Curated Scenarios</span>
          </div>
          <div className="grid grid-cols-1 gap-2.5">
            {FOUNDER_PRESETS.map((preset, idx) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => onSelectPreset(preset)}
                className="group studio-subpanel flex items-center justify-between gap-3 rounded-xl p-3.5 text-left transition hover:border-[#38BDF8]/50 hover:bg-[#38BDF8]/[0.04]"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[10px] text-[#38BDF8]">
                      0{idx + 1}
                    </span>
                    <span className="text-xs font-semibold text-[#FAFAFA]">
                      {preset.name}
                    </span>
                  </div>
                  <p className="mt-1 truncate text-[11px] text-[#8E8E98]">
                    Traps: {preset.trapHighlights.slice(0, 3).join(" · ")}
                  </p>
                </div>
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-[#A1A1AA] transition group-hover:border-[#38BDF8]/50 group-hover:bg-[#38BDF8] group-hover:text-[#060608]">
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="space-y-3.5">
      {/* Header + Severity Filter */}
      <div className="studio-panel flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3">
        <div>
          <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#F43F5E]">
            02 · Forensic Red-Team Dossier
          </span>
          <h2 className="mt-0.5 text-sm font-semibold text-[#FAFAFA]">
            Flagged Risks & Ambiguities ({findings.length})
          </h2>
        </div>

        <div className="flex items-center gap-1 rounded-xl border border-white/[0.08] bg-[#07070A] p-1">
          {(["ALL", "CRITICAL", "HIGH", "MEDIUM"] as const).map((level) => (
            <button
              key={level}
              type="button"
              onClick={() => setSeverityFilter(level)}
              className={`rounded-lg px-2.5 py-1 font-mono text-[10px] font-medium transition ${
                severityFilter === level
                  ? "bg-white/10 text-[#FAFAFA]"
                  : "text-[#8E8E98] hover:text-[#FAFAFA]"
              }`}
            >
              {level}
            </button>
          ))}
        </div>
      </div>

      {/* Findings List */}
      <div className="space-y-3">
        {filtered.map((finding, idx) => {
          const isSelected = selectedFindingId === finding.id;
          const decision = decisions[finding.id];
          const badge = getDecisionBadge(decision);
          const precedent = getCaseById(finding.precedentCaseId);

          return (
            <motion.article
              key={finding.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2, delay: idx * 0.04 }}
              onClick={() => onSelectFinding(finding.id)}
              className={`studio-panel relative cursor-pointer overflow-hidden rounded-2xl p-4 pl-5 transition-all ${
                isSelected
                  ? "border-[#38BDF8]/65 ring-1 ring-[#38BDF8]/40 shadow-[0_0_32px_-14px_rgba(56,189,248,0.55)]"
                  : "hover:border-white/15"
              }`}
            >
              {/* Left Severity Accent Hairline */}
              <span
                className={`absolute inset-y-0 left-0 w-1 ${
                  SEVERITY_BAR[finding.severity]
                }`}
              />

              {/* Card Header */}
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#8E8E98]">
                      RISK 0{idx + 1}
                    </span>
                    <span
                      className={`rounded-full border px-2 py-0.5 font-mono text-[9.5px] font-semibold ${
                        SEVERITY_BADGE[finding.severity]
                      }`}
                    >
                      {finding.severity}
                    </span>
                    {isSelected && (
                      <span className="font-mono text-[10px] text-[#38BDF8]">
                        ● Active in Gate
                      </span>
                    )}
                  </div>
                  <h3 className="text-[14px] font-semibold tracking-tight text-[#FAFAFA]">
                    {finding.title}
                  </h3>
                </div>

                <span
                  className={`rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-medium ${badge.className}`}
                >
                  {badge.label}
                </span>
              </div>

              {/* Exhibit: Verbatim Offending Quote */}
              <div className="mt-3 rounded-xl border border-[#F43F5E]/25 bg-[#F43F5E]/[0.05] px-3.5 py-2.5">
                <div className="mb-1 flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.14em] text-[#FDA4AF]">
                  <AlertOctagon className="h-3 w-3 text-[#F43F5E]" />
                  <span>Exhibit · Flagged Copy</span>
                </div>
                <p className="font-mono text-xs leading-relaxed text-[#FAFAFA]">
                  &ldquo;{finding.verbatimQuote}&rdquo;
                </p>
              </div>

              {/* Regulator Attack Scenario */}
              <p className="mt-3 text-xs leading-relaxed text-[#D4D4D8]">
                {finding.regulatorAttackScenario}
              </p>

              {/* Clickable Legal Citation Pills + Precedent */}
              <div className="mt-3 flex flex-wrap items-center gap-1.5">
                {[finding.primaryArticleId, ...finding.relatedArticleIds].map(
                  (articleId, cIdx) => (
                    <button
                      key={articleId}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenCitation(
                          articleId,
                          cIdx === 0 ? precedent : null,
                        );
                      }}
                      className="flex items-center gap-1 rounded-full border border-[#38BDF8]/35 bg-[#38BDF8]/10 px-2.5 py-0.5 font-mono text-[10.5px] font-medium text-[#7DD3FC] transition hover:border-[#38BDF8]/70 hover:bg-[#38BDF8]/20"
                    >
                      <BookMarked className="h-3 w-3" />
                      <span>[{articleId}]</span>
                      <ArrowUpRight className="h-2.5 w-2.5 opacity-75" />
                    </button>
                  ),
                )}

                {precedent && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenCitation(finding.primaryArticleId, precedent);
                    }}
                    className="flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-0.5 text-[10.5px] text-[#A1A1AA] transition hover:border-[#F59E0B]/50 hover:text-[#FCD34D]"
                  >
                    <Gavel className="h-3 w-3 text-[#F59E0B]" />
                    <span>
                      {precedent.caseName} ({precedent.penalty})
                    </span>
                  </button>
                )}
              </div>

              {/* Counter-Evidence / Ambiguity Question */}
              <div className="mt-3 rounded-xl border border-[#F59E0B]/30 bg-[#F59E0B]/[0.05] px-3.5 py-2.5 text-xs">
                <div className="flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#F59E0B]">
                  <HelpCircle className="h-3.5 w-3.5" />
                  <span>Counter-Evidence Ambiguity (Human Required)</span>
                </div>
                <p className="mt-1 leading-relaxed text-[#FDE68A]">
                  {finding.counterEvidenceQuestion}
                </p>
              </div>
            </motion.article>
          );
        })}
      </div>

      {/* Verified / Nuanced Claims */}
      {clearedClaims.length > 0 && (
        <div className="studio-panel rounded-2xl p-4">
          <button
            type="button"
            onClick={() => setShowCleared((prev) => !prev)}
            className="flex w-full items-center justify-between text-left"
          >
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-[#10B981]" />
              <span className="text-xs font-semibold text-[#FAFAFA]">
                Verified / Nuanced Claims ({clearedClaims.length}) — Passed
                Critical Check
              </span>
            </div>
            {showCleared ? (
              <ChevronUp className="h-4 w-4 text-[#A1A1AA]" />
            ) : (
              <ChevronDown className="h-4 w-4 text-[#A1A1AA]" />
            )}
          </button>

          {showCleared && (
            <div className="mt-3 space-y-2 border-t border-white/[0.07] pt-3">
              {clearedClaims.map((claim) => (
                <div
                  key={claim.id}
                  className="rounded-xl border border-[#10B981]/25 bg-[#10B981]/[0.05] p-3 text-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="flex items-center gap-1.5 font-mono text-[10px] font-semibold text-[#6EE7B7]">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {claim.status === "LIKELY_COMPLIANT"
                        ? "LIKELY COMPLIANT"
                        : "VALID SAFEGUARD · KEEP PROOF"}
                    </span>
                    <button
                      type="button"
                      onClick={() => onOpenCitation(claim.relatedArticleId)}
                      className="font-mono text-[10px] text-[#38BDF8] hover:underline"
                    >
                      [{claim.relatedArticleId}] ↗
                    </button>
                  </div>
                  <p className="mt-1 font-mono text-[11px] text-[#FAFAFA]">
                    &ldquo;{claim.verbatimQuote}&rdquo;
                  </p>
                  <p className="mt-1 text-[11px] text-[#A1A1AA]">
                    {claim.explanation}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
