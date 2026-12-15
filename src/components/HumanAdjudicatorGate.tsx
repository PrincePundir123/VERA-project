"use client";

import { useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Edit3,
  Loader2,
  Lock,
  MessageSquareWarning,
  Scale,
  Send,
  ShieldAlert,
  Unlock,
} from "lucide-react";
import type {
  AdjudicateResponse,
  DebateMessage,
  FindingDecision,
  GatePolicyEvaluation,
  MarketId,
  RedTeamFinding,
} from "@/types/launchgate";

interface HumanAdjudicatorGateProps {
  findings: RedTeamFinding[];
  selectedFinding: RedTeamFinding | null;
  onSelectFinding: (id: string) => void;
  decisions: Record<string, FindingDecision>;
  onUpdateDecision: (findingId: string, decision: FindingDecision) => void;
  policy: GatePolicyEvaluation;
  targetMarkets: MarketId[];
  onTelemetryTokens: (tokens: number) => void;
  lockPanelSlot?: React.ReactNode;
}

type JudgmentTab = "revise" | "challenge" | "escalate";

interface FindingAdjudicationFormProps {
  findings: RedTeamFinding[];
  selectedFinding: RedTeamFinding;
  activeDecision?: FindingDecision;
  decisions: Record<string, FindingDecision>;
  onSelectFinding: (id: string) => void;
  onUpdateDecision: (findingId: string, decision: FindingDecision) => void;
  targetMarkets: MarketId[];
  onTelemetryTokens: (tokens: number) => void;
}

