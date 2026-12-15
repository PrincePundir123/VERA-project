"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  Download,
  Eye,
  Link2,
  Loader2,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  X,
} from "lucide-react";
import { exportAuditLedgerJson } from "@/lib/crypto-ledger";
import type { AuditRecord, ChainVerificationReport } from "@/types/compliance";

interface AuditLedgerPanelProps {
  records: AuditRecord[];
  chainReport: ChainVerificationReport;
  isVerifying: boolean;
  canRestoreCleanChain: boolean;
  onVerifyChain: () => void;
  onSimulateTamper: () => void;
  onRestoreCleanChain: () => void;
  onClearLedger: () => void;
  onRunFirstEvaluation: () => void;
  onNotify: (toast: {
    tone: "verified" | "warning" | "error" | "info";
    title: string;
    description: string;
  }) => void;
}

function HashRow({
  label,
  value,
  valueClassName = "text-[#FAFAFA]",
  fullBreak = false,
  onCopied,
}: {
  label: string;
  value: string;
  valueClassName?: string;
  fullBreak?: boolean;
  onCopied: (label: string, ok: boolean) => void;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      onCopied(label, true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      onCopied(label, false);
    }
  };

  return (
    <div className="flex min-w-0 items-center justify-between gap-2">
      <span className="shrink-0 text-[#A1A1AA]">{label}</span>
      <div className="flex min-w-0 items-center gap-1.5">
        <span
          className={`min-w-0 font-mono tabular-nums ${
            fullBreak ? "break-all" : "truncate"
          } ${valueClassName}`}
          title={value}
        >
          {value}
        </span>
        <button
          type="button"
          onClick={() => void handleCopy()}
          className="shrink-0 rounded border border-white/10 bg-[#050505] p-1 text-[#A1A1AA] transition hover:border-white/25 hover:text-[#FAFAFA]"
          aria-label={`Copy ${label}`}
        >
          {copied ? (
            <Check className="h-2.5 w-2.5 text-emerald-400" />
          ) : (
            <Copy className="h-2.5 w-2.5" />
          )}
        </button>
      </div>
    </div>
  );
}

