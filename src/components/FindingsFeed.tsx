"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Gavel,
  GitCompareArrows,
  Play,
  ShieldCheck,
} from "lucide-react";
import { getCaseById } from "@/data/corpus-loader";
import { FOUNDER_PRESETS } from "@/data/founder-presets";
import type {
  ClearedClaim,
  EnforcementCase,
  FindingDecision,
  FounderPreset,
  ReadinessScoreSummary,
  RedTeamFinding,
  RegulatorPersona,
  Severity,
} from "@/types/launchgate";

const PERSONA_BADGE_LABELS: Record<RegulatorPersona, string> = {
  MULTI_REGULATOR: "All Regulators",
  CNIL_EU: "CNIL France",
  DGCCRF_FR: "DGCCRF FR",
  FTC_US: "US FTC",
  CCPA_DPDP_IN: "India CCPA/DPDP",
};

interface FindingsFeedProps {
  findings: RedTeamFinding[];
  clearedClaims: ClearedClaim[];
  decisions: Record<string, FindingDecision>;
  readiness: ReadinessScoreSummary;
  regulatorPersona?: RegulatorPersona;
  selectedFindingId: string | null;
  onSelectFinding: (findingId: string) => void;
  onOpenCitation: (articleId: string, precedent?: EnforcementCase | null) => void;
  onOpenDiff: () => void;
  onSelectPreset: (preset: FounderPreset) => void;
  isAuditing: boolean;
}

const SEVERITY_DOT: Record<Severity, string> = {
  CRITICAL: "bg-[#F43F5E]",
  HIGH: "bg-[#F59E0B]",
  MEDIUM: "bg-[#38BDF8]",
};

function getCompactStatus(decision?: FindingDecision) {
  switch (decision?.status) {
    case "APPROVED_REVISION":
      return { label: "Revised", color: "text-[#10B981]" };
    case "CLOSED_FOUNDER_VERIFIED":
      return { label: "Verified", color: "text-[#10B981]" };
    case "OVERRIDDEN_RISK_ACCEPTED":
      return { label: "Override", color: "text-[#F59E0B]" };
    case "BLOCKER_COUNSEL_REQUIRED":
      return { label: "Counsel", color: "text-[#F43F5E]" };
    default:
      return { label: "Pending", color: "text-[#F59E0B]" };
  }
}