function FindingAdjudicationForm({
  findings,
  selectedFinding,
  activeDecision,
  decisions,
  onSelectFinding,
  onUpdateDecision,
  targetMarkets,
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
      } else {
        setShowOverrideBox(false);
        moveToNextPending(selectedFinding.id, {
          ...decisions,
          [selectedFinding.id]: updated,
        });
      }
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Failed to submit defense.",
      );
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
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Failed to escalate finding.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="no-print studio-panel rounded-xl p-4">
      <div className="border-b border-[#27272A] pb-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-[10px] uppercase tracking-wider text-[#38BDF8]">
            Adjudicating · {selectedFinding.primaryArticleId}
          </span>
          <span className="font-mono text-[10px] text-[#A1A1AA]">
            {activeDecision?.status ?? "PENDING"}
          </span>
        </div>
        <h3 className="mt-1 text-xs font-semibold text-[#FAFAFA]">
          {selectedFinding.title}
        </h3>
      </div>

      {/* 3 Judgment Path Tabs */}
      <div className="mt-3 grid grid-cols-3 gap-1 rounded-lg border border-[#27272A] bg-[#09090B] p-1">
        <button
          type="button"
          onClick={() => setActiveTab("revise")}
          className={`flex items-center justify-center gap-1 rounded-md py-1.5 text-[11px] font-medium transition ${
            activeTab === "revise"
              ? "bg-[#111114] text-[#10B981]"
              : "text-[#A1A1AA] hover:text-[#FAFAFA]"
          }`}
        >
          <Edit3 className="h-3 w-3" />
          <span>Revise</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("challenge")}
          className={`flex items-center justify-center gap-1 rounded-md py-1.5 text-[11px] font-medium transition ${
            activeTab === "challenge"
              ? "bg-[#111114] text-[#38BDF8]"
              : "text-[#A1A1AA] hover:text-[#FAFAFA]"
          }`}
        >
          <MessageSquareWarning className="h-3 w-3" />
          <span>Debate</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("escalate")}
          className={`flex items-center justify-center gap-1 rounded-md py-1.5 text-[11px] font-medium transition ${
            activeTab === "escalate"
              ? "bg-[#111114] text-[#F43F5E]"
              : "text-[#A1A1AA] hover:text-[#FAFAFA]"
          }`}
        >
          <Scale className="h-3 w-3" />
          <span>Counsel</span>
        </button>
      </div>

      {errorMsg && (
        <div className="mt-3 flex items-start gap-1.5 rounded border border-[#F43F5E]/40 bg-[#F43F5E]/10 p-2 text-[11px] text-[#FDA4AF]">
          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#F43F5E]" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Path 1: Revise & Accept Fix */}
      {activeTab === "revise" && (
        <div className="mt-3 space-y-3 text-xs">
          <div className="rounded-lg border border-[#27272A] bg-[#09090B] p-2.5">
            <div className="font-mono text-[10px] uppercase text-[#F43F5E]">
              Original Flagged Copy
            </div>
            <p className="mt-1 font-mono text-[11px] text-[#A1A1AA] line-through">
              {selectedFinding.verbatimQuote}
            </p>
          </div>

          <div>
            <label className="mb-1 block font-mono text-[10px] uppercase text-[#10B981]">
              Compliant Replacement Copy (Editable)
            </label>
            <textarea
              value={rewriteDraft}
              onChange={(e) => setRewriteDraft(e.target.value)}
              rows={4}
              className="w-full rounded-lg border border-[#27272A] bg-[#09090B] p-2.5 font-mono text-[11.5px] leading-relaxed text-[#FAFAFA] focus:border-[#10B981] focus:outline-none"
            />
          </div>

          <input
            type="text"
            value={revisionNote}
            onChange={(e) => setRevisionNote(e.target.value)}
            placeholder="Optional rationale note (e.g., Matched legal sign-off)"
            className="w-full rounded-md border border-[#27272A] bg-[#09090B] px-2.5 py-1.5 text-[11px] text-[#FAFAFA] placeholder:text-[#52525B] focus:border-[#10B981] focus:outline-none"
          />

          <button
            type="button"
            onClick={handleApproveRevision}
            disabled={!rewriteDraft.trim()}
            className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#10B981] px-3 py-2 text-xs font-semibold text-[#09090B] transition hover:bg-[#34D399] disabled:opacity-50"
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span>Approve Revision</span>
          </button>
        </div>
      )}

      {/* Path 2: Challenge / Adversarial Debate */}
      {activeTab === "challenge" && (
        <div className="mt-3 space-y-3 text-xs">
          <div className="rounded-lg border border-[#F59E0B]/30 bg-[#F59E0B]/5 p-2.5 text-[11px] text-[#FDE68A]">
            <span className="font-semibold text-[#F59E0B]">
              Question to Resolve:
            </span>{" "}
            {selectedFinding.counterEvidenceQuestion}
          </div>

          {/* Debate Thread */}
          {activeDecision?.debateThread &&
            activeDecision.debateThread.length > 0 && (
              <div className="max-h-52 space-y-2 overflow-y-auto rounded-lg border border-[#27272A] bg-[#09090B] p-2.5">
                {activeDecision.debateThread.map((msg) => (
                  <div
                    key={msg.id}
                    className={`rounded-md p-2 text-[11px] leading-relaxed ${
                      msg.role === "FOUNDER"
                        ? "border border-[#27272A] bg-[#111114] text-[#FAFAFA]"
                        : msg.verdict === "ACCEPTED"
                          ? "border border-[#10B981]/40 bg-[#10B981]/10 text-[#A7F3D0]"
                          : "border border-[#F43F5E]/40 bg-[#F43F5E]/10 text-[#FECDD3]"
                    }`}
                  >
                    <div className="mb-1 font-mono text-[10px] font-semibold uppercase">
                      {msg.role === "FOUNDER"
                        ? "Founder Defense"
                        : `Agent 3 Adjudicator · ${msg.verdict}`}
                    </div>
                    <p className="whitespace-pre-line">{msg.content}</p>
                  </div>
                ))}
              </div>
            )}

          <textarea
            value={defenseInput}
            onChange={(e) => setDefenseInput(e.target.value)}
            rows={3}
            placeholder='Explain factual controls (e.g., "GeoIP disables pre-checked boxes in EU and we use double opt-in logs") or test pushing back...'
            className="w-full rounded-lg border border-[#27272A] bg-[#09090B] p-2.5 text-[11.5px] text-[#FAFAFA] placeholder:text-[#52525B] focus:border-[#38BDF8] focus:outline-none"
          />

          <button
            type="button"
            onClick={handleSubmitDefense}
            disabled={isSubmitting || !defenseInput.trim()}
            className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#38BDF8] px-3 py-2 text-xs font-semibold text-[#09090B] transition hover:bg-[#7DD3FC] disabled:opacity-50"
          >
            {isSubmitting ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Send className="h-3.5 w-3.5" />
            )}
            <span>Submit Defense to Adjudicator</span>
          </button>

          {(showOverrideBox ||
            activeDecision?.status === "OVERRIDDEN_RISK_ACCEPTED") && (
            <div className="space-y-2 rounded-lg border border-[#F59E0B]/40 bg-[#F59E0B]/5 p-3">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#F59E0B]">
                <ShieldAlert className="h-3.5 w-3.5" />
                <span>Adjudicator Pushed Back — Explicit Risk Override</span>
              </div>
              <input
                type="text"
                value={overrideNote}
                onChange={(e) => setOverrideNote(e.target.value)}
                placeholder="Reason for accepting residual legal risk..."
                className="w-full rounded border border-[#27272A] bg-[#09090B] px-2.5 py-1.5 text-[11px] text-[#FAFAFA] placeholder:text-[#52525B] focus:border-[#F59E0B] focus:outline-none"
              />
              <button
                type="button"
                onClick={handleOverrideRisk}
                className="w-full rounded-md border border-[#F59E0B]/60 bg-[#F59E0B]/15 px-3 py-1.5 text-[11px] font-semibold text-[#FCD34D] transition hover:bg-[#F59E0B]/25"
              >
                Override with Logged Risk Acceptance
              </button>
            </div>
          )}
        </div>
      )}

      {/* Path 3: Escalate to Human Legal Counsel */}
      {activeTab === "escalate" && (
        <div className="mt-3 space-y-3 text-xs">
          <p className="leading-relaxed text-[#A1A1AA]">
            Marks this finding as{" "}
            <span className="font-mono text-[#FDA4AF]">
              BLOCKER — COUNSEL REQUIRED
            </span>{" "}
            and generates 2 statute-grounded questions for your startup
            attorney.
          </p>

          <button
            type="button"
            onClick={handleEscalateCounsel}
            disabled={isSubmitting}
            className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-[#F43F5E]/60 bg-[#F43F5E]/15 px-3 py-2 text-xs font-semibold text-[#FDA4AF] transition hover:bg-[#F43F5E]/25 disabled:opacity-50"
          >
            {isSubmitting ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Scale className="h-3.5 w-3.5" />
            )}
            <span>Escalate to Human Legal Counsel</span>
          </button>

          {activeDecision?.counselQuestions &&
            activeDecision.counselQuestions.length > 0 && (
              <div className="space-y-1.5 rounded-lg border border-[#F43F5E]/30 bg-[#09090B] p-3">
                <div className="font-mono text-[10px] uppercase text-[#FDA4AF]">
                  Questions Prepared for Legal Counsel
                </div>
                <ol className="list-decimal space-y-1.5 pl-4 text-[11px] leading-relaxed text-[#E4E4E7]">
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
  policy,
  targetMarkets,
  onTelemetryTokens,
  lockPanelSlot,
}: HumanAdjudicatorGateProps) {
  const activeDecision = selectedFinding
    ? decisions[selectedFinding.id]
    : undefined;

  const progressPct =
    policy.totalFindings > 0
      ? Math.round((policy.adjudicatedCount / policy.totalFindings) * 100)
      : 0;

  return (
    <aside className="space-y-4 lg:sticky lg:top-16">
      {/* Gate Status Header */}
      <div className="no-print studio-panel rounded-xl p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2">
            {policy.canLock ? (
              <Unlock className="h-4 w-4 text-[#10B981]" />
            ) : (
              <Lock className="h-4 w-4 text-[#F59E0B]" />
            )}
            <div>
              <h2 className="text-xs font-bold uppercase tracking-wider text-[#FAFAFA]">
                {policy.canLock
                  ? "GATE UNLOCKED: READY TO SIGN"
                  : findings.length > 0
                    ? "GATE LOCKED: AWAITING FOUNDER JUDGMENT"
                    : "3. Human Adjudicator Gate"}
              </h2>
              <p className="mt-0.5 text-[11px] text-[#A1A1AA]">
                {findings.length > 0
                  ? `${policy.adjudicatedCount} / ${policy.totalFindings} Risks Adjudicated`
                  : "Run an audit to unlock human adjudication"}
              </p>
            </div>
          </div>
          {findings.length > 0 && (
            <span
              className={`rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold ${
                policy.canLock
                  ? "border-[#10B981]/50 bg-[#10B981]/15 text-[#10B981]"
                  : "border-[#F59E0B]/50 bg-[#F59E0B]/15 text-[#F59E0B]"
              }`}
            >
              {progressPct}%
            </span>
          )}
        </div>

        {/* Progress Bar */}
        {findings.length > 0 && (
          <>
            <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[#27272A]">
              <div
                className={`h-full transition-all duration-300 ${
                  policy.canLock ? "bg-[#10B981]" : "bg-[#F59E0B]"
                }`}
                style={{ width: `${progressPct}%` }}
              />
            </div>

            {/* Quick Finding Switcher Pills */}
            <div className="mt-3 flex flex-wrap gap-1.5">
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
                    className={`flex items-center gap-1.5 rounded-md border px-2 py-1 font-mono text-[10px] transition ${
                      isSelected
                        ? "border-[#38BDF8] bg-[#38BDF8]/15 text-[#FAFAFA]"
                        : "border-[#27272A] bg-[#09090B] text-[#A1A1AA] hover:text-[#FAFAFA]"
                    }`}
                  >
                    <span className={`h-1.5 w-1.5 rounded-full ${dotColor}`} />
                    <span>#{idx + 1}</span>
                  </button>
                );
              })}
            </div>
          </>
        )}
      </div>

      {/* Active Finding Adjudication Controls (keyed by finding ID for clean reset) */}
      {selectedFinding && (
        <FindingAdjudicationForm
          key={selectedFinding.id}
          findings={findings}
          selectedFinding={selectedFinding}
          activeDecision={activeDecision}
          decisions={decisions}
          onSelectFinding={onSelectFinding}
          onUpdateDecision={onUpdateDecision}
          targetMarkets={targetMarkets}
          onTelemetryTokens={onTelemetryTokens}
        />
      )}

      {/* Cryptographic Lock Slot */}
      {lockPanelSlot ?? (
        <div className="studio-panel rounded-xl p-4">
          <button
            type="button"
            disabled
            className="flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-lg border border-[#27272A] bg-[#09090B] px-4 py-2.5 text-xs font-semibold text-[#A1A1AA] opacity-60"
          >
            <Lock className="h-3.5 w-3.5" />
            <span>
              {policy.canLock
                ? "SHA-256 Decision Lock Ready"
                : `Sign & Lock Decision (${policy.adjudicatedCount}/${policy.totalFindings} Adjudicated)`}
            </span>
          </button>
        </div>
      )}
    </aside>
  );
}
