"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  AlertOctagon,
  BookMarked,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Gavel,
  HelpCircle,
  Scale,
  ShieldCheck,
} from "lucide-react";
import { getCaseById } from "@/data/corpus-loader";
import type {
  ClearedClaim,
  EnforcementCase,
  FindingDecision,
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
  isAuditing: boolean;
}

const SEVERITY_STYLE: Record<Severity, string> = {
  CRITICAL: "border-[#F43F5E]/50 bg-[#F43F5E]/15 text-[#FDA4AF]",
  HIGH: "border-[#F59E0B]/50 bg-[#F59E0B]/15 text-[#FCD34D]",
  MEDIUM: "border-[#38BDF8]/40 bg-[#38BDF8]/10 text-[#7DD3FC]",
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
      <section className="studio-panel flex min-h-[420px] flex-col items-center justify-center rounded-xl p-8 text-center">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-[#27272A] border-t-[#F43F5E]" />
        <h3 className="mt-4 text-sm font-semibold text-[#FAFAFA]">
          Adversarial Red-Team Simulation Running...
        </h3>
        <p className="mt-1 max-w-md text-xs text-[#A1A1AA]">
          Cross-examining claims against 35 EU/UK/US statutory articles and 18
          historical CNIL, FTC, CMA, and DGCCRF enforcement actions.
        </p>
      </section>
    );
  }

  if (findings.length === 0) {
    return (
      <section className="studio-panel flex min-h-[420px] flex-col items-center justify-center rounded-xl p-8 text-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#27272A] bg-[#0C0C0F] text-[#38BDF8]">
          <Scale className="h-6 w-6" />
        </span>
        <h3 className="mt-4 text-base font-semibold text-[#FAFAFA]">
          Ready to Red-Team Your Launch Asset
        </h3>
        <p className="mt-1.5 max-w-md text-xs leading-relaxed text-[#A1A1AA]">
          Click any of the 3 Founder Launch Presets on the left (PulseAI,
          VerdantGlow, or MetricFlow) or paste your own copy / staging URL to
          surface statutory traps before regulators do.
        </p>
      </section>
    );
  }

  return (
    <section className="space-y-3">
      {/* Header + Severity Filter */}
      <div className="studio-panel flex flex-wrap items-center justify-between gap-2 rounded-xl px-4 py-3">
        <div>
          <h2 className="text-sm font-semibold text-[#FAFAFA]">
            2. Adversarial Red-Team Findings ({findings.length})
          </h2>
          <p className="text-[11px] text-[#A1A1AA]">
            Click any citation pill to inspect statute & precedent; select a
            card to adjudicate
          </p>
        </div>
        <div className="flex items-center gap-1">
          {(["ALL", "CRITICAL", "HIGH", "MEDIUM"] as const).map((level) => (
            <button
              key={level}
              type="button"
              onClick={() => setSeverityFilter(level)}
              className={`rounded-md border px-2 py-1 font-mono text-[10px] font-medium transition ${
                severityFilter === level
                  ? "border-[#FAFAFA]/40 bg-[#FAFAFA]/10 text-[#FAFAFA]"
                  : "border-[#27272A] bg-[#09090B] text-[#A1A1AA] hover:text-[#FAFAFA]"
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
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.18, delay: idx * 0.04 }}
              onClick={() => onSelectFinding(finding.id)}
              className={`studio-panel cursor-pointer rounded-xl p-4 transition ${
                isSelected
                  ? "border-[#38BDF8]/70 ring-1 ring-[#38BDF8]/40"
                  : "hover:border-[#3F3F46]"
              }`}
            >
              {/* Card Header */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded border px-1.5 py-0.5 font-mono text-[10px] font-semibold ${
                      SEVERITY_STYLE[finding.severity]
                    }`}
                  >
                    {finding.severity}
                  </span>
                  <span className="font-mono text-[11px] text-[#A1A1AA]">
                    #{idx + 1}
                  </span>
                  <h3 className="text-sm font-semibold text-[#FAFAFA]">
                    {finding.title}
                  </h3>
                </div>
                <span
                  className={`rounded-full border px-2 py-0.5 font-mono text-[10px] font-medium ${badge.className}`}
                >
                  {badge.label}
                </span>
              </div>

              {/* Verbatim Offending Quote */}
              <div className="mt-3 rounded-lg border-l-2 border-[#F43F5E] bg-[#F43F5E]/5 px-3 py-2">
                <div className="mb-1 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-[#FDA4AF]">
                  <AlertOctagon className="h-3 w-3 text-[#F43F5E]" />
                  Exact Flagged Copy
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
                      className="flex items-center gap-1 rounded-md border border-[#38BDF8]/40 bg-[#38BDF8]/10 px-2 py-0.5 font-mono text-[11px] font-medium text-[#38BDF8] transition hover:bg-[#38BDF8]/20"
                    >
                      <BookMarked className="h-3 w-3" />
                      <span>[{articleId}]</span>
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
                    className="flex items-center gap-1 rounded-md border border-[#27272A] bg-[#0C0C0F] px-2 py-0.5 text-[11px] text-[#A1A1AA] transition hover:border-[#F59E0B]/50 hover:text-[#FCD34D]"
                  >
                    <Gavel className="h-3 w-3 text-[#F59E0B]" />
                    <span>
                      {precedent.caseName} ({precedent.penalty})
                    </span>
                  </button>
                )}
              </div>

              {/* Counter-Evidence / Ambiguity Question */}
              <div className="mt-3 rounded-lg border border-[#F59E0B]/30 bg-[#F59E0B]/5 px-3 py-2 text-xs">
                <div className="flex items-center gap-1.5 font-semibold text-[#F59E0B]">
                  <HelpCircle className="h-3.5 w-3.5" />
                  <span>Counter-Evidence / Ambiguity (Human Needed)</span>
                </div>
                <p className="mt-1 leading-relaxed text-[#FDE68A]">
                  {finding.counterEvidenceQuestion}
                </p>
              </div>
            </motion.article>
          );
        })}
      </div>

      {/* Verified / Nuanced Claims (Non-False-Positive Test) */}
      {clearedClaims.length > 0 && (
        <div className="studio-panel rounded-xl p-4">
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
            <div className="mt-3 space-y-2 border-t border-[#27272A] pt-3">
              {clearedClaims.map((claim) => (
                <div
                  key={claim.id}
                  className="rounded-lg border border-[#10B981]/25 bg-[#10B981]/5 p-3 text-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="flex items-center gap-1.5 font-mono text-[10px] font-semibold text-[#10B981]">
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
                      [{claim.relatedArticleId}]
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
