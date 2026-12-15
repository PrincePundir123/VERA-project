"use client";

import { useState } from "react";
import {
  AlertOctagon,
  Check,
  Code2,
  Copy,
  Download,
  FileKey2,
  Lock,
  Printer,
  RotateCcw,
  ShieldCheck,
} from "lucide-react";
import { compileLaunchReport } from "@/lib/agents/report-compiler";
import {
  createDecisionLock,
  sha256Hex,
  verifyDecisionLock,
} from "@/lib/crypto-lock";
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
  onReceiptSigned?: (
    receipt: DecisionLockReceipt,
    report: LaunchClearanceReport,
  ) => void;
  onNotify?: (toast: {
    tone: "verified" | "warning" | "error" | "info";
    title: string;
    description: string;
  }) => void;
}

export function CryptoLockPanel({
  auditResult,
  decisions,
  policy,
  extraAdjudicationTokens,
  onReAuditCopy,
  onReceiptSigned,
  onNotify,
}: CryptoLockPanelProps) {
  const [receipt, setReceipt] = useState<DecisionLockReceipt | null>(null);
  const [report, setReport] = useState<LaunchClearanceReport | null>(null);
  const [tamperCopy, setTamperCopy] = useState("");
  const [verification, setVerification] =
    useState<TamperVerificationResult | null>(null);
  const [copiedHash, setCopiedHash] = useState(false);
  const [copiedCiJson, setCopiedCiJson] = useState(false);
  const [copiedCi, setCopiedCi] = useState(false);
  const [showCiLockfile, setShowCiLockfile] = useState(false);
  const [ciTab, setCiTab] = useState<"json" | "yaml">("json");
  const [approvedCopySha256, setApprovedCopySha256] = useState("");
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
      const copyDigest = await sha256Hex(
        preliminary.approvedCopy.replace(/\r\n/g, "\n"),
      );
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
      setApprovedCopySha256(copyDigest);
      setReport(finalReport);
      setTamperCopy(preliminary.approvedCopy);
      setVerification({
        isValid: true,
        computedHash: lockReceipt.sha256,
        expectedHash: lockReceipt.sha256,
        checkedAt: lockedAt,
      });

      onReceiptSigned?.(lockReceipt, finalReport);

      onNotify?.({
        tone: "verified",
        title: "SHA-256 Decision Signed",
        description: `Signed digest ${lockReceipt.sha256.slice(0, 14)}...`,
      });
    } catch (err) {
      onNotify?.({
        tone: "error",
        title: "Signing Failed",
        description:
          err instanceof Error
            ? err.message
            : "Unable to generate Web Crypto SHA-256 signature.",
      });
    } finally {
      setIsLocking(false);
    }
  };

  const handleTamperEdit = async (nextText: string) => {
    setTamperCopy(nextText);
    if (!receipt) return;

    try {
      const result = await verifyDecisionLock(
        {
          ...receipt.payload,
          approvedCopy: nextText,
        },
        receipt.sha256,
      );
      setVerification(result);
    } catch (err) {
      onNotify?.({
        tone: "error",
        title: "Verification Error",
        description:
          err instanceof Error ? err.message : "SHA-256 verification failed.",
      });
    }
  };

  const handleRestoreApprovedCopy = () => {
    if (!receipt) return;
    void handleTamperEdit(receipt.payload.approvedCopy);
    onNotify?.({
      tone: "verified",
      title: "Signed Copy Restored",
      description: "Live SHA-256 digest matches signed approval.",
    });
  };

  const handleCopySha = async () => {
    if (!receipt) return;
    try {
      await navigator.clipboard.writeText(receipt.sha256);
      setCopiedHash(true);
      onNotify?.({
        tone: "info",
        title: "SHA-256 Copied",
        description: "64-character digest copied to clipboard.",
      });
      setTimeout(() => setCopiedHash(false), 1600);
    } catch {
      onNotify?.({
        tone: "warning",
        title: "Clipboard Unavailable",
        description: "Copy permission blocked by browser context.",
      });
    }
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
    onNotify?.({
      tone: "verified",
      title: "Certificate Exported",
      description: `Downloaded launchgate-clearance-${receipt.payload.auditId}.md.`,
    });
  };

  const handlePrintPdf = () => {
    if (!receipt || verification?.isValid === false) return;
    window.print();
  };

  const isTampered = Boolean(receipt && verification && !verification.isValid);

  const ciLockfileJson = receipt
    ? JSON.stringify(
        {
          schema: "launchgate.ci-lock.v1",
          auditId: receipt.payload.auditId,
          sha256: receipt.sha256,
          approvedCopySha256,
          clearanceLevel: report?.clearanceLevel ?? "CLEARED",
          targetMarkets: receipt.payload.targetMarkets,
          lockedAt: receipt.payload.lockedAt,
        },
        null,
        2,
      )
    : "";

  const ciWorkflowYaml = receipt
    ? `name: LaunchGate Compliance Lock
on: [pull_request]
jobs:
  verify-launch-lock:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Verify .launchgate.json & Approved Copy SHA-256
        run: |
          node -e "
            const fs = require('fs');
            const crypto = require('crypto');
            const lock = JSON.parse(fs.readFileSync('.launchgate.json', 'utf8'));
            const copy = fs.readFileSync('launch-copy.txt', 'utf8');
            const digest = crypto.createHash('sha256').update(copy).digest('hex');
            if (lock.sha256 !== '${receipt.sha256}' || digest !== lock.approvedCopySha256) {
              console.error('LaunchGate seal mismatch: copy edited after sign-off.');
              process.exit(1);
            }
          "`
    : "";

  const handleCopyCiJson = async () => {
    if (!receipt || isTampered) return;
    try {
      await navigator.clipboard.writeText(ciLockfileJson);
      setCopiedCiJson(true);
      onNotify?.({
        tone: "info",
        title: "Lockfile JSON Copied",
        description: "Save as .launchgate.json in your repository root.",
      });
      setTimeout(() => setCopiedCiJson(false), 1600);
    } catch {
      onNotify?.({
        tone: "warning",
        title: "Clipboard Unavailable",
        description: "Copy permission blocked by browser context.",
      });
    }
  };

  const handleDownloadCiLockfile = () => {
    if (!receipt || isTampered) return;
    const blob = new Blob([ciLockfileJson], {
      type: "application/json;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = ".launchgate.json";
    a.click();
    URL.revokeObjectURL(url);
    onNotify?.({
      tone: "verified",
      title: ".launchgate.json Exported",
      description: "Commit this lockfile to gate deploys in CI.",
    });
  };

  const handleDownloadLaunchCopy = () => {
    if (!receipt || isTampered) return;
    const blob = new Blob([receipt.payload.approvedCopy], {
      type: "text/plain;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "launch-copy.txt";
    a.click();
    URL.revokeObjectURL(url);
    onNotify?.({
      tone: "verified",
      title: "launch-copy.txt Exported",
      description: "Commit next to .launchgate.json; CI hashes this file.",
    });
  };

  const handleCopyCiYaml = async () => {
    if (!receipt || isTampered) return;
    try {
      await navigator.clipboard.writeText(ciWorkflowYaml);
      setCopiedCi(true);
      onNotify?.({
        tone: "info",
        title: "GitHub Action Copied",
        description: "Paste into .github/workflows/verify-launchgate.yml.",
      });
      setTimeout(() => setCopiedCi(false), 1600);
    } catch {
      onNotify?.({
        tone: "warning",
        title: "Clipboard Unavailable",
        description: "Copy permission blocked by browser context.",
      });
    }
  };

  const handleDownloadCiYaml = () => {
    if (!receipt || isTampered) return;
    const blob = new Blob([ciWorkflowYaml], {
      type: "text/yaml;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "verify-launchgate.yml";
    a.click();
    URL.revokeObjectURL(url);
    onNotify?.({
      tone: "verified",
      title: "Workflow YAML Exported",
      description: "Commit under .github/workflows/verify-launchgate.yml.",
    });
  };

  return (
    <div className="space-y-3">
      <div className="no-print lg-surface rounded-lg p-3.5">
        <div className="mb-2 flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-[#71717A]">
          <span>SHA-256 Lock</span>
          <span>Web Crypto</span>
        </div>

        <button
          type="button"
          disabled={!policy.canLock || !auditResult || isLocking}
          onClick={() => void handleSignAndLock()}
          className={`flex h-9 w-full items-center justify-center gap-2 rounded-md px-3 text-xs font-semibold transition-colors ${
            policy.canLock && auditResult
              ? "bg-[#10B981] text-[#09090B] hover:bg-[#34D399]"
              : "cursor-not-allowed border border-white/[0.08] bg-[#18181B] text-[#71717A]"
          }`}
        >
          {policy.canLock ? (
            <FileKey2 className="h-3.5 w-3.5" strokeWidth={1.75} />
          ) : (
            <Lock className="h-3.5 w-3.5" strokeWidth={1.75} />
          )}
          <span>
            {isLocking
              ? "Computing SHA-256..."
              : policy.canLock
                ? "Sign & Lock Launch Decision"
                : `Locked (${policy.adjudicatedCount}/${policy.totalFindings} Adjudicated)`}
          </span>
        </button>
      </div>

      {receipt && report && (
        <div
          className={`no-print rounded-lg border p-3.5 ${
            isTampered
              ? "border-[#F43F5E]/60 bg-[#F43F5E]/10"
              : "border-[#10B981]/40 bg-[#10B981]/[0.06]"
          }`}
        >
          <div className="flex items-start gap-2">
            {isTampered ? (
              <AlertOctagon
                className="mt-0.5 h-4 w-4 shrink-0 text-[#F43F5E]"
                strokeWidth={1.75}
              />
            ) : (
              <ShieldCheck
                className="mt-0.5 h-4 w-4 shrink-0 text-[#10B981]"
                strokeWidth={1.75}
              />
            )}
            <div className="min-w-0">
              <h3
                className={`text-xs font-semibold uppercase tracking-wide ${
                  isTampered ? "text-[#F43F5E]" : "text-[#10B981]"
                }`}
              >
                {isTampered
                  ? "Approval Invalidated — Modified"
                  : "Verified · SHA-256 Locked"}
              </h3>
              <p className="mt-0.5 font-mono text-[10.5px] tabular-nums text-[#A1A1AA]">
                {isTampered
                  ? "Live digest mismatch. Export disabled."
                  : `${report.clearanceLevel} · ${report.timeSaved.manualHours}h → ${report.timeSaved.launchGateMinutes}m`}
              </p>
            </div>
          </div>

          <div className="mt-2.5 space-y-1.5 rounded border border-white/[0.08] bg-[#09090B] p-2.5 font-mono text-[10px] tabular-nums">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[#71717A]">SIGNED DIGEST</span>
              <button
                type="button"
                onClick={() => void handleCopySha()}
                className="flex items-center gap-1 text-[#38BDF8] hover:underline"
              >
                {copiedHash ? (
                  <>
                    <Check className="h-3 w-3" strokeWidth={1.75} />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" strokeWidth={1.75} />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>
            <div className="truncate text-[#10B981]" title={receipt.sha256}>
              {receipt.sha256}
            </div>

            {isTampered && verification && (
              <div className="border-t border-white/[0.08] pt-1.5">
                <span className="text-[#F43F5E]">LIVE HASH (MISMATCH)</span>
                <div
                  className="truncate text-[#F43F5E]"
                  title={verification.computedHash}
                >
                  {verification.computedHash}
                </div>
              </div>
            )}
          </div>

          <div className="mt-2.5 grid grid-cols-3 gap-1.5">
            <button
              type="button"
              disabled={isTampered}
              onClick={handleDownloadMarkdown}
              className="flex h-8 items-center justify-center gap-1 rounded border border-white/[0.08] bg-[#18181B] px-2 text-[11px] font-medium text-[#F4F4F5] transition-colors hover:bg-[#1E1E22] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Download className="h-3.5 w-3.5 text-[#10B981]" strokeWidth={1.75} />
              <span>.md</span>
            </button>
            <button
              type="button"
              disabled={isTampered}
              onClick={handlePrintPdf}
              className="flex h-8 items-center justify-center gap-1 rounded border border-white/[0.08] bg-[#18181B] px-2 text-[11px] font-medium text-[#F4F4F5] transition-colors hover:bg-[#1E1E22] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Printer className="h-3.5 w-3.5 text-[#38BDF8]" strokeWidth={1.75} />
              <span>PDF</span>
            </button>
            <button
              type="button"
              disabled={isTampered}
              onClick={() => setShowCiLockfile((prev) => !prev)}
              className={`flex h-8 items-center justify-center gap-1 rounded border px-2 text-[11px] font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
                showCiLockfile
                  ? "border-white/[0.16] bg-[#1E1E22] text-[#F4F4F5]"
                  : "border-white/[0.08] bg-[#18181B] text-[#F4F4F5] hover:bg-[#1E1E22]"
              }`}
            >
              <Code2 className="h-3.5 w-3.5 text-[#F59E0B]" strokeWidth={1.75} />
              <span>CI Lock</span>
            </button>
          </div>

          {showCiLockfile && !isTampered && (
            <div className="mt-2.5 space-y-2 rounded border border-white/[0.08] bg-[#09090B] p-2.5 text-[10.5px]">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] pb-2">
                <div className="flex items-center gap-1 rounded border border-white/[0.08] bg-[#111114] p-0.5">
                  <button
                    type="button"
                    onClick={() => setCiTab("json")}
                    className={`rounded px-2 py-0.5 font-mono text-[10px] transition-colors ${
                      ciTab === "json"
                        ? "bg-[#18181B] text-[#F4F4F5]"
                        : "text-[#71717A] hover:text-[#A1A1AA]"
                    }`}
                  >
                    .launchgate.json
                  </button>
                  <button
                    type="button"
                    onClick={() => setCiTab("yaml")}
                    className={`rounded px-2 py-0.5 font-mono text-[10px] transition-colors ${
                      ciTab === "yaml"
                        ? "bg-[#18181B] text-[#F4F4F5]"
                        : "text-[#71717A] hover:text-[#A1A1AA]"
                    }`}
                  >
                    GitHub Action (.yml)
                  </button>
                </div>

                {ciTab === "json" ? (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => void handleCopyCiJson()}
                      className="flex items-center gap-1 font-mono text-[10px] text-[#38BDF8] hover:underline"
                    >
                      {copiedCiJson ? (
                        <Check className="h-3 w-3" strokeWidth={1.75} />
                      ) : (
                        <Copy className="h-3 w-3" strokeWidth={1.75} />
                      )}
                      <span>{copiedCiJson ? "Copied" : "Copy JSON"}</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleDownloadCiLockfile}
                      className="flex items-center gap-1 font-mono text-[10px] text-[#10B981] hover:underline"
                    >
                      <Download className="h-3 w-3" strokeWidth={1.75} />
                      <span>Download</span>
                    </button>
                    <button
                      type="button"
                      disabled={isTampered}
                      onClick={handleDownloadLaunchCopy}
                      className="flex items-center gap-1 font-mono text-[10px] text-[#A1A1AA] hover:text-[#F4F4F5] hover:underline disabled:opacity-45"
                    >
                      <Download className="h-3 w-3" strokeWidth={1.75} />
                      <span>launch-copy.txt</span>
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => void handleCopyCiYaml()}
                      className="flex items-center gap-1 font-mono text-[10px] text-[#38BDF8] hover:underline"
                    >
                      {copiedCi ? (
                        <Check className="h-3 w-3" strokeWidth={1.75} />
                      ) : (
                        <Copy className="h-3 w-3" strokeWidth={1.75} />
                      )}
                      <span>{copiedCi ? "Copied" : "Copy YAML"}</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleDownloadCiYaml}
                      className="flex items-center gap-1 font-mono text-[10px] text-[#10B981] hover:underline"
                    >
                      <Download className="h-3 w-3" strokeWidth={1.75} />
                      <span>Download .yml</span>
                    </button>
                  </div>
                )}
              </div>
              <pre className="max-h-36 overflow-auto font-mono text-[10px] leading-relaxed text-[#A1A1AA]">
                {ciTab === "json" ? ciLockfileJson : ciWorkflowYaml}
              </pre>
            </div>
          )}

          <div className="mt-3 space-y-1.5 border-t border-white/[0.08] pt-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-medium text-[#F4F4F5]">
                Post-Approval Tamper Test
              </span>
              {isTampered && (
                <button
                  type="button"
                  onClick={handleRestoreApprovedCopy}
                  className="flex items-center gap-1 text-[10px] font-medium text-[#38BDF8] hover:underline"
                >
                  <RotateCcw className="h-3 w-3" strokeWidth={1.75} />
                  <span>Restore</span>
                </button>
              )}
            </div>
            <textarea
              value={tamperCopy}
              onChange={(e) => void handleTamperEdit(e.target.value)}
              rows={3}
              className={`w-full rounded border bg-[#09090B] p-2 font-mono text-[11px] leading-relaxed text-[#F4F4F5] focus:outline-none ${
                isTampered
                  ? "border-[#F43F5E]"
                  : "border-white/[0.08] focus:border-[#10B981]"
              }`}
            />
            {isTampered && (
              <button
                type="button"
                onClick={() => onReAuditCopy(tamperCopy)}
                className="h-8 w-full rounded bg-[#F43F5E] px-3 text-xs font-semibold text-white transition-colors hover:bg-[#E11D48]"
              >
                Re-Audit Modified Copy
              </button>
            )}
          </div>
        </div>
      )}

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
