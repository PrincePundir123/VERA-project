"use client";

import { useState } from "react";
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  Edit3,
  Gavel,
  HelpCircle,
  Loader2,
  Lock,
  MessageSquare,
  Scale,
  Send,
  ShieldAlert,
  Unlock,
} from "lucide-react";
import { getCaseById } from "@/data/corpus-loader";
import type {
  AdjudicateResponse,
  DebateMessage,
  EnforcementCase,
  FindingDecision,
  GatePolicyEvaluation,
  MarketId,
  RedTeamFinding,
  RegulatorPersona,
} from "@/types/launchgate";

interface HumanAdjudicatorGateProps {
  findings: RedTeamFinding[];
  selectedFinding: RedTeamFinding | null;
  onSelectFinding: (id: string) => void;
  decisions: Record<string, FindingDecision>;
  onUpdateDecision: (findingId: string, decision: FindingDecision) => void;
  onOpenCitation: (articleId: string, precedent?: EnforcementCase | null) => void;
  onNotify?: (toast: {
    tone: "verified" | "warning" | "error" | "info";
    title: string;
    description: string;
  }) => void;
  policy: GatePolicyEvaluation;
  targetMarkets: MarketId[];
  regulatorPersona: RegulatorPersona;
  onTelemetryTokens: (tokens: number) => void;
  lockPanelSlot?: React.ReactNode;
}

type JudgmentTab = "revise" | "challenge" | "escalate";

interface FindingAdjudicationFormProps {
  findings: RedTeamFinding[];
  selectedFinding: RedTeamFinding;
  selectedIndex: number;
  activeDecision?: FindingDecision;
  decisions: Record<string, FindingDecision>;
  onSelectFinding: (id: string) => void;
  onUpdateDecision: (findingId: string, decision: FindingDecision) => void;
  onOpenCitation: (articleId: string, precedent?: EnforcementCase | null) => void;
  onNotify?: HumanAdjudicatorGateProps["onNotify"];
  targetMarkets: MarketId[];
  regulatorPersona: RegulatorPersona;
  onTelemetryTokens: (tokens: number) => void;
}