export function FindingsFeed({
  findings,
  clearedClaims,
  decisions,
  readiness,
  regulatorPersona = "MULTI_REGULATOR",
  selectedFindingId,
  onSelectFinding,
  onOpenCitation,
  onOpenDiff,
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
      <section className="lg-surface space-y-2.5 rounded-lg p-3.5">
        <div className="flex items-center justify-between border-b border-white/[0.08] pb-2.5">
          <div className="shimmer-skeleton h-4 w-40 rounded" />
          <div className="shimmer-skeleton h-6 w-36 rounded" />
        </div>
        <div className="shimmer-skeleton h-24 rounded-md" />
        <div className="shimmer-skeleton h-24 rounded-md" />
        <div className="shimmer-skeleton h-24 rounded-md" />
      </section>
    );
  }

  if (findings.length === 0) {
    return (
      <section className="lg-surface space-y-3 rounded-lg p-4">
        <div className="flex items-center justify-between border-b border-white/[0.08] pb-2.5">
          <div>
            <h1 className="text-sm font-semibold text-[#F4F4F5]">
              Compliance Findings
            </h1>
            <p className="text-xs text-[#A1A1AA]">
              Select a preset or paste launch copy on the left to start an audit.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onSelectPreset(FOUNDER_PRESETS[0])}
            className="flex h-8 shrink-0 items-center gap-1.5 rounded-md bg-[#FAFAFA] px-3 text-xs font-semibold text-[#09090B] transition-colors hover:bg-zinc-200"
          >
            <Play className="h-3.5 w-3.5 fill-current" strokeWidth={1.75} />
            <span>Run PulseAI</span>
          </button>
        </div>

        <div className="divide-y divide-white/[0.08] rounded-md border border-white/[0.08] bg-[#09090B]">
          {FOUNDER_PRESETS.map((preset, idx) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => onSelectPreset(preset)}
              className="flex w-full items-center justify-between gap-3 px-3.5 py-3 text-left transition-colors hover:bg-[#1E1E22]"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[11px] text-[#71717A]">
                    0{idx + 1}
                  </span>
                  <span className="truncate text-xs font-medium text-[#F4F4F5]">
                    {preset.name}
                  </span>
                </div>
                <p className="mt-0.5 truncate text-[11px] text-[#A1A1AA]">
                  {preset.trapHighlights.slice(0, 2).join(" · ")}
                </p>
              </div>
              <ArrowRight
                className="h-3.5 w-3.5 shrink-0 text-[#71717A]"
                strokeWidth={1.75}
              />
            </button>
          ))}
        </div>
      </section>
    );
  }

  return (
    <section className="space-y-2.5">
      <div className="lg-surface space-y-2 rounded-lg px-3.5 py-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <h1 className="text-xs font-semibold text-[#F4F4F5]">Findings</h1>
            <span className="rounded border border-white/[0.08] bg-[#18181B] px-1.5 py-0.5 font-mono text-[10px] tabular-nums text-[#A1A1AA]">
              {filtered.length}
            </span>
            <span
              className={`rounded border px-1.5 py-0.5 font-mono text-[10px] font-medium tabular-nums ${
                readiness.statusLabel === "READY"
                  ? "border-[#10B981]/35 bg-[#10B981]/10 text-[#10B981]"
                  : readiness.statusLabel === "BLOCKED"
                    ? "border-[#F43F5E]/35 bg-[#F43F5E]/10 text-[#F43F5E]"
                    : "border-[#F59E0B]/35 bg-[#F59E0B]/10 text-[#F59E0B]"
              }`}
            >
              Readiness{" "}
              {readiness.initialScore !== readiness.score
                ? `${readiness.initialScore} → ${readiness.score}`
                : readiness.score}
              /100
            </span>
            <span className="rounded border border-[#38BDF8]/30 bg-[#38BDF8]/10 px-1.5 py-0.5 font-mono text-[10px] text-[#38BDF8]">
              Lens: {PERSONA_BADGE_LABELS[regulatorPersona]}
            </span>
            <button
              type="button"
              onClick={onOpenDiff}
              className="flex items-center gap-1 rounded border border-white/[0.08] bg-[#18181B] px-2 py-0.5 text-[10px] font-medium text-[#F4F4F5] transition-colors hover:bg-[#1E1E22]"
            >
              <GitCompareArrows className="h-3 w-3 text-[#10B981]" strokeWidth={1.75} />
              <span>Redline Diff</span>
            </button>
          </div>

          <div className="flex items-center gap-1 rounded-md border border-white/[0.08] bg-[#09090B] p-0.5">
            {(["ALL", "CRITICAL", "HIGH", "MEDIUM"] as const).map((level) => (
              <button
                key={level}
                type="button"
                onClick={() => setSeverityFilter(level)}
                className={`rounded px-2 py-0.5 font-mono text-[10px] transition-colors ${
                  severityFilter === level
                    ? "bg-[#18181B] text-[#F4F4F5]"
                    : "text-[#71717A] hover:text-[#A1A1AA]"
                }`}
              >
                {level}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.06] pt-2">
          <div className="h-1.5 min-w-[120px] flex-1 overflow-hidden rounded-full bg-[#18181B]">
            <motion.div
              className={`h-full ${
                readiness.statusLabel === "READY"
                  ? "bg-[#10B981]"
                  : readiness.statusLabel === "BLOCKED"
                    ? "bg-[#F43F5E]"
                    : "bg-[#F59E0B]"
              }`}
              initial={false}
              animate={{ width: `${readiness.score}%` }}
              transition={{ duration: 0.28, ease: "easeOut" }}
            />
          </div>
          <span
            className="max-w-full truncate font-mono text-[10px] tabular-nums text-[#A1A1AA]"
            title={readiness.statutoryExposure}
          >
            {readiness.statutoryExposure}
          </span>
        </div>
      </div>

      <div className="space-y-1.5">
        {filtered.map((finding, idx) => {
          const isSelected = selectedFindingId === finding.id;
          const decision = decisions[finding.id];
          const status = getCompactStatus(decision);
          const precedent = getCaseById(finding.precedentCaseId);

          return (
            <article
              key={finding.id}
              onClick={() => onSelectFinding(finding.id)}
              className={`cursor-pointer rounded-lg border p-3.5 transition-colors ${
                isSelected
                  ? "border-white/[0.16] bg-[#18181B]"
                  : "border-white/[0.08] bg-[#111114] hover:bg-[#1E1E22]"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-2">
                  <span
                    className={`h-2 w-2 shrink-0 rounded-full ${
                      SEVERITY_DOT[finding.severity]
                    }`}
                  />
                  <span className="shrink-0 font-mono text-[11px] tabular-nums text-[#71717A]">
                    R0{idx + 1}
                  </span>
                  <h2 className="min-w-0 truncate text-xs font-semibold text-[#F4F4F5]">
                    {finding.title}
                  </h2>
                </div>
                <span
                  className={`shrink-0 font-mono text-[10px] font-medium uppercase ${status.color}`}
                >
                  {status.label}
                </span>
              </div>

              <p className="mt-2 line-clamp-2 border-l-2 border-[#F43F5E] pl-2.5 font-mono text-[11px] leading-relaxed text-[#A1A1AA]">
                &ldquo;{finding.verbatimQuote}&rdquo;
              </p>

              <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
                <div className="flex min-w-0 flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenCitation(finding.primaryArticleId, precedent);
                    }}
                    className="flex items-center gap-1 rounded border border-[#38BDF8]/30 bg-[#38BDF8]/10 px-1.5 py-0.5 font-mono text-[10px] text-[#38BDF8] transition-colors hover:bg-[#38BDF8]/20"
                  >
                    <BookOpen className="h-3 w-3" strokeWidth={1.75} />
                    <span>[{finding.primaryArticleId}]</span>
                  </button>

                  {precedent && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenCitation(finding.primaryArticleId, precedent);
                      }}
                      className="flex min-w-0 items-center gap-1 truncate rounded border border-white/[0.08] bg-[#09090B] px-1.5 py-0.5 text-[10px] text-[#A1A1AA] hover:text-[#F4F4F5]"
                    >
                      <Gavel className="h-3 w-3 shrink-0" strokeWidth={1.75} />
                      <span className="truncate">{precedent.penalty}</span>
                    </button>
                  )}
                </div>

                <span className="font-mono text-[10px] text-[#71717A]">
                  {isSelected ? "Inspecting →" : "Select"}
                </span>
              </div>
            </article>
          );
        })}
      </div>

      {clearedClaims.length > 0 && (
        <div className="lg-surface rounded-lg p-3.5">
          <button
            type="button"
            onClick={() => setShowCleared((prev) => !prev)}
            className="flex w-full items-center justify-between text-left"
          >
            <div className="flex items-center gap-2">
              <ShieldCheck
                className="h-4 w-4 text-[#10B981]"
                strokeWidth={1.75}
              />
              <span className="text-xs font-medium text-[#F4F4F5]">
                Cleared Safeguards ({clearedClaims.length})
              </span>
            </div>
            {showCleared ? (
              <ChevronUp className="h-3.5 w-3.5 text-[#A1A1AA]" strokeWidth={1.75} />
            ) : (
              <ChevronDown
                className="h-3.5 w-3.5 text-[#A1A1AA]"
                strokeWidth={1.75}
              />
            )}
          </button>

          {showCleared && (
            <div className="mt-2.5 space-y-2 border-t border-white/[0.08] pt-2.5">
              {clearedClaims.map((claim) => (
                <div
                  key={claim.id}
                  className="rounded-md border border-white/[0.08] bg-[#09090B] p-2.5 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-1 font-mono text-[10px] text-[#10B981]">
                      <CheckCircle2 className="h-3 w-3" strokeWidth={1.75} />
                      {claim.status}
                    </span>
                    <button
                      type="button"
                      onClick={() => onOpenCitation(claim.relatedArticleId)}
                      className="font-mono text-[10px] text-[#38BDF8] hover:underline"
                    >
                      [{claim.relatedArticleId}]
                    </button>
                  </div>
                  <p className="mt-1 break-words font-mono text-[11px] text-[#F4F4F5]">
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
