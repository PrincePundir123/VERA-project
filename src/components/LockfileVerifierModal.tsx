"use client";

import { useEffect, useRef, useState } from "react";
import {
  AlertOctagon,
  AlertTriangle,
  FileCheck2,
  FlaskConical,
  Loader2,
  RotateCcw,
  ShieldCheck,
  Upload,
  X,
} from "lucide-react";
import { createDecisionLock, sha256Hex } from "@/lib/crypto-lock";
import {
  verifyLaunchLockfile,
  type LockfileVerificationResult,
} from "@/lib/lockfile-verifier";

const SAMPLE_VERIFIED_COPY = `PulseAI — Autonomous Revenue Copilot for Modern GTM Teams

Headline:
Cut outbound research time by up to 60% in 14 days — human-in-the-loop AI workflows built for GTM teams (results vary by pipeline volume).

Start Free Workspace:
Work Email: [ founder@acme.io ]
[ ] Optional: Email me PulseAI product updates and playbooks (you can unsubscribe with 1 click anytime).

Data Handling:
Your workspace data is never used to train foundation models by default.`;

interface LockfileVerifierModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function LockfileVerifierModal({
  isOpen,
  onClose,
}: LockfileVerifierModalProps) {
  const [lockfileText, setLockfileText] = useState("");
  const [launchCopy, setLaunchCopy] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);
  const [result, setResult] = useState<LockfileVerificationResult | null>(null);

  const jsonInputRef = useRef<HTMLInputElement | null>(null);
  const copyInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleUploadFile = async (
    file: File | undefined,
    setter: (value: string) => void,
  ) => {
    if (!file) return;
    try {
      const content = await file.text();
      setter(content);
      setResult(null);
    } catch {
      setResult({
        status: "INVALID_LOCKFILE",
        message: "Unable to read the selected file in this browser context.",
        checkedAt: new Date().toISOString(),
      });
    }
  };

  const handleVerify = async () => {
    if (!lockfileText.trim() || !launchCopy.trim()) return;
    setIsVerifying(true);
    try {
      const verification = await verifyLaunchLockfile(lockfileText, launchCopy);
      setResult(verification);
    } catch (err) {
      setResult({
        status: "INVALID_LOCKFILE",
        message:
          err instanceof Error
            ? err.message
            : "Verification failed unexpectedly.",
        checkedAt: new Date().toISOString(),
      });
    } finally {
      setIsVerifying(false);
    }
  };

  const handleReset = () => {
    setLockfileText("");
    setLaunchCopy("");
    setResult(null);
  };

  const handleLoadSampleProof = async () => {
    setIsVerifying(true);
    try {
      const lockedAt = new Date().toISOString();
      const normalizedCopy = SAMPLE_VERIFIED_COPY.replace(/\r\n/g, "\n");
      const receipt = await createDecisionLock({
        auditId: "lg-sample-proof",
        approvedCopy: normalizedCopy,
        targetMarkets: ["EU", "US", "IN"],
        adjudicatedFindings: [],
        founderRationales: [],
        modelDisclosure: {
          mode: "GROQ_FREE",
          activeModelLabel: "Groq Free · openai/gpt-oss-120b",
          totalTokens: 4820,
          costUsd: 0,
        },
        lockedAt,
      });
      const approvedCopySha256 = await sha256Hex(normalizedCopy);
      const sampleJson = JSON.stringify(
        {
          schema: "launchgate.ci-lock.v1",
          auditId: receipt.payload.auditId,
          sha256: receipt.sha256,
          approvedCopySha256,
          clearanceLevel: "CLEARED",
          targetMarkets: receipt.payload.targetMarkets,
          lockedAt,
        },
        null,
        2,
      );
      setLockfileText(sampleJson);
      setLaunchCopy(normalizedCopy);
      const verification = await verifyLaunchLockfile(sampleJson, normalizedCopy);
      setResult(verification);
    } catch (err) {
      setResult({
        status: "INVALID_LOCKFILE",
        message:
          err instanceof Error
            ? err.message
            : "Failed to build sample signed proof.",
        checkedAt: new Date().toISOString(),
      });
    } finally {
      setIsVerifying(false);
    }
  };

  const handleTamperOneChar = async () => {
    if (!lockfileText.trim() || !launchCopy.trim()) return;
    const mutated = launchCopy.includes("60%")
      ? launchCopy.replace("60%", "61%")
      : `${launchCopy}!`;
    setLaunchCopy(mutated);
    setIsVerifying(true);
    try {
      const verification = await verifyLaunchLockfile(lockfileText, mutated);
      setResult(verification);
    } finally {
      setIsVerifying(false);
    }
  };

  const canVerify =
    Boolean(lockfileText.trim()) && Boolean(launchCopy.trim()) && !isVerifying;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[86vh] w-full max-w-3xl flex-col overflow-hidden rounded-lg border border-white/[0.16] bg-[#111114] shadow-2xl"
      >
        <div className="flex items-start justify-between gap-3 border-b border-white/[0.08] px-5 py-3.5">
          <div className="flex items-start gap-2.5">
            <FileCheck2
              className="mt-0.5 h-4 w-4 shrink-0 text-[#10B981]"
              strokeWidth={1.75}
            />
            <div>
              <h3 className="text-sm font-semibold text-[#F4F4F5]">
                Verify .launchgate.json Seal
              </h3>
              <p className="text-[11px] text-[#A1A1AA]">
                Runs entirely in your browser via Web Crypto SHA-256 — nothing
                is uploaded.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded border border-white/[0.08] bg-[#18181B] p-1 text-[#A1A1AA] hover:text-[#F4F4F5]"
            aria-label="Close lockfile verifier"
          >
            <X className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div className="flex min-w-0 flex-col space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="font-mono text-[10px] uppercase tracking-wider text-[#A1A1AA]">
                  .launchgate.json Lockfile
                </label>
                <input
                  ref={jsonInputRef}
                  type="file"
                  accept=".json,application/json"
                  className="hidden"
                  onChange={(e) => {
                    void handleUploadFile(e.target.files?.[0], setLockfileText);
                    e.target.value = "";
                  }}
                />
                <button
                  type="button"
                  onClick={() => jsonInputRef.current?.click()}
                  className="flex items-center gap-1 rounded border border-white/[0.08] bg-[#18181B] px-2 py-0.5 text-[10px] font-medium text-[#F4F4F5] hover:bg-[#1E1E22]"
                >
                  <Upload className="h-3 w-3 text-[#38BDF8]" strokeWidth={1.75} />
                  <span>Upload .json</span>
                </button>
              </div>
              <textarea
                value={lockfileText}
                onChange={(e) => {
                  setLockfileText(e.target.value);
                  setResult(null);
                }}
                rows={8}
                placeholder='Paste contents of .launchgate.json (with "schema": "launchgate.ci-lock.v1" and "approvedCopySha256")...'
                className="w-full resize-y rounded-md border border-white/[0.08] bg-[#09090B] p-2.5 font-mono text-[11px] leading-relaxed text-[#F4F4F5] placeholder:text-[#71717A] focus:border-white/[0.16] focus:outline-none"
              />
            </div>

            <div className="flex min-w-0 flex-col space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="font-mono text-[10px] uppercase tracking-wider text-[#A1A1AA]">
                  Launch Copy (launch-copy.txt)
                </label>
                <input
                  ref={copyInputRef}
                  type="file"
                  accept=".txt,text/plain"
                  className="hidden"
                  onChange={(e) => {
                    void handleUploadFile(e.target.files?.[0], setLaunchCopy);
                    e.target.value = "";
                  }}
                />
                <button
                  type="button"
                  onClick={() => copyInputRef.current?.click()}
                  className="flex items-center gap-1 rounded border border-white/[0.08] bg-[#18181B] px-2 py-0.5 text-[10px] font-medium text-[#F4F4F5] hover:bg-[#1E1E22]"
                >
                  <Upload className="h-3 w-3 text-[#10B981]" strokeWidth={1.75} />
                  <span>Upload .txt</span>
                </button>
              </div>
              <textarea
                value={launchCopy}
                onChange={(e) => {
                  setLaunchCopy(e.target.value);
                  setResult(null);
                }}
                rows={8}
                placeholder="Paste approved launch copy or upload launch-copy.txt to check for post-approval edits..."
                className="w-full resize-y rounded-md border border-white/[0.08] bg-[#09090B] p-2.5 font-mono text-[11px] leading-relaxed text-[#F4F4F5] placeholder:text-[#71717A] focus:border-white/[0.16] focus:outline-none"
              />
            </div>
          </div>

          {result ? (
            <div
              className={`rounded-md border p-3.5 text-xs ${
                result.status === "VALID"
                  ? "border-[#10B981]/45 bg-[#10B981]/[0.08]"
                  : result.status === "NO_COPY_SEAL"
                    ? "border-[#F59E0B]/45 bg-[#F59E0B]/[0.08]"
                    : "border-[#F43F5E]/50 bg-[#F43F5E]/[0.08]"
              }`}
            >
              <div className="flex items-start gap-2.5">
                {result.status === "VALID" ? (
                  <ShieldCheck
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#10B981]"
                    strokeWidth={1.75}
                  />
                ) : result.status === "NO_COPY_SEAL" ? (
                  <AlertTriangle
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#F59E0B]"
                    strokeWidth={1.75}
                  />
                ) : (
                  <AlertOctagon
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#F43F5E]"
                    strokeWidth={1.75}
                  />
                )}
                <div className="min-w-0 flex-1 space-y-1.5">
                  <div
                    className={`font-semibold ${
                      result.status === "VALID"
                        ? "text-[#10B981]"
                        : result.status === "NO_COPY_SEAL"
                          ? "text-[#F59E0B]"
                          : "text-[#F43F5E]"
                    }`}
                  >
                    {result.status === "VALID"
                      ? "Seal Verified — copy matches signed approval"
                      : result.status === "COPY_MISMATCH"
                        ? "Seal Broken — copy modified after sign-off"
                        : result.status === "NO_COPY_SEAL"
                          ? "Missing Copy Seal in Lockfile"
                          : "Invalid Lockfile"}
                  </div>
                  <p className="text-[11px] leading-relaxed text-[#F4F4F5]">
                    {result.message}
                  </p>

                  {result.auditId && (
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-white/[0.08] pt-2 font-mono text-[10px] tabular-nums text-[#A1A1AA]">
                      <span>auditId: {result.auditId}</span>
                      <span>clearance: {result.clearanceLevel}</span>
                      <span>
                        markets: {result.targetMarkets?.join(", ") || "—"}
                      </span>
                      <span>locked: {result.lockedAt}</span>
                    </div>
                  )}

                  {result.status === "COPY_MISMATCH" &&
                    result.expectedCopyHash &&
                    result.computedCopyHash && (
                      <div className="space-y-1 rounded border border-[#F43F5E]/30 bg-[#09090B] p-2 font-mono text-[10px] tabular-nums">
                        <div className="flex items-center justify-between gap-2">
                          <span className="shrink-0 text-[#71717A]">
                            EXPECTED
                          </span>
                          <span
                            className="min-w-0 truncate text-[#10B981]"
                            title={result.expectedCopyHash}
                          >
                            {result.expectedCopyHash}
                          </span>
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="shrink-0 text-[#71717A]">
                            COMPUTED
                          </span>
                          <span
                            className="min-w-0 truncate text-[#F43F5E]"
                            title={result.computedCopyHash}
                          >
                            {result.computedCopyHash}
                          </span>
                        </div>
                      </div>
                    )}
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-md border border-white/[0.08] bg-[#09090B] px-3.5 py-2.5 text-[11px] text-[#71717A]">
              Paste or upload both <span className="font-mono text-[#A1A1AA]">.launchgate.json</span> and{" "}
              <span className="font-mono text-[#A1A1AA]">launch-copy.txt</span>, then click Verify Seal to verify integrity offline in your browser.
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.08] bg-[#09090B] px-5 py-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleReset}
              className="flex h-8 items-center gap-1.5 rounded-md border border-white/[0.08] bg-[#18181B] px-3 text-xs font-medium text-[#A1A1AA] transition-colors hover:text-[#F4F4F5]"
            >
              <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span>Reset</span>
            </button>

            <button
              type="button"
              disabled={isVerifying}
              onClick={() => void handleLoadSampleProof()}
              className="flex h-8 items-center gap-1.5 rounded-md border border-white/[0.08] bg-[#18181B] px-3 text-xs font-medium text-[#38BDF8] transition-colors hover:bg-[#1E1E22] disabled:opacity-45"
            >
              <FlaskConical className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span>Load Sample Proof</span>
            </button>

            {result?.status === "VALID" && (
              <button
                type="button"
                disabled={isVerifying}
                onClick={() => void handleTamperOneChar()}
                className="flex h-8 items-center gap-1.5 rounded-md border border-[#F43F5E]/40 bg-[#F43F5E]/10 px-3 text-xs font-medium text-[#F43F5E] transition-colors hover:bg-[#F43F5E]/20 disabled:opacity-45"
              >
                <AlertOctagon className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span>Tamper 1 Char</span>
              </button>
            )}
          </div>

          <button
            type="button"
            disabled={!canVerify}
            onClick={() => void handleVerify()}
            className="flex h-8 items-center gap-1.5 rounded-md bg-[#FAFAFA] px-4 text-xs font-semibold text-[#09090B] transition-colors hover:bg-zinc-200 disabled:cursor-not-allowed disabled:opacity-45"
          >
            {isVerifying ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" strokeWidth={1.75} />
                <span>Verifying...</span>
              </>
            ) : (
              <>
                <FileCheck2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span>Verify Seal</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
