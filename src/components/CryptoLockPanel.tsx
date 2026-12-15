"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  AlertOctagon,
  Check,
  Copy,
  Download,
  FileKey2,
  Lock,
  Printer,
  RotateCcw,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { compileLaunchReport } from "@/lib/agents/report-compiler";
import { createDecisionLock, verifyDecisionLock } from "@/lib/crypto-lock";
import type {
  AuditResponse,
  DecisionLockPayload,
  DecisionLockReceipt,
  FindingDecision,
  GatePolicyEvaluation,
  LaunchClearanceReport,
  TamperVerificationResult,
} from "@/types/launchgate";

interface CryptoLockPanelProps {
  auditResult: AuditResponse | null;
  decisions: Record<string, FindingDecision>;
  policy: GatePolicyEvaluation;
  extraAdjudicationTokens: number;
  onReAuditCopy: (editedCopy: string) => void;
}

export function CryptoLockPanel({
  auditResult,
  decisions,
  policy,
  extraAdjudicationTokens,
  onReAuditCopy,
}: CryptoLockPanelProps) {
  const [receipt, setReceipt] = useState<DecisionLockReceipt | null>(null);
  const [report, setReport] = useState<LaunchClearanceReport | null>(null);
  const [tamperCopy, setTamperCopy] = useState("");
  const [verification, setVerification] =
    useState<TamperVerificationResult | null>(null);
  const [copiedHash, setCopiedHash] = useState(false);
  const [isLocking, setIsLocking] = useState(false);

  const handleSignAndLock = async () => {
    if (!auditResult || !policy.canLock) return;
    setIsLocking(true);

    try {
      const lockedAt = new Date().toISOString();
      const preliminary = compileLaunchReport({
        auditId: auditResult.auditId,
        originalCopy: auditResult.auditedCopy,
        targetMarkets: auditResult.targetMarkets,
        findings: auditResult.findings,
        decisions,
        policy,
        telemetry: auditResult.telemetry,
        lockedAt,
      });

      const payload: DecisionLockPayload = {
        auditId: auditResult.auditId,
        approvedCopy: preliminary.approvedCopy,
        targetMarkets: auditResult.targetMarkets,
        adjudicatedFindings: auditResult.findings.map((f) => {
          const d = decisions[f.id];
          return {
            findingId: f.id,
            title: f.title,
            severity: f.severity,
            primaryArticleId: f.primaryArticleId,
            verbatimQuote: f.verbatimQuote,
            status: d?.status ?? "PENDING",
            revisedText: d?.revisedText,
          };
        }),
        founderRationales: auditResult.findings.map((f) => {
          const d = decisions[f.id];
          return {
            findingId: f.id,
            rationale: d?.founderRationale ?? "",
            counselQuestions: d?.counselQuestions ?? [],
          };
        }),
        modelDisclosure: {
          mode: auditResult.telemetry.mode,
          activeModelLabel: auditResult.telemetry.activeModelLabel,
          totalTokens:
            auditResult.telemetry.totalTokens + extraAdjudicationTokens,
          costUsd: 0,
        },
        lockedAt,
      };

      const lockReceipt = await createDecisionLock(payload);
      const finalReport = compileLaunchReport({
        auditId: auditResult.auditId,
        originalCopy: auditResult.auditedCopy,
        targetMarkets: auditResult.targetMarkets,
        findings: auditResult.findings,
        decisions,
        policy,
        telemetry: auditResult.telemetry,
        sha256: lockReceipt.sha256,
        lockedAt,
      });

      setReceipt(lockReceipt);
      setReport(finalReport);
      setTamperCopy(preliminary.approvedCopy);
      setVerification({
        isValid: true,
        computedHash: lockReceipt.sha256,
        expectedHash: lockReceipt.sha256,
        checkedAt: lockedAt,
      });
    } finally {
      setIsLocking(false);
    }
  };

  const handleTamperEdit = async (nextText: string) => {
    setTamperCopy(nextText);
    if (!receipt) return;

    const result = await verifyDecisionLock(
      {
        ...receipt.payload,
        approvedCopy: nextText,
      },
      receipt.sha256,
    );
    setVerification(result);
  };

  const handleRestoreApprovedCopy = () => {
    if (!receipt) return;
    void handleTamperEdit(receipt.payload.approvedCopy);
  };

  const handleCopySha = async () => {
    if (!receipt) return;
    await navigator.clipboard.writeText(receipt.sha256);
    setCopiedHash(true);
    setTimeout(() => setCopiedHash(false), 1800);
  };

  const handleDownloadMarkdown = () => {
    if (!report || !receipt || verification?.isValid === false) return;
    const blob = new Blob([report.markdownReport], {
      type: "text/markdown;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `launchgate-clearance-${receipt.payload.auditId}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handlePrintPdf = () => {
    if (!receipt || verification?.isValid === false) return;
    window.print();
  };

  const isTampered = Boolean(receipt && verification && !verification.isValid);

  return (
    <div className="space-y-4">
      {/* Sign & Lock Gate CTA */}
      <div className="no-print studio-panel rounded-xl p-4">
        <button
          type="button"
          disabled={!policy.canLock || !auditResult || isLocking}
          onClick={() => void handleSignAndLock()}
          className={`flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-xs font-semibold transition ${
            policy.canLock && auditResult
              ? "bg-[#10B981] text-[#09090B] hover:bg-[#34D399]"
              : "cursor-not-allowed border border-[#27272A] bg-[#09090B] text-[#A1A1AA] opacity-60"
          }`}
        >
          {policy.canLock ? (
            <FileKey2 className="h-4 w-4" />
          ) : (
            <Lock className="h-3.5 w-3.5" />
          )}
          <span>
            {isLocking
              ? "Computing SHA-256 Digest..."
              : policy.canLock
                ? "Sign & Lock Launch Decision"
                : `Sign & Export Locked (${policy.adjudicatedCount} / ${policy.totalFindings} Adjudicated)`}
          </span>
        </button>

        {!policy.canLock && policy.totalFindings > 0 && (
          <p className="mt-2 text-center text-[11px] text-[#A1A1AA]">
            Adjudicate every flagged risk above before signing your clearance
            certificate.
          </p>
        )}
      </div>

      {/* Cryptographic Receipt & Live Tamper Detection */}
      {receipt && report && (
        <motion.div
          key={isTampered ? "tampered" : "verified"}
          initial={{ opacity: 0, y: 6 }}
          animate={
            isTampered
              ? { opacity: 1, y: 0, x: [0, -5, 5, -4, 4, 0] }
              : { opacity: 1, y: 0 }
          }
          transition={{ duration: 0.28 }}
          className={`no-print rounded-xl border p-4 ${
            isTampered
              ? "border-[#F43F5E]/70 bg-[#F43F5E]/10"
              : "border-[#10B981]/50 bg-[#10B981]/5"
          }`}
        >
          {/* Status Banner */}
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2">
              {isTampered ? (
                <AlertOctagon className="h-5 w-5 shrink-0 text-[#F43F5E]" />
              ) : (
                <ShieldCheck className="h-5 w-5 shrink-0 text-[#10B981]" />
              )}
              <div>
                <h3
                  className={`text-xs font-bold uppercase tracking-wider ${
                    isTampered ? "text-[#FDA4AF]" : "text-[#6EE7B7]"
                  }`}
                >
                  {isTampered
                    ? "APPROVAL INVALIDATED — COPY MODIFIED AFTER SIGN-OFF"
                    : "VERIFIED · SHA-256 CRYPTOGRAPHIC RECEIPT"}
                </h3>
                <p className="text-[11px] text-[#D4D4D8]">
                  {isTampered
                    ? "Live SHA-256 mismatch detected. Export is locked until restored or re-audited."
                    : `Clearance: ${report.clearanceLevel} · Saved ${report.timeSaved.manualHours} hrs → ${report.timeSaved.launchGateMinutes} min`}
                </p>
              </div>
            </div>
          </div>

          {/* SHA-256 Hash Box */}
          <div className="mt-3 space-y-1.5 rounded-lg border border-[#27272A] bg-[#09090B] p-2.5 font-mono text-[10px]">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[#A1A1AA]">SIGNED SHA-256 DIGEST</span>
              <button
                type="button"
                onClick={() => void handleCopySha()}
                className="flex items-center gap-1 text-[#38BDF8] hover:underline"
              >
                {copiedHash ? (
                  <>
                    <Check className="h-3 w-3" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" />
                    <span>Copy Full Hash</span>
                  </>
                )}
              </button>
            </div>
            <div className="break-all text-[#10B981]">{receipt.sha256}</div>

            {isTampered && verification && (
              <div className="border-t border-[#27272A] pt-1.5">
                <span className="text-[#FDA4AF]">
                  LIVE COMPUTED HASH (MISMATCH):
                </span>
                <div className="break-all text-[#F43F5E]">
                  {verification.computedHash}
                </div>
              </div>
            )}
          </div>

          {/* Export Buttons */}
          <div className="mt-3 grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled={isTampered}
              onClick={handleDownloadMarkdown}
              className="flex items-center justify-center gap-1.5 rounded-lg border border-[#27272A] bg-[#111114] px-3 py-2 text-[11px] font-semibold text-[#FAFAFA] transition hover:border-[#10B981]/60 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Download className="h-3.5 w-3.5 text-[#10B981]" />
              <span>Export Markdown</span>
            </button>
            <button
              type="button"
              disabled={isTampered}
              onClick={handlePrintPdf}
              className="flex items-center justify-center gap-1.5 rounded-lg border border-[#27272A] bg-[#111114] px-3 py-2 text-[11px] font-semibold text-[#FAFAFA] transition hover:border-[#38BDF8]/60 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Printer className="h-3.5 w-3.5 text-[#38BDF8]" />
              <span>Print / PDF Cert</span>
            </button>
          </div>

          {/* Interactive Live Tamper Detection Test */}
          <div className="mt-4 space-y-2 border-t border-[#27272A] pt-3">
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-1.5 text-[11px] font-semibold text-[#FAFAFA]">
                <Sparkles className="h-3.5 w-3.5 text-[#F59E0B]" />
                Simulate Post-Approval Copy Edit (Tamper Test)
              </span>
              {isTampered && (
                <button
                  type="button"
                  onClick={handleRestoreApprovedCopy}
                  className="flex items-center gap-1 text-[10px] font-medium text-[#38BDF8] hover:underline"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>Restore Signed Copy</span>
                </button>
              )}
            </div>
            <p className="text-[10.5px] text-[#A1A1AA]">
              Change even 1 character below — Web Crypto re-hashes live and
              immediately invalidates the sign-off if copy drifts.
            </p>
            <textarea
              value={tamperCopy}
              onChange={(e) => void handleTamperEdit(e.target.value)}
              rows={5}
              className={`w-full rounded-lg border bg-[#09090B] p-2.5 font-mono text-[11px] leading-relaxed text-[#FAFAFA] focus:outline-none ${
                isTampered
                  ? "border-[#F43F5E] focus:border-[#F43F5E]"
                  : "border-[#27272A] focus:border-[#10B981]"
              }`}
            />
            {isTampered && (
              <button
                type="button"
                onClick={() => onReAuditCopy(tamperCopy)}
                className="w-full rounded-lg bg-[#F43F5E] px-3 py-2 text-xs font-semibold text-[#FAFAFA] transition hover:bg-[#E11D48]"
              >
                Re-Audit Modified Copy
              </button>
            )}
          </div>
        </motion.div>
      )}

      {/* Hidden Print-to-PDF Executive Certificate */}
      {receipt && report && !isTampered && (
        <div className="print-only hidden bg-white p-6 text-black">
          <h1 className="text-xl font-bold">
            LaunchGate — Pre-Launch Geo-Compliance Clearance Certificate
          </h1>
          <p className="mt-1 text-xs text-gray-600">
            Audit ID: {receipt.payload.auditId} | Locked:{" "}
            {receipt.payload.lockedAt}
          </p>
          <p className="mt-2 font-mono text-xs">
            SHA-256 Digest: {receipt.sha256}
          </p>
          <p className="mt-1 text-xs">
            Clearance: {report.clearanceLevel} | Model:{" "}
            {receipt.payload.modelDisclosure.activeModelLabel} (Cost: $0.00)
          </p>
          <hr className="my-4" />
          <pre className="whitespace-pre-wrap font-sans text-xs leading-relaxed">
            {report.markdownReport}
          </pre>
        </div>
      )}
    </div>
  );
}