export function AuditLedgerPanel({
  records,
  chainReport,
  isVerifying,
  canRestoreCleanChain,
  onVerifyChain,
  onSimulateTamper,
  onRestoreCleanChain,
  onClearLedger,
  onRunFirstEvaluation,
  onNotify,
}: AuditLedgerPanelProps) {
  const [inspectedRecord, setInspectedRecord] = useState<AuditRecord | null>(
    null,
  );
  const [copiedHead, setCopiedHead] = useState(false);
  const brokenSequenceSet = new Set(chainReport.issues.map((i) => i.sequence));

  useEffect(() => {
    if (!inspectedRecord) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setInspectedRecord(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [inspectedRecord]);

  const handleHashCopied = (label: string, ok: boolean) => {
    if (ok) {
      onNotify({
        tone: "info",
        title: `${label} Copied`,
        description: "Full 64-character SHA-256 digest copied to clipboard.",
      });
    } else {
      onNotify({
        tone: "warning",
        title: "Clipboard Unavailable",
        description: "Copy permission blocked by browser context.",
      });
    }
  };

  const handleCopyHead = async () => {
    try {
      await navigator.clipboard.writeText(chainReport.headHash);
      setCopiedHead(true);
      handleHashCopied("HEAD_HASH", true);
      setTimeout(() => setCopiedHead(false), 1500);
    } catch {
      handleHashCopied("HEAD_HASH", false);
    }
  };

  const handleExportJson = () => {
    if (records.length === 0 || !chainReport.isValid) return;
    try {
      const jsonText = exportAuditLedgerJson(records, chainReport);
      const blob = new Blob([jsonText], {
        type: "application/json;charset=utf-8",
      });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `launchgate-audit-ledger-${records.length}blk.json`;
      anchor.click();
      URL.revokeObjectURL(url);
      onNotify({
        tone: "verified",
        title: "Audit Ledger Exported",
        description: `Downloaded verified JSON chain (${records.length} block(s)).`,
      });
    } catch {
      onNotify({
        tone: "error",
        title: "Export Failed",
        description: "Unable to generate JSON ledger export.",
      });
    }
  };

  return (
    <>
      <section className="obsidian-card min-w-0 space-y-4 rounded-xl p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3.5">
          <div className="flex min-w-0 items-center gap-2">
            <Link2 className="h-4 w-4 shrink-0 text-[#A1A1AA]" />
            <div className="min-w-0">
              <h2 className="text-sm font-semibold text-[#FAFAFA]">
                Tamper-Evident SHA-256 Audit Ledger
              </h2>
              <div className="mt-0.5 flex items-center gap-1.5 font-mono text-[11px] tabular-nums text-[#A1A1AA]">
                <span className="truncate">
                  Head: {chainReport.headHash.slice(0, 14)}... ({records.length}{" "}
                  record{records.length === 1 ? "" : "s"})
                </span>
                {records.length > 0 && (
                  <button
                    type="button"
                    onClick={() => void handleCopyHead()}
                    className="shrink-0 rounded border border-white/10 bg-[#050505] p-0.5 text-[#A1A1AA] transition hover:text-[#FAFAFA]"
                    aria-label="Copy head SHA-256 hash"
                  >
                    {copiedHead ? (
                      <Check className="h-2.5 w-2.5 text-emerald-400" />
                    ) : (
                      <Copy className="h-2.5 w-2.5" />
                    )}
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              disabled={records.length === 0 || isVerifying}
              onClick={onVerifyChain}
              className="flex items-center gap-1.5 rounded-lg border border-emerald-400/40 bg-emerald-400/10 px-2.5 py-1.5 text-[11px] font-semibold text-emerald-400 transition hover:bg-emerald-400/20 disabled:cursor-not-allowed disabled:opacity-45"
            >
              {isVerifying ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <ShieldCheck className="h-3.5 w-3.5" />
              )}
              <span>Verify Chain</span>
            </button>

            <button
              type="button"
              disabled={records.length === 0 || isVerifying}
              onClick={onSimulateTamper}
              className="flex items-center gap-1.5 rounded-lg border border-rose-400/40 bg-rose-400/10 px-2.5 py-1.5 text-[11px] font-semibold text-rose-400 transition hover:bg-rose-400/20 disabled:cursor-not-allowed disabled:opacity-45"
            >
              <AlertTriangle className="h-3.5 w-3.5" />
              <span>Simulate Tamper</span>
            </button>

            <button
              type="button"
              disabled={
                records.length === 0 || !chainReport.isValid || isVerifying
              }
              onClick={handleExportJson}
              className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#050505] px-2.5 py-1.5 text-[11px] font-medium text-[#FAFAFA] transition hover:border-white/20 disabled:cursor-not-allowed disabled:opacity-45"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Export</span>
            </button>

            <button
              type="button"
              disabled={records.length === 0 || isVerifying}
              onClick={onClearLedger}
              className="flex items-center gap-1 rounded-lg border border-white/10 bg-[#050505] px-2.5 py-1.5 text-[11px] font-medium text-[#A1A1AA] transition hover:border-white/20 hover:text-[#FAFAFA] disabled:cursor-not-allowed disabled:opacity-45"
              aria-label="Clear audit ledger"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>
          </div>
        </div>

        {records.length === 0 ? (
          <div className="obsidian-subcard flex flex-col items-center justify-center rounded-lg p-7 text-center">
            <Link2 className="h-6 w-6 text-[#A1A1AA]" />
            <h3 className="mt-3 text-xs font-semibold text-[#FAFAFA]">
              Hash Chain At Genesis State
            </h3>
            <p className="mt-1 max-w-sm text-[11px] leading-relaxed text-[#A1A1AA]">
              Every deterministic rule check and human-gate sign-off is chained
              to the previous record via Web Crypto SHA-256.
            </p>
            <button
              type="button"
              onClick={onRunFirstEvaluation}
              className="mt-3.5 flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.06] px-3 py-1.5 text-[11px] font-medium text-[#FAFAFA] transition hover:bg-white/10"
            >
              <RotateCcw className="h-3 w-3" />
              <span>Append First Evaluation Block</span>
            </button>
          </div>
        ) : (
          <>
            <div
              className={`rounded-lg border p-3 text-xs ${
                chainReport.isValid
                  ? "border-emerald-400/40 bg-emerald-400/5"
                  : "border-rose-400/50 bg-rose-400/10"
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-semibold">
                  {chainReport.isValid ? (
                    <>
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                      <span className="text-emerald-400">
                        CRYPTOGRAPHIC CHAIN VERIFIED
                      </span>
                    </>
                  ) : (
                    <>
                      <ShieldAlert className="h-4 w-4 shrink-0 text-rose-400" />
                      <span className="text-rose-400">
                        TAMPERING DETECTED ({chainReport.issues.length}{" "}
                        INTEGRITY VIOLATION
                        {chainReport.issues.length === 1 ? "" : "S"})
                      </span>
                    </>
                  )}
                </div>
                <span className="font-mono text-[10px] tabular-nums text-[#A1A1AA]">
                  {chainReport.checkedAt || "GENESIS"}
                </span>
              </div>

              {!chainReport.isValid && (
                <div className="mt-2.5 space-y-2 border-t border-rose-400/25 pt-2.5">
                  <ul className="space-y-1 font-mono text-[11px] text-rose-400">
                    {chainReport.issues.map((issue, idx) => (
                      <li
                        key={`${issue.recordId}-${issue.issueType}-${idx}`}
                        className="break-words"
                      >
                        [{issue.issueType}] {issue.message}
                      </li>
                    ))}
                  </ul>
                  <div className="flex flex-wrap gap-2">
                    {canRestoreCleanChain && (
                      <button
                        type="button"
                        onClick={onRestoreCleanChain}
                        className="flex items-center gap-1.5 rounded-lg border border-emerald-400/40 bg-emerald-400/10 px-3 py-1.5 text-[11px] font-semibold text-emerald-400 transition hover:bg-emerald-400/20"
                      >
                        <RotateCcw className="h-3 w-3" />
                        <span>Restore Pre-Tamper Chain</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={onClearLedger}
                      className="flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#050505] px-3 py-1.5 text-[11px] font-medium text-[#FAFAFA] transition hover:bg-white/10"
                    >
                      <Trash2 className="h-3 w-3" />
                      <span>Reset to Genesis</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="max-h-[380px] space-y-2.5 overflow-y-auto pr-1">
              {[...records].reverse().map((record) => {
                const isCorrupted = brokenSequenceSet.has(record.sequence);
                const statusColor =
                  record.gateStatus === "CLEARED"
                    ? "text-emerald-400 border-emerald-400/35 bg-emerald-400/10"
                    : record.gateStatus === "BLOCKED"
                      ? "text-rose-400 border-rose-400/35 bg-rose-400/10"
                      : "text-amber-400 border-amber-400/35 bg-amber-400/10";

                return (
                  <div
                    key={record.id}
                    className={`obsidian-subcard min-w-0 rounded-lg p-3.5 text-xs ${
                      isCorrupted ? "border-rose-400/70 bg-rose-400/5" : ""
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex min-w-0 flex-wrap items-center gap-2">
                        <span className="rounded border border-white/10 bg-white/[0.04] px-1.5 py-0.5 font-mono text-[10px] font-semibold tabular-nums text-[#FAFAFA]">
                          BLK #{String(record.sequence).padStart(2, "0")}
                        </span>
                        <span className="font-mono text-[10px] text-[#A1A1AA]">
                          {record.eventType}
                        </span>
                        <span className="truncate font-semibold text-[#FAFAFA]">
                          {record.assetName}
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <span
                          className={`rounded border px-2 py-0.5 font-mono text-[10px] font-semibold ${statusColor}`}
                        >
                          {record.gateStatus}
                        </span>
                        <button
                          type="button"
                          onClick={() => setInspectedRecord(record)}
                          className="flex items-center gap-1 rounded border border-white/10 bg-[#050505] px-2 py-0.5 text-[10px] font-medium text-[#A1A1AA] transition hover:border-white/25 hover:text-[#FAFAFA]"
                        >
                          <Eye className="h-3 w-3" />
                          <span>Inspect</span>
                        </button>
                      </div>
                    </div>

                    {record.humanDecision && (
                      <div className="mt-2 break-words rounded border border-white/10 bg-[#050505] px-2.5 py-1.5 text-[11px] text-[#FAFAFA]">
                        <span className="font-mono text-[10px] text-[#A1A1AA]">
                          {record.humanDecision.operatorName} (
                          {record.humanDecision.action}):
                        </span>{" "}
                        {record.humanDecision.rationale}
                      </div>
                    )}

                    <div className="mt-2.5 space-y-1.5 border-t border-white/10 pt-2 font-mono text-[10px] tabular-nums">
                      <div className="flex items-center justify-between gap-2 text-[#A1A1AA]">
                        <span className="shrink-0">TIMESTAMP</span>
                        <span className="truncate text-[#FAFAFA]">
                          {record.timestamp}
                        </span>
                      </div>
                      <HashRow
                        label="PREV_HASH"
                        value={record.previousHash}
                        valueClassName="text-[#A1A1AA]"
                        onCopied={handleHashCopied}
                      />
                      <HashRow
                        label="PAYLOAD_HASH"
                        value={record.payloadHash}
                        valueClassName="text-[#FAFAFA]"
                        onCopied={handleHashCopied}
                      />
                      <HashRow
                        label="RECORD_HASH"
                        value={record.recordHash}
                        valueClassName={
                          isCorrupted ? "text-rose-400" : "text-emerald-400"
                        }
                        onCopied={handleHashCopied}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </section>

      <AnimatePresence>
        {inspectedRecord && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setInspectedRecord(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.97, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 8 }}
              onClick={(e) => e.stopPropagation()}
              className="obsidian-card max-h-[86vh] w-full max-w-2xl overflow-y-auto rounded-xl p-5 shadow-2xl"
            >
              <div className="flex items-start justify-between gap-3 border-b border-white/10 pb-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] text-[#A1A1AA]">
                    <span className="rounded border border-white/15 bg-white/[0.04] px-1.5 py-0.5 text-[#FAFAFA]">
                      BLK #{String(inspectedRecord.sequence).padStart(2, "0")}
                    </span>
                    <span>{inspectedRecord.eventType}</span>
                    <span>{inspectedRecord.id}</span>
                  </div>
                  <h3 className="mt-1.5 break-words text-sm font-semibold text-[#FAFAFA]">
                    {inspectedRecord.assetName}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setInspectedRecord(null)}
                  className="rounded-lg border border-white/10 bg-[#050505] p-1.5 text-[#A1A1AA] transition hover:text-[#FAFAFA]"
                  aria-label="Close block inspector"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-4 space-y-3 text-xs">
                <div className="obsidian-subcard space-y-2 rounded-lg p-3 font-mono text-[10px] tabular-nums">
                  <HashRow
                    label="PREV_HASH"
                    value={inspectedRecord.previousHash}
                    valueClassName="text-[#A1A1AA]"
                    fullBreak
                    onCopied={handleHashCopied}
                  />
                  <HashRow
                    label="PAYLOAD_HASH"
                    value={inspectedRecord.payloadHash}
                    valueClassName="text-[#FAFAFA]"
                    fullBreak
                    onCopied={handleHashCopied}
                  />
                  <HashRow
                    label="RECORD_HASH"
                    value={inspectedRecord.recordHash}
                    valueClassName="text-emerald-400"
                    fullBreak
                    onCopied={handleHashCopied}
                  />
                </div>

                {inspectedRecord.humanDecision && (
                  <div className="obsidian-subcard rounded-lg p-3">
                    <div className="font-mono text-[10px] uppercase tracking-wider text-[#A1A1AA]">
                      Human Decision ({inspectedRecord.humanDecision.action})
                    </div>
                    <p className="mt-1 break-words text-[#FAFAFA]">
                      {inspectedRecord.humanDecision.rationale}
                    </p>
                    <p className="mt-1 font-mono text-[10px] tabular-nums text-[#A1A1AA]">
                      {inspectedRecord.humanDecision.operatorName} ·{" "}
                      {inspectedRecord.humanDecision.decidedAt}
                    </p>
                  </div>
                )}

                <div className="obsidian-subcard rounded-lg p-3">
                  <div className="font-mono text-[10px] uppercase tracking-wider text-[#A1A1AA]">
                    Evaluated Payload Snapshot
                  </div>
                  <pre className="mt-1.5 max-h-48 overflow-auto whitespace-pre-wrap break-words font-mono text-[11px] leading-relaxed text-[#FAFAFA]">
                    {inspectedRecord.input.payloadText}
                  </pre>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