function FindingAdjudicationForm({
  findings,
  selectedFinding,
  selectedIndex,
  activeDecision,
  decisions,
  onSelectFinding,
  onUpdateDecision,
  onOpenCitation,
  onNotify,
  targetMarkets,
  regulatorPersona,
  onTelemetryTokens,
}: FindingAdjudicationFormProps) {
  const [activeTab, setActiveTab] = useState<JudgmentTab>("revise");
  const [rewriteDraft, setRewriteDraft] = useState(
    activeDecision?.revisedText ?? selectedFinding.suggestedRewrite,
  );
  const [revisionNote, setRevisionNote] = useState(
    activeDecision?.status === "APPROVED_REVISION"
      ? activeDecision.founderRationale
      : "",
  );
  const [defenseInput, setDefenseInput] = useState("");
  const [overrideNote, setOverrideNote] = useState("");
  const [showOverrideBox, setShowOverrideBox] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const precedent = getCaseById(selectedFinding.precedentCaseId);

  const moveToNextPending = (
    currentId: string,
    nextStatusMap: Record<string, FindingDecision>,
  ) => {
    const nextPending = findings.find(
      (f) =>
        f.id !== currentId &&
        (nextStatusMap[f.id]?.status ?? "PENDING") === "PENDING",
    );
    if (nextPending) {
      onSelectFinding(nextPending.id);
    }
  };

  const handleApproveRevision = () => {
    if (!rewriteDraft.trim()) return;
    const updated: FindingDecision = {
      findingId: selectedFinding.id,
      status: "APPROVED_REVISION",
      revisedText: rewriteDraft.trim(),
      founderRationale:
        revisionNote.trim() ||
        "Founder reviewed and approved compliant rewrite.",
      debateThread: activeDecision?.debateThread ?? [],
      counselQuestions: activeDecision?.counselQuestions ?? [],
      updatedAt: new Date().toISOString(),
    };
    onUpdateDecision(selectedFinding.id, updated);
    onNotify?.({
      tone: "verified",
      title: `R0${selectedIndex + 1} Revision Approved`,
      description: "Replacement copy logged for SHA-256 sign-off.",
    });
    moveToNextPending(selectedFinding.id, {
      ...decisions,
      [selectedFinding.id]: updated,
    });
  };

  const handleSubmitDefense = async () => {
    if (!defenseInput.trim()) return;
    setIsSubmitting(true);
    setErrorMsg(null);

    try {
      const res = await fetch("/api/adjudicate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "CHALLENGE",
          finding: selectedFinding,
          founderDefense: defenseInput.trim(),
          targetMarkets,
          regulatorPersona,
        }),
      });
      const data = (await res.json()) as AdjudicateResponse & { error?: string };
      if (!res.ok) {
        throw new Error(data.error ?? "Adjudicator evaluation failed.");
      }

      onTelemetryTokens(data.telemetry?.totalTokens ?? 0);

      const now = new Date().toISOString();
      const founderMsg: DebateMessage = {
        id: `msg-f-${Date.now()}`,
        role: "FOUNDER",
        content: defenseInput.trim(),
        timestamp: now,
      };
      const adjudicatorMsg: DebateMessage = {
        id: `msg-a-${Date.now() + 1}`,
        role: "ADJUDICATOR",
        content: `${data.reasoning}\n\nNext Step: ${data.recommendedNextStep}`,
        verdict: data.verdict === "ACCEPTED" ? "ACCEPTED" : "PUSHBACK",
        timestamp: now,
      };

      const nextStatus =
        data.verdict === "ACCEPTED" ? "CLOSED_FOUNDER_VERIFIED" : "PENDING";

      const updated: FindingDecision = {
        findingId: selectedFinding.id,
        status: nextStatus,
        founderRationale:
          data.verdict === "ACCEPTED"
            ? defenseInput.trim()
            : activeDecision?.founderRationale ?? "",
        debateThread: [
          ...(activeDecision?.debateThread ?? []),
          founderMsg,
          adjudicatorMsg,
        ],
        counselQuestions: data.counselQuestions,
        updatedAt: now,
      };

      onUpdateDecision(selectedFinding.id, updated);
      setDefenseInput("");
      if (data.verdict === "PUSHBACK") {
        setShowOverrideBox(true);
        onNotify?.({
          tone: "warning",
          title: "Adjudicator Pushed Back",
          description:
            "Defense did not close the statutory gap. Revise or log explicit Risk Override.",
        });
      } else {
        setShowOverrideBox(false);
        onNotify?.({
          tone: "verified",
          title: `R0${selectedIndex + 1} Verified`,
          description: "Operational defense accepted by Agent 3 Adjudicator.",
        });
        moveToNextPending(selectedFinding.id, {
          ...decisions,
          [selectedFinding.id]: updated,
        });
      }
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Failed to submit defense.";
      setErrorMsg(msg);
      onNotify?.({
        tone: "error",
        title: "Adjudicator Error",
        description: msg,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOverrideRisk = () => {
    const rationale =
      overrideNote.trim() ||
      "Founder explicitly accepted residual regulatory risk for launch.";
    const updated: FindingDecision = {
      findingId: selectedFinding.id,
      status: "OVERRIDDEN_RISK_ACCEPTED",
      founderRationale: `OVERRIDE LOGGED: ${rationale}`,
      debateThread: activeDecision?.debateThread ?? [],
      counselQuestions: activeDecision?.counselQuestions ?? [],
      updatedAt: new Date().toISOString(),
    };
    onUpdateDecision(selectedFinding.id, updated);
    setShowOverrideBox(false);
    onNotify?.({
      tone: "warning",
      title: `R0${selectedIndex + 1} Risk Override Logged`,
      description: "Residual risk acceptance recorded for SHA-256 sign-off.",
    });
    moveToNextPending(selectedFinding.id, {
      ...decisions,
      [selectedFinding.id]: updated,
    });
  };

  const handleEscalateCounsel = async () => {
    setIsSubmitting(true);
    setErrorMsg(null);

    try {
      const res = await fetch("/api/adjudicate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "ESCALATE",
          finding: selectedFinding,
          targetMarkets,
          regulatorPersona,
        }),
      });
      const data = (await res.json()) as AdjudicateResponse & { error?: string };
      if (!res.ok) {
        throw new Error(data.error ?? "Failed to generate counsel escalation.");
      }

      const updated: FindingDecision = {
        findingId: selectedFinding.id,
        status: "BLOCKER_COUNSEL_REQUIRED",
        founderRationale:
          "Escalated to qualified legal counsel prior to public launch.",
        debateThread: activeDecision?.debateThread ?? [],
        counselQuestions: data.counselQuestions,
        updatedAt: new Date().toISOString(),
      };
      onUpdateDecision(selectedFinding.id, updated);
      onNotify?.({
        tone: "error",
        title: `R0${selectedIndex + 1} Escalated to Counsel`,
        description: "Generated 2 statute-grounded questions for legal counsel.",
      });
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Failed to escalate finding.";
      setErrorMsg(msg);
      onNotify?.({
        tone: "error",
        title: "Escalation Failed",
        description: msg,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="no-print lg-surface min-w-0 rounded-lg p-3.5">
      <div className="border-b border-white/[0.08] pb-3">
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-[10px] uppercase tracking-wider text-[#A1A1AA]">
            R0{selectedIndex + 1} · {selectedFinding.severity}
          </span>
          <span className="rounded border border-white/[0.08] bg-[#18181B] px-1.5 py-0.5 font-mono text-[10px] text-[#A1A1AA]">
            {activeDecision?.status ?? "PENDING"}
          </span>
        </div>

        <h3 className="mt-1.5 text-xs font-semibold text-[#F4F4F5]">
          {selectedFinding.title}
        </h3>

        <p className="mt-2 break-words border-l-2 border-[#F43F5E] bg-[#09090B] px-2.5 py-2 font-mono text-[11px] leading-relaxed text-[#F4F4F5]">
          &ldquo;{selectedFinding.verbatimQuote}&rdquo;
        </p>

        <p className="mt-2 break-words text-[11px] leading-relaxed text-[#A1A1AA]">
          {selectedFinding.regulatorAttackScenario}
        </p>

        <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
          {[
            selectedFinding.primaryArticleId,
            ...selectedFinding.relatedArticleIds,
          ].map((articleId, cIdx) => (
            <button
              key={articleId}
              type="button"
              onClick={() =>
                onOpenCitation(articleId, cIdx === 0 ? precedent : null)
              }
              className="flex items-center gap-1 rounded border border-[#38BDF8]/30 bg-[#38BDF8]/10 px-1.5 py-0.5 font-mono text-[10px] text-[#38BDF8] transition-colors hover:bg-[#38BDF8]/20"
            >
              <BookOpen className="h-3 w-3" strokeWidth={1.75} />
              <span>[{articleId}]</span>
            </button>
          ))}

          {precedent && (
            <button
              type="button"
              onClick={() =>
                onOpenCitation(selectedFinding.primaryArticleId, precedent)
              }
              className="flex min-w-0 items-center gap-1 rounded border border-white/[0.08] bg-[#09090B] px-1.5 py-0.5 text-[10px] text-[#A1A1AA] hover:text-[#F4F4F5]"
            >
              <Gavel className="h-3 w-3 shrink-0 text-[#F59E0B]" strokeWidth={1.75} />
              <span className="truncate">{precedent.caseName}</span>
            </button>
          )}
        </div>

        <div className="mt-2.5 rounded-md border border-[#F59E0B]/30 bg-[#F59E0B]/[0.06] p-2.5 text-[11px]">
          <div className="flex items-center gap-1.5 font-medium text-[#F59E0B]">
            <HelpCircle className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
            <span>Ambiguity Requiring Human Judgment</span>
          </div>
          <p className="mt-1 break-words leading-relaxed text-[#F4F4F5]">
            {selectedFinding.counterEvidenceQuestion}
          </p>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-3 gap-1 rounded-md border border-white/[0.08] bg-[#09090B] p-0.5">
        <button
          type="button"
          onClick={() => setActiveTab("revise")}
          className={`flex items-center justify-center gap-1.5 rounded py-1 text-[11px] font-medium transition-colors ${
            activeTab === "revise"
              ? "bg-[#18181B] text-[#10B981]"
              : "text-[#A1A1AA] hover:text-[#F4F4F5]"
          }`}
        >
          <Edit3 className="h-3.5 w-3.5" strokeWidth={1.75} />
          <span>Revise</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("challenge")}
          className={`flex items-center justify-center gap-1.5 rounded py-1 text-[11px] font-medium transition-colors ${
            activeTab === "challenge"
              ? "bg-[#18181B] text-[#38BDF8]"
              : "text-[#A1A1AA] hover:text-[#F4F4F5]"
          }`}
        >
          <MessageSquare className="h-3.5 w-3.5" strokeWidth={1.75} />
          <span>Debate</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("escalate")}
          className={`flex items-center justify-center gap-1.5 rounded py-1 text-[11px] font-medium transition-colors ${
            activeTab === "escalate"
              ? "bg-[#18181B] text-[#F43F5E]"
              : "text-[#A1A1AA] hover:text-[#F4F4F5]"
          }`}
        >
          <Scale className="h-3.5 w-3.5" strokeWidth={1.75} />
          <span>Counsel</span>
        </button>
      </div>

      {errorMsg && (
        <div className="mt-2.5 flex items-start gap-1.5 rounded border border-[#F43F5E]/40 bg-[#F43F5E]/10 p-2 text-[11px] text-[#F43F5E]">
          <AlertTriangle
            className="mt-0.5 h-3.5 w-3.5 shrink-0"
            strokeWidth={1.75}
          />
          <span className="break-words">{errorMsg}</span>
        </div>
      )}

      {activeTab === "revise" && (
        <div className="mt-3 space-y-2.5 text-xs">
          <div>
            <label className="mb-1 block font-mono text-[10px] uppercase tracking-wider text-[#10B981]">
              Compliant Replacement Copy
            </label>
            <textarea
              value={rewriteDraft}
              onChange={(e) => setRewriteDraft(e.target.value)}
              rows={3}
              className="w-full rounded-md border border-white/[0.08] bg-[#18181B] p-2.5 font-mono text-[11px] leading-relaxed text-[#F4F4F5] focus:border-[#10B981]/60 focus:outline-none"
            />
          </div>

          <input
            type="text"
            value={revisionNote}
            onChange={(e) => setRevisionNote(e.target.value)}
            placeholder="Optional rationale note..."
            className="w-full rounded-md border border-white/[0.08] bg-[#18181B] px-2.5 py-1.5 text-[11px] text-[#F4F4F5] placeholder:text-[#71717A] focus:border-white/[0.16] focus:outline-none"
          />

          <button
            type="button"
            onClick={handleApproveRevision}
            disabled={!rewriteDraft.trim()}
            className="flex h-8 w-full items-center justify-center gap-1.5 rounded-md bg-[#FAFAFA] px-3 text-xs font-semibold text-[#09090B] transition-colors hover:bg-zinc-200 disabled:opacity-45"
          >
            <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>Approve Revision</span>
          </button>
        </div>
      )}

      {activeTab === "challenge" && (
        <div className="mt-3 space-y-2.5 text-xs">
          {activeDecision?.debateThread &&
            activeDecision.debateThread.length > 0 && (
              <div className="max-h-48 space-y-1.5 overflow-y-auto rounded-md border border-white/[0.08] bg-[#09090B] p-2">
                {activeDecision.debateThread.map((msg) => (
                  <div
                    key={msg.id}
                    className={`rounded border p-2 text-[11px] leading-relaxed ${
                      msg.role === "FOUNDER"
                        ? "border-white/[0.08] bg-[#18181B] text-[#F4F4F5]"
                        : msg.verdict === "ACCEPTED"
                          ? "border-[#10B981]/35 bg-[#10B981]/10 text-[#F4F4F5]"
                          : "border-[#F43F5E]/35 bg-[#F43F5E]/10 text-[#F4F4F5]"
                    }`}
                  >
                    <div className="mb-0.5 font-mono text-[10px] font-medium uppercase text-[#A1A1AA]">
                      {msg.role === "FOUNDER"
                        ? "Founder Defense"
                        : `Adjudicator · ${msg.verdict}`}
                    </div>
                    <p className="whitespace-pre-line break-words">
                      {msg.content}
                    </p>
                  </div>
                ))}
              </div>
            )}

          <textarea
            value={defenseInput}
            onChange={(e) => setDefenseInput(e.target.value)}
            rows={3}
            placeholder='Describe factual controls (e.g., "GeoIP disables pre-checks in EU and logs double opt-in")...'
            className="w-full rounded-md border border-white/[0.08] bg-[#18181B] p-2.5 text-[11px] text-[#F4F4F5] placeholder:text-[#71717A] focus:border-white/[0.16] focus:outline-none"
          />

          <button
            type="button"
            onClick={() => void handleSubmitDefense()}
            disabled={isSubmitting || !defenseInput.trim()}
            className="flex h-8 w-full items-center justify-center gap-1.5 rounded-md bg-[#FAFAFA] px-3 text-xs font-semibold text-[#09090B] transition-colors hover:bg-zinc-200 disabled:opacity-45"
          >
            {isSubmitting ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" strokeWidth={1.75} />
            ) : (
              <Send className="h-3.5 w-3.5" strokeWidth={1.75} />
            )}
            <span>Submit Defense</span>
          </button>

          {(showOverrideBox ||
            activeDecision?.status === "OVERRIDDEN_RISK_ACCEPTED") && (
            <div className="space-y-2 rounded-md border border-[#F59E0B]/35 bg-[#F59E0B]/[0.06] p-2.5">
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#F59E0B]">
                <ShieldAlert className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
                <span>Adjudicator Pushed Back — Risk Override</span>
              </div>
              <input
                type="text"
                value={overrideNote}
                onChange={(e) => setOverrideNote(e.target.value)}
                placeholder="Reason for accepting residual risk..."
                className="w-full rounded border border-white/[0.08] bg-[#09090B] px-2.5 py-1.5 text-[11px] text-[#F4F4F5] placeholder:text-[#71717A] focus:border-[#F59E0B]/50 focus:outline-none"
              />
              <button
                type="button"
                onClick={handleOverrideRisk}
                className="h-7 w-full rounded border border-[#F59E0B]/40 bg-[#F59E0B]/15 px-2.5 text-[11px] font-semibold text-[#F59E0B] transition-colors hover:bg-[#F59E0B]/25"
              >
                Override with Logged Risk Acceptance
              </button>
            </div>
          )}
        </div>
      )}

      {activeTab === "escalate" && (
        <div className="mt-3 space-y-2.5 text-xs">
          <p className="leading-relaxed text-[#A1A1AA]">
            Marks this finding as{" "}
            <span className="font-mono text-[#F43F5E]">
              BLOCKER — COUNSEL REQUIRED
            </span>{" "}
            and generates 2 statute-grounded questions for legal counsel.
          </p>

          <button
            type="button"
            onClick={() => void handleEscalateCounsel()}
            disabled={isSubmitting}
            className="flex h-8 w-full items-center justify-center gap-1.5 rounded-md border border-[#F43F5E]/40 bg-[#F43F5E]/10 px-3 text-xs font-semibold text-[#F43F5E] transition-colors hover:bg-[#F43F5E]/20 disabled:opacity-45"
          >
            {isSubmitting ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" strokeWidth={1.75} />
            ) : (
              <Scale className="h-3.5 w-3.5" strokeWidth={1.75} />
            )}
            <span>Escalate to Legal Counsel</span>
          </button>

          {activeDecision?.counselQuestions &&
            activeDecision.counselQuestions.length > 0 && (
              <div className="space-y-1.5 rounded-md border border-white/[0.08] bg-[#09090B] p-2.5">
                <div className="font-mono text-[10px] uppercase tracking-wider text-[#F43F5E]">
                  Counsel Questions
                </div>
                <ol className="list-decimal space-y-1 pl-4 text-[11px] leading-relaxed text-[#F4F4F5]">
                  {activeDecision.counselQuestions.map((q, i) => (
                    <li key={i}>{q}</li>
                  ))}
                </ol>
              </div>
            )}
        </div>
      )}
    </div>
  );
}

