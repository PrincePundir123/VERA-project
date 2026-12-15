"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  AlertTriangle,
  CheckCircle2,
  Gavel,
  Loader2,
  Play,
  ShieldAlert,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import type {
  DeterministicEvaluationResult,
  GateStatus,
  HumanGateDecision,
} from "@/types/compliance";

interface GatePipelinePanelProps {
  evaluation: DeterministicEvaluationResult | null;
  currentGateStatus: GateStatus | null;
  latestDecision: HumanGateDecision | null;
  isEvaluating: boolean;
  isSigningDecision: boolean;
  onLoadDefaultPreset: () => void;
  onSubmitDecision: (params: {
    action: HumanGateDecision["action"];
    operatorName: string;
    rationale: string;
  }) => void;
}

export function GatePipelinePanel({
  evaluation,
  currentGateStatus,
  latestDecision,
  isEvaluating,
  isSigningDecision,
  onLoadDefaultPreset,
  onSubmitDecision,
}: GatePipelinePanelProps) {
  const [operatorName, setOperatorName] = useState("Principal Founder");
  const [rationale, setRationale] = useState("");
  const [pendingAction, setPendingAction] = useState<
    HumanGateDecision["action"] | null
  >(null);
  const [validationError, setValidationError] = useState<string | null>(null);

  const handleAction = (action: HumanGateDecision["action"]) => {
    const cleanOperator = operatorName.trim();
    const cleanRationale = rationale.trim();
    if (!cleanOperator) {
      setValidationError("Operator name is required for human gate sign-off.");
      return;
    }
    if (cleanRationale.length < 8) {
      setValidationError(
        "Provide at least 8 characters of rationale before signing the audit ledger.",
      );
      return;
    }
    setValidationError(null);
    setPendingAction(action);
    onSubmitDecision({
      action,
      operatorName: cleanOperator,
      rationale: cleanRationale,
    });
    setRationale("");
  };

  if (isEvaluating) {
    return (
      <section className="obsidian-card rounded-xl p-4 sm:p-5">
        <div className="flex items-center justify-between border-b border-white/10 pb-3.5">
          <div className="space-y-1.5">
            <div className="shimmer-skeleton h-4 w-48 rounded" />
            <div className="shimmer-skeleton h-3 w-64 rounded" />
          </div>
          <div className="shimmer-skeleton h-7 w-28 rounded-md" />
        </div>
        <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          <div className="shimmer-skeleton h-16 rounded-lg" />
          <div className="shimmer-skeleton h-16 rounded-lg" />
          <div className="shimmer-skeleton h-16 rounded-lg" />
        </div>
        <div className="mt-4 space-y-2.5">
          <div className="shimmer-skeleton h-24 rounded-lg" />
          <div className="shimmer-skeleton h-24 rounded-lg" />
        </div>
      </section>
    );
  }

  if (!evaluation) {
    return (
      <section className="obsidian-card flex flex-col items-center justify-center rounded-xl p-6 text-center sm:p-8">
        <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-[#050505] text-[#FAFAFA]">
          <ShieldCheck className="h-5 w-5 text-emerald-400" />
        </span>
        <h3 className="mt-4 text-sm font-semibold text-[#FAFAFA]">
          Deterministic Gate Idle
        </h3>
        <p className="mt-1.5 max-w-md text-xs leading-relaxed text-[#A1A1AA]">
          No evaluation has been recorded yet. Load a founder launch preset or
          click Run Deterministic Compliance Gate to evaluate EU/UK/US rules and
          append a signed SHA-256 record.
        </p>
        <button
          type="button"
          onClick={onLoadDefaultPreset}
          className="mt-4 flex items-center gap-2 rounded-lg bg-[#FAFAFA] px-4 py-2 text-xs font-semibold text-[#050505] transition hover:bg-zinc-200"
        >
          <Play className="h-3.5 w-3.5 fill-current" />
          <span>Load EU Fintech Preset & Evaluate</span>
        </button>
      </section>
    );
  }

  const effectiveStatus = currentGateStatus ?? evaluation.gateStatus;
  const statusBadge =
    effectiveStatus === "CLEARED"
      ? "border-emerald-400/40 bg-emerald-400/10 text-emerald-400"
      : effectiveStatus === "BLOCKED"
        ? "border-rose-400/40 bg-rose-400/10 text-rose-400"
        : "border-amber-400/40 bg-amber-400/10 text-amber-400";

  return (
    <section className="obsidian-card min-w-0 space-y-4 rounded-xl p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3.5">
        <div className="min-w-0">
          <h2 className="text-sm font-semibold text-[#FAFAFA]">
            Deterministic Gate Pipeline
          </h2>
          <p className="truncate font-mono text-[11px] tabular-nums text-[#A1A1AA]">
            Evaluated {evaluation.evaluatedAt}
          </p>
        </div>

        <span
          className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1 font-mono text-[11px] font-semibold ${statusBadge}`}
        >
          {effectiveStatus === "CLEARED" ? (
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
          ) : effectiveStatus === "BLOCKED" ? (
            <XCircle className="h-3.5 w-3.5 shrink-0" />
          ) : (
            <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
          )}
          <span>{effectiveStatus}</span>
        </span>
      </div>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        <div className="obsidian-subcard rounded-lg p-3">
          <div className="font-mono text-[10px] uppercase tracking-wider text-[#A1A1AA]">
            Deterministic Risk Score
          </div>
          <div
            className={`mt-1 font-mono text-xl font-bold tabular-nums ${
              evaluation.riskScore >= 50
                ? "text-rose-400"
                : evaluation.riskScore > 0
                  ? "text-amber-400"
                  : "text-emerald-400"
            }`}
          >
            {evaluation.riskScore} / 100
          </div>
        </div>

        <div className="obsidian-subcard rounded-lg p-3">
          <div className="font-mono text-[10px] uppercase tracking-wider text-[#A1A1AA]">
            Rules Passed
          </div>
          <div className="mt-1 font-mono text-xl font-bold tabular-nums text-[#FAFAFA]">
            {evaluation.passedRuleCount} / {evaluation.totalRuleCount}
          </div>
        </div>

        <div className="obsidian-subcard rounded-lg p-3">
          <div className="font-mono text-[10px] uppercase tracking-wider text-[#A1A1AA]">
            Violations Triggered
          </div>
          <div
            className={`mt-1 font-mono text-xl font-bold tabular-nums ${
              evaluation.violations.length > 0
                ? "text-rose-400"
                : "text-emerald-400"
            }`}
          >
            {evaluation.violations.length}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {evaluation.jurisdictionSummary.map((item) => (
          <div
            key={item.jurisdiction}
            className="obsidian-subcard flex items-center gap-2 rounded-lg px-2.5 py-1.5 font-mono text-[11px] tabular-nums"
          >
            <span className="font-semibold text-[#FAFAFA]">
              {item.jurisdiction}
            </span>
            <span
              className={
                item.violationCount === 0
                  ? "text-emerald-400"
                  : "text-amber-400"
              }
            >
              {item.violationCount} flag(s)
            </span>
          </div>
        ))}
      </div>

      {evaluation.violations.length === 0 ? (
        <div className="rounded-lg border border-emerald-400/30 bg-emerald-400/5 p-3.5 text-xs text-emerald-400">
          All deterministic EU/UK/US compliance rules passed cleanly. No human
          exception override required.
        </div>
      ) : (
        <div className="max-h-[320px] space-y-2.5 overflow-y-auto pr-1">
          {evaluation.violations.map((v, idx) => (
            <motion.div
              key={v.ruleId}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.16, delay: idx * 0.03 }}
              className="obsidian-subcard rounded-lg p-3.5 text-xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded border border-white/15 bg-white/[0.04] px-1.5 py-0.5 font-mono text-[10px] font-semibold tabular-nums text-[#FAFAFA]">
                    {v.ruleId}
                  </span>
                  <span className="font-mono text-[10px] text-[#A1A1AA]">
                    {v.framework}
                  </span>
                </div>
                <span
                  className={`rounded border px-2 py-0.5 font-mono text-[10px] font-semibold ${
                    v.severity === "CRITICAL"
                      ? "border-rose-400/40 bg-rose-400/10 text-rose-400"
                      : "border-amber-400/40 bg-amber-400/10 text-amber-400"
                  }`}
                >
                  {v.severity}
                </span>
              </div>

              <h3 className="mt-2 font-semibold text-[#FAFAFA]">{v.title}</h3>
              <p className="mt-1 break-words rounded border border-rose-400/20 bg-rose-400/5 px-2.5 py-1.5 font-mono text-[11px] text-[#FAFAFA]">
                {v.matchedExcerpt}
              </p>
              <p className="mt-2 break-words leading-relaxed text-[#A1A1AA]">
                {v.reason}
              </p>
              <p className="mt-1.5 break-words text-[11px] text-[#FAFAFA]">
                <span className="font-mono text-[#A1A1AA]">REMEDIATION:</span>{" "}
                {v.remediation}
              </p>
            </motion.div>
          ))}
        </div>
      )}

      {effectiveStatus === "PENDING_HUMAN_REVIEW" && (
        <div className="rounded-xl border border-amber-400/40 bg-amber-400/5 p-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-amber-400">
            <Gavel className="h-4 w-4 shrink-0" />
            <span>Human-Judgment Gate Active (PENDING_HUMAN_REVIEW)</span>
          </div>
          <p className="mt-1 text-[11px] leading-relaxed text-[#A1A1AA]">
            Execution is paused until a human operator records an explicit
            Approve, Reject, or Override decision with rationale into the
            SHA-256 ledger.
          </p>

          <div className="mt-3 space-y-2.5">
            <input
              type="text"
              value={operatorName}
              onChange={(e) => setOperatorName(e.target.value)}
              placeholder="Operator Name / Role"
              className="w-full rounded-lg border border-white/10 bg-[#050505] px-3 py-2 text-xs text-[#FAFAFA] focus:border-amber-400/50 focus:outline-none"
            />
            <textarea
              value={rationale}
              onChange={(e) => {
                setRationale(e.target.value);
                if (validationError) setValidationError(null);
              }}
              rows={2}
              placeholder="Document factual verification, remediation, or explicit risk acceptance rationale..."
              className="w-full rounded-lg border border-white/10 bg-[#050505] p-2.5 text-xs text-[#FAFAFA] placeholder:text-[#A1A1AA]/60 focus:border-amber-400/50 focus:outline-none"
            />

            {validationError && (
              <div className="flex items-center gap-1.5 text-[11px] text-rose-400">
                <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
                <span>{validationError}</span>
              </div>
            )}

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              <button
                type="button"
                disabled={isSigningDecision}
                onClick={() => handleAction("APPROVE")}
                className="flex items-center justify-center gap-1.5 rounded-lg border border-emerald-400/40 bg-emerald-400/10 py-2 text-xs font-semibold text-emerald-400 transition hover:bg-emerald-400/20 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isSigningDecision && pendingAction === "APPROVE" ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <CheckCircle2 className="h-3.5 w-3.5" />
                )}
                <span>Approve</span>
              </button>

              <button
                type="button"
                disabled={isSigningDecision}
                onClick={() => handleAction("REJECT")}
                className="flex items-center justify-center gap-1.5 rounded-lg border border-rose-400/40 bg-rose-400/10 py-2 text-xs font-semibold text-rose-400 transition hover:bg-rose-400/20 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isSigningDecision && pendingAction === "REJECT" ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <XCircle className="h-3.5 w-3.5" />
                )}
                <span>Reject</span>
              </button>

              <button
                type="button"
                disabled={isSigningDecision}
                onClick={() => handleAction("OVERRIDE")}
                className="flex items-center justify-center gap-1.5 rounded-lg border border-amber-400/40 bg-amber-400/10 py-2 text-xs font-semibold text-amber-400 transition hover:bg-amber-400/20 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isSigningDecision && pendingAction === "OVERRIDE" ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <AlertTriangle className="h-3.5 w-3.5" />
                )}
                <span>Override</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {latestDecision && effectiveStatus !== "PENDING_HUMAN_REVIEW" && (
        <div
          className={`rounded-lg border p-3 text-xs ${
            effectiveStatus === "CLEARED"
              ? "border-emerald-400/35 bg-emerald-400/5 text-emerald-400"
              : "border-rose-400/35 bg-rose-400/5 text-rose-400"
          }`}
        >
          <div className="font-mono text-[10px] uppercase tracking-wider">
            Signed Human Decision · {latestDecision.action}
          </div>
          <p className="mt-1 break-words text-[#FAFAFA]">
            {latestDecision.rationale}
          </p>
          <p className="mt-1 font-mono text-[10px] tabular-nums text-[#A1A1AA]">
            Operator: {latestDecision.operatorName} · {latestDecision.decidedAt}
          </p>
        </div>
      )}
    </section>
  );
}
