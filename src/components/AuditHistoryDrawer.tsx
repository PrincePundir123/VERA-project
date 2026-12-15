"use client";

import { useEffect, useState } from "react";
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  Download,
  Link2,
  Loader2,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  X,
} from "lucide-react";
import { sha256Hex } from "@/lib/crypto-lock";
import type {
  WorkbenchChainEntry,
  WorkbenchChainReport,
} from "@/types/launchgate";

interface AuditHistoryDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  entries: WorkbenchChainEntry[];
  chainReport: WorkbenchChainReport;
  isVerifying: boolean;
  canRestoreClean: boolean;
  onVerifyChain: () => void;
  onSimulateTamper: () => void;
  onRestoreClean: () => void;
  onClearHistory: () => void;
  onNotify?: (toast: {
    tone: "verified" | "warning" | "error" | "info";
    title: string;
    description: string;
  }) => void;
}

export function AuditHistoryDrawer({
  isOpen,
  onClose,
  entries,
  chainReport,
  isVerifying,
  canRestoreClean,
  onVerifyChain,
  onSimulateTamper,
  onRestoreClean,
  onClearHistory,
  onNotify,
}: AuditHistoryDrawerProps) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const brokenSet = new Set(chainReport.brokenSequences);

  const handleCopy = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      onNotify?.({
        tone: "info",
        title: "Digest Copied",
        description: "SHA-256 hash copied to clipboard.",
      });
      setTimeout(() => setCopiedKey(null), 1500);
    } catch {
      onNotify?.({
        tone: "warning",
        title: "Clipboard Unavailable",
        description: "Copy permission blocked by browser context.",
      });
    }
  };

  const handleDownloadLockfile = async (entry: WorkbenchChainEntry) => {
    try {
      const approvedCopySha256 = await sha256Hex(
        entry.receipt.payload.approvedCopy.replace(/\r\n/g, "\n"),
      );
      const json = JSON.stringify(
        {
          schema: "launchgate.ci-lock.v1",
          sequence: entry.sequence,
          auditId: entry.auditId,
          sha256: entry.receiptHash,
          approvedCopySha256,
          entryHash: entry.entryHash,
          previousHash: entry.previousHash,
          clearanceLevel: entry.clearanceLevel,
          targetMarkets: entry.targetMarkets,
          lockedAt: entry.lockedAt,
        },
        null,
        2,
      );
      const blob = new Blob([json], {
        type: "application/json;charset=utf-8",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `launchgate-${entry.auditId}.json`;
      a.click();
      URL.revokeObjectURL(url);
      onNotify?.({
        tone: "verified",
        title: "Block Lockfile Downloaded",
        description: `Saved launchgate-${entry.auditId}.json.`,
      });
    } catch (err) {
      onNotify?.({
        tone: "error",
        title: "Lockfile Export Failed",
        description:
          err instanceof Error
            ? err.message
            : "Unable to compute approved copy SHA-256.",
      });
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/70"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex h-full w-full max-w-lg flex-col border-l border-white/[0.16] bg-[#111114]"
      >
        <div className="flex items-center justify-between border-b border-white/[0.08] px-4 py-3">
          <div className="flex items-center gap-2">
            <Link2 className="h-4 w-4 text-[#A1A1AA]" strokeWidth={1.75} />
            <div>
              <h2 className="text-sm font-semibold text-[#F4F4F5]">
                Chained Audit History
              </h2>
              <p className="font-mono text-[10px] tabular-nums text-[#71717A]">
                {entries.length} signed launch block(s)
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded border border-white/[0.08] bg-[#18181B] p-1 text-[#A1A1AA] hover:text-[#F4F4F5]"
            aria-label="Close audit history"
          >
            <X className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 border-b border-white/[0.08] bg-[#09090B] px-4 py-2.5">
          <button
            type="button"
            disabled={entries.length === 0 || isVerifying}
            onClick={onVerifyChain}
            className="flex h-7 items-center gap-1.5 rounded border border-[#10B981]/35 bg-[#10B981]/10 px-2.5 text-[11px] font-medium text-[#10B981] hover:bg-[#10B981]/20 disabled:opacity-45"
          >
            {isVerifying ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" strokeWidth={1.75} />
            ) : (
              <ShieldCheck className="h-3.5 w-3.5" strokeWidth={1.75} />
            )}
            <span>Verify Chain</span>
          </button>

          <button
            type="button"
            disabled={entries.length === 0 || isVerifying}
            onClick={onSimulateTamper}
            className="flex h-7 items-center gap-1.5 rounded border border-[#F43F5E]/35 bg-[#F43F5E]/10 px-2.5 text-[11px] font-medium text-[#F43F5E] hover:bg-[#F43F5E]/20 disabled:opacity-45"
          >
            <AlertTriangle className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>Simulate Tamper</span>
          </button>

          <button
            type="button"
            disabled={entries.length === 0 || isVerifying}
            onClick={onClearHistory}
            className="ml-auto flex h-7 items-center gap-1 rounded border border-white/[0.08] bg-[#18181B] px-2.5 text-[11px] text-[#A1A1AA] hover:text-[#F4F4F5] disabled:opacity-45"
          >
            <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>Clear</span>
          </button>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto p-4">
          {entries.length === 0 ? (
            <div className="rounded-md border border-white/[0.08] bg-[#09090B] p-6 text-center">
              <Link2
                className="mx-auto h-5 w-5 text-[#71717A]"
                strokeWidth={1.75}
              />
              <h3 className="mt-2.5 text-xs font-semibold text-[#F4F4F5]">
                No Signed Launches Yet
              </h3>
              <p className="mt-1 text-[11px] leading-relaxed text-[#A1A1AA]">
                Sign & lock any LaunchGate audit to append a SHA-256 block
                chained to the previous launch receipt.
              </p>
            </div>
          ) : (
            <>
              <div
                className={`rounded-md border p-3 text-xs ${
                  chainReport.isValid
                    ? "border-[#10B981]/35 bg-[#10B981]/[0.06]"
                    : "border-[#F43F5E]/50 bg-[#F43F5E]/10"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 font-medium">
                    {chainReport.isValid ? (
                      <>
                        <CheckCircle2
                          className="h-4 w-4 text-[#10B981]"
                          strokeWidth={1.75}
                        />
                        <span className="text-[#10B981]">
                          All {entries.length} Launch Block(s) Verified
                        </span>
                      </>
                    ) : (
                      <>
                        <ShieldAlert
                          className="h-4 w-4 text-[#F43F5E]"
                          strokeWidth={1.75}
                        />
                        <span className="text-[#F43F5E]">
                          Chain Integrity Broken
                        </span>
                      </>
                    )}
                  </div>
                </div>
                {chainReport.reason && (
                  <p className="mt-1.5 font-mono text-[11px] text-[#F43F5E]">
                    {chainReport.reason}
                  </p>
                )}
                {!chainReport.isValid && canRestoreClean && (
                  <button
                    type="button"
                    onClick={onRestoreClean}
                    className="mt-2 flex h-7 items-center gap-1.5 rounded border border-[#10B981]/40 bg-[#10B981]/10 px-2.5 text-[11px] font-medium text-[#10B981] hover:bg-[#10B981]/20"
                  >
                    <RotateCcw className="h-3 w-3" strokeWidth={1.75} />
                    <span>Restore Clean Chain</span>
                  </button>
                )}
              </div>

              <div className="space-y-2">
                {[...entries].reverse().map((entry) => {
                  const isBroken = brokenSet.has(entry.sequence);
                  return (
                    <div
                      key={`${entry.auditId}-${entry.sequence}`}
                      className={`rounded-md border p-3 text-xs ${
                        isBroken
                          ? "border-[#F43F5E]/60 bg-[#F43F5E]/[0.06]"
                          : "border-white/[0.08] bg-[#09090B]"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 font-mono text-[10px]">
                          <span className="rounded border border-white/[0.08] bg-[#18181B] px-1.5 py-0.5 text-[#F4F4F5]">
                            BLK #{String(entry.sequence).padStart(2, "0")}
                          </span>
                          <span className="text-[#A1A1AA]">
                            {entry.auditId}
                          </span>
                        </div>
                        <span
                          className={`font-mono text-[10px] ${
                            entry.clearanceLevel === "CLEARED"
                              ? "text-[#10B981]"
                              : "text-[#F59E0B]"
                          }`}
                        >
                          {entry.clearanceLevel}
                        </span>
                      </div>

                      <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1">
                          {entry.targetMarkets.map((m) => (
                            <span
                              key={m}
                              className="rounded border border-white/[0.08] bg-[#18181B] px-1.5 py-0.5 font-mono text-[9.5px] text-[#38BDF8]"
                            >
                              {m}
                            </span>
                          ))}
                        </div>
                        {!isBroken && (
                          <button
                            type="button"
                            onClick={() => void handleDownloadLockfile(entry)}
                            className="flex items-center gap-1 font-mono text-[10px] text-[#A1A1AA] hover:text-[#F4F4F5]"
                          >
                            <Download className="h-3 w-3" strokeWidth={1.75} />
                            <span>Lockfile</span>
                          </button>
                        )}
                      </div>

                      <p className="mt-1.5 truncate font-mono text-[11px] text-[#A1A1AA]">
                        {entry.approvedCopyPreview}
                      </p>

                      <div className="mt-2 space-y-1 border-t border-white/[0.08] pt-2 font-mono text-[10px] tabular-nums">
                        <div className="flex items-center justify-between gap-2 text-[#71717A]">
                          <span>PREV</span>
                          <span className="truncate">{entry.previousHash}</span>
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[#71717A]">ENTRY_SHA</span>
                          <div className="flex min-w-0 items-center gap-1.5">
                            <span
                              className={`truncate ${
                                isBroken ? "text-[#F43F5E]" : "text-[#10B981]"
                              }`}
                            >
                              {entry.entryHash}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                void handleCopy(
                                  `entry-${entry.sequence}`,
                                  entry.entryHash,
                                )
                              }
                              className="shrink-0 text-[#A1A1AA] hover:text-[#F4F4F5]"
                              aria-label="Copy entry hash"
                            >
                              {copiedKey === `entry-${entry.sequence}` ? (
                                <Check
                                  className="h-3 w-3 text-[#10B981]"
                                  strokeWidth={1.75}
                                />
                              ) : (
                                <Copy className="h-3 w-3" strokeWidth={1.75} />
                              )}
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