export function HumanAdjudicatorGate({
  findings,
  selectedFinding,
  onSelectFinding,
  decisions,
  onUpdateDecision,
  onOpenCitation,
  onNotify,
  policy,
  targetMarkets,
  regulatorPersona,
  onTelemetryTokens,
  lockPanelSlot,
}: HumanAdjudicatorGateProps) {
  const selectedIndex = selectedFinding
    ? Math.max(
        0,
        findings.findIndex((f) => f.id === selectedFinding.id),
      )
    : 0;
  const activeDecision = selectedFinding
    ? decisions[selectedFinding.id]
    : undefined;

  const progressPct =
    policy.totalFindings > 0
      ? Math.round((policy.adjudicatedCount / policy.totalFindings) * 100)
      : 0;

  return (
    <aside className="min-w-0 space-y-3 lg:sticky lg:top-16">
      <div className="no-print lg-surface rounded-lg p-3.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            {policy.canLock ? (
              <Unlock className="h-4 w-4 text-[#10B981]" strokeWidth={1.75} />
            ) : (
              <Lock className="h-4 w-4 text-[#F59E0B]" strokeWidth={1.75} />
            )}
            <div>
              <h2 className="text-xs font-semibold text-[#F4F4F5]">
                {policy.canLock
                  ? "Gate Unlocked"
                  : findings.length > 0
                    ? "Human Checkpoint Gate"
                    : "Inspector"}
              </h2>
              <p className="font-mono text-[11px] tabular-nums text-[#A1A1AA]">
                {findings.length > 0
                  ? `${policy.adjudicatedCount} / ${policy.totalFindings} adjudicated`
                  : "Awaiting audit run"}
              </p>
            </div>
          </div>

          {findings.length > 0 && (
            <span
              className={`rounded border px-2 py-0.5 font-mono text-[10px] font-medium tabular-nums ${
                policy.canLock
                  ? "border-[#10B981]/35 bg-[#10B981]/10 text-[#10B981]"
                  : "border-[#F59E0B]/35 bg-[#F59E0B]/10 text-[#F59E0B]"
              }`}
            >
              {progressPct}%
            </span>
          )}
        </div>

        {findings.length > 0 && (
          <>
            <div className="mt-2.5 h-0.5 w-full overflow-hidden rounded-full bg-white/[0.08]">
              <div
                className={`h-full transition-all duration-300 ${
                  policy.canLock ? "bg-[#10B981]" : "bg-[#F59E0B]"
                }`}
                style={{ width: `${progressPct}%` }}
              />
            </div>

            <div className="mt-2.5 flex flex-wrap gap-1">
              {findings.map((f, idx) => {
                const dec = decisions[f.id];
                const isSelected = selectedFinding?.id === f.id;
                const status = dec?.status ?? "PENDING";
                const dotColor =
                  status === "APPROVED_REVISION" ||
                  status === "CLOSED_FOUNDER_VERIFIED"
                    ? "bg-[#10B981]"
                    : status === "BLOCKER_COUNSEL_REQUIRED"
                      ? "bg-[#F43F5E]"
                      : "bg-[#F59E0B]";

                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => onSelectFinding(f.id)}
                    className={`flex items-center gap-1.5 rounded border px-2 py-0.5 font-mono text-[10px] tabular-nums transition-colors ${
                      isSelected
                        ? "border-white/[0.16] bg-[#18181B] text-[#F4F4F5]"
                        : "border-white/[0.08] bg-[#09090B] text-[#A1A1AA] hover:text-[#F4F4F5]"
                    }`}
                  >
                    <span className={`h-1.5 w-1.5 rounded-full ${dotColor}`} />
                    <span>R0{idx + 1}</span>
                  </button>
                );
              })}
            </div>
          </>
        )}
      </div>

      {selectedFinding && (
        <FindingAdjudicationForm
          key={selectedFinding.id}
          findings={findings}
          selectedFinding={selectedFinding}
          selectedIndex={selectedIndex}
          activeDecision={activeDecision}
          decisions={decisions}
          onSelectFinding={onSelectFinding}
          onUpdateDecision={onUpdateDecision}
          onOpenCitation={onOpenCitation}
          onNotify={onNotify}
          targetMarkets={targetMarkets}
          regulatorPersona={regulatorPersona}
          onTelemetryTokens={onTelemetryTokens}
        />
      )}

      {lockPanelSlot}
    </aside>
  );
}
