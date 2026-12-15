"use client";

import { useEffect, useState } from "react";
import { Check, Copy, GitCompareArrows, X } from "lucide-react";
import { buildApprovedCopy } from "@/lib/agents/report-compiler";
import type { FindingDecision, RedTeamFinding } from "@/types/launchgate";

interface RedlineDiffModalProps {
  isOpen: boolean;
  onClose: () => void;
  originalCopy: string;
  findings: RedTeamFinding[];
  decisions: Record<string, FindingDecision>;
  onNotify?: (toast: {
    tone: "verified" | "warning" | "error" | "info";
    title: string;
    description: string;
  }) => void;
}

export function RedlineDiffModal({
  isOpen,
  onClose,
  originalCopy,
  findings,
  decisions,
  onNotify,
}: RedlineDiffModalProps) {
  const [copiedClean, setCopiedClean] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const cleanCopy = buildApprovedCopy(originalCopy, findings, decisions);
  const revisedCount = findings.filter(
    (f) => decisions[f.id]?.status === "APPROVED_REVISION",
  ).length;

  const handleCopyClean = async () => {
    try {
      await navigator.clipboard.writeText(cleanCopy);
      setCopiedClean(true);
      onNotify?.({
        tone: "verified",
        title: "Clean Launch Copy Copied",
        description: "Ready to paste into Webflow, Framer, or ad manager.",
      });
      setTimeout(() => setCopiedClean(false), 1600);
    } catch {
      onNotify?.({
        tone: "warning",
        title: "Clipboard Unavailable",
        description: "Copy permission blocked by browser context.",
      });
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[86vh] w-full max-w-4xl flex-col overflow-hidden rounded-lg border border-white/[0.16] bg-[#111114] shadow-2xl"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] px-5 py-3.5">
          <div className="flex items-center gap-2">
            <GitCompareArrows
              className="h-4 w-4 text-[#10B981]"
              strokeWidth={1.75}
            />
            <div>
              <h3 className="text-sm font-semibold text-[#F4F4F5]">
                Redline Diff · Original vs. Launch-Ready Copy
              </h3>
              <p className="font-mono text-[11px] tabular-nums text-[#A1A1AA]">
                {revisedCount} of {findings.length} finding(s) rewritten
                {revisedCount === 0
                  ? " · Approve revisions in the Human Gate to preview live replacements"
                  : ""}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void handleCopyClean()}
              className="flex h-7 items-center gap-1.5 rounded bg-[#FAFAFA] px-2.5 text-xs font-semibold text-[#09090B] transition-colors hover:bg-zinc-200"
            >
              {copiedClean ? (
                <>
                  <Check className="h-3.5 w-3.5" strokeWidth={1.75} />
                  <span>Copied Clean</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" strokeWidth={1.75} />
                  <span>Copy Clean Copy</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded border border-white/[0.08] bg-[#18181B] p-1 text-[#A1A1AA] hover:text-[#F4F4F5]"
              aria-label="Close diff modal"
            >
              <X className="h-4 w-4" strokeWidth={1.75} />
            </button>
          </div>
        </div>

        <div className="grid flex-1 grid-cols-1 gap-4 overflow-y-auto p-5 lg:grid-cols-2">
          <div className="flex min-w-0 flex-col rounded-md border border-white/[0.08] bg-[#09090B]">
            <div className="border-b border-white/[0.08] bg-[#18181B] px-3 py-2 font-mono text-[10px] uppercase tracking-wider text-[#F43F5E]">
              Original Flagged Clauses
            </div>
            <div className="space-y-2 p-3">
              {findings.map((f, idx) => {
                const dec = decisions[f.id];
                const isRevised =
                  dec?.status === "APPROVED_REVISION" &&
                  Boolean(dec.revisedText?.trim());
                return (
                  <div
                    key={f.id}
                    className={`rounded border p-2.5 text-xs ${
                      isRevised
                        ? "border-[#10B981]/30 bg-[#111114]"
                        : "border-white/[0.08] bg-[#111114]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 font-mono text-[10px] text-[#71717A]">
                      <span>
                        R0{idx + 1} · [{f.primaryArticleId}]
                      </span>
                      <span
                        className={
                          isRevised
                            ? "text-[#10B981]"
                            : dec?.status === "CLOSED_FOUNDER_VERIFIED"
                              ? "text-[#10B981]"
                              : dec?.status === "OVERRIDDEN_RISK_ACCEPTED"
                                ? "text-[#F59E0B]"
                                : dec?.status === "BLOCKER_COUNSEL_REQUIRED"
                                  ? "text-[#F43F5E]"
                                  : "text-[#71717A]"
                        }
                      >
                        {dec?.status ?? "PENDING"}
                      </span>
                    </div>
                    <p
                      className={`mt-1.5 break-words rounded border border-[#F43F5E]/25 bg-[#F43F5E]/[0.05] px-2 py-1.5 font-mono text-[11px] leading-relaxed ${
                        isRevised
                          ? "text-[#F43F5E] line-through"
                          : "text-[#F4F4F5]"
                      }`}
                    >
                      {f.verbatimQuote}
                    </p>
                    {isRevised && dec?.revisedText && (
                      <div className="mt-1.5 rounded border border-[#10B981]/35 bg-[#10B981]/[0.07] px-2 py-1.5">
                        <div className="font-mono text-[9.5px] uppercase tracking-wider text-[#10B981]">
                          Approved Rewrite
                        </div>
                        <p className="mt-0.5 break-words font-mono text-[11px] leading-relaxed text-[#10B981]">
                          {dec.revisedText}
                        </p>
                      </div>
                    )}
                    {!isRevised &&
                      dec &&
                      dec.status !== "PENDING" &&
                      dec.founderRationale && (
                        <div className="mt-1.5 rounded border border-white/[0.08] bg-[#18181B] px-2 py-1 font-mono text-[10px] text-[#A1A1AA]">
                          Rationale: {dec.founderRationale}
                        </div>
                      )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex min-w-0 flex-col rounded-md border border-white/[0.08] bg-[#09090B]">
            <div className="border-b border-white/[0.08] bg-[#18181B] px-3 py-2 font-mono text-[10px] uppercase tracking-wider text-[#10B981]">
              Assembled Shippable Launch Copy
            </div>
            <pre className="flex-1 whitespace-pre-wrap break-words p-3 font-mono text-[11px] leading-relaxed text-[#F4F4F5]">
              {cleanCopy}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}
