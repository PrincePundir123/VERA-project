"use client";

import { useState } from "react";
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  Link2,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import { COMPLIANCE_PRESETS } from "@/data/compliance-presets";
import type {
  ChainVerificationReport,
  GateStatus,
  Jurisdiction,
  LaunchPreset,
} from "@/types/compliance";

interface ComplianceTopBarProps {
  activeJurisdictions: Jurisdiction[];
  activePresetId: string | null;
  gateStatus: GateStatus | null;
  chainReport: ChainVerificationReport;
  onSelectPreset: (preset: LaunchPreset) => void;
  onCopyHeadHash?: (hash: string) => void;
  isBusy: boolean;
}

const JURISDICTION_LABELS: Record<Jurisdiction, string> = {
  EU: "EU · GDPR",
  UK: "UK · GDPR/DPA",
  US: "US · FTC/HIPAA/SEC",
};

export function ComplianceTopBar({
  activeJurisdictions,
  activePresetId,
  gateStatus,
  chainReport,
  onSelectPreset,
  onCopyHeadHash,
  isBusy,
}: ComplianceTopBarProps) {
  const [copiedHead, setCopiedHead] = useState(false);
  const isTampered = chainReport.recordCount > 0 && !chainReport.isValid;
  const isPendingHuman = !isTampered && gateStatus === "PENDING_HUMAN_REVIEW";
  const isVerified =
    !isTampered && !isPendingHuman && chainReport.recordCount > 0;

  const handleCopyHead = async () => {
    try {
      await navigator.clipboard.writeText(chainReport.headHash);
      setCopiedHead(true);
      onCopyHeadHash?.(chainReport.headHash);
      setTimeout(() => setCopiedHead(false), 1600);
    } catch {
      onCopyHeadHash?.("");
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#050505]/90 backdrop-blur-xl">
      <div className="mx-auto flex max-w-[1600px] flex-col gap-2.5 px-4 py-3 sm:px-6 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex flex-wrap items-center justify-between gap-3 xl:justify-start">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-[#0C0C0E] text-[#FAFAFA]">
              <ShieldCheck className="h-4 w-4 text-emerald-400" />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold tracking-tight text-[#FAFAFA]">
                  LaunchGate
                </span>
                <span className="rounded border border-white/10 bg-[#0C0C0E] px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-[#A1A1AA]">
                  DETERMINISTIC ENGINE
                </span>
              </div>
              <p className="text-[11px] text-[#A1A1AA]">
                EU / UK / US Compliance Gate & SHA-256 Ledger
              </p>
            </div>
          </div>

          <div className="hidden h-5 w-px bg-white/10 xl:block" />

          <div className="flex flex-wrap items-center gap-1.5">
            {(["EU", "UK", "US"] as const).map((jur) => {
              const active = activeJurisdictions.includes(jur);
              return (
                <span
                  key={jur}
                  className={`rounded-md border px-2 py-0.5 font-mono text-[10px] tabular-nums transition ${
                    active
                      ? "border-white/25 bg-white/[0.07] text-[#FAFAFA]"
                      : "border-white/10 bg-[#0C0C0E] text-[#A1A1AA]/55"
                  }`}
                >
                  {JURISDICTION_LABELS[jur]}
                </span>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 xl:justify-end">
          <div className="flex flex-wrap items-center gap-1.5">
            {COMPLIANCE_PRESETS.map((preset) => {
              const selected = activePresetId === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  disabled={isBusy}
                  onClick={() => onSelectPreset(preset)}
                  className={`rounded-lg border px-2.5 py-1.5 text-[11px] font-medium transition disabled:cursor-not-allowed disabled:opacity-50 ${
                    selected
                      ? "border-white/30 bg-white/10 text-[#FAFAFA]"
                      : "border-white/10 bg-[#0C0C0E] text-[#A1A1AA] hover:border-white/20 hover:text-[#FAFAFA]"
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {chainReport.recordCount > 0 && (
              <button
                type="button"
                onClick={() => void handleCopyHead()}
                className="hidden items-center gap-1.5 rounded-lg border border-white/10 bg-[#0C0C0E] px-2.5 py-1.5 font-mono text-[10px] tabular-nums text-[#A1A1AA] transition hover:border-white/20 hover:text-[#FAFAFA] sm:flex"
                title={chainReport.headHash}
              >
                <span>HEAD {chainReport.headHash.slice(0, 10)}...</span>
                {copiedHead ? (
                  <Check className="h-3 w-3 text-emerald-400" />
                ) : (
                  <Copy className="h-3 w-3" />
                )}
              </button>
            )}

            <div
              className={`flex items-center gap-2 rounded-lg border px-2.5 py-1.5 font-mono text-[11px] tabular-nums ${
                isTampered
                  ? "border-rose-400/40 bg-rose-400/10 text-rose-400"
                  : isPendingHuman
                    ? "border-amber-400/40 bg-amber-400/10 text-amber-400"
                    : isVerified
                      ? "border-emerald-400/40 bg-emerald-400/10 text-emerald-400"
                      : "border-white/10 bg-[#0C0C0E] text-[#A1A1AA]"
              }`}
            >
              {isTampered ? (
                <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
              ) : isPendingHuman ? (
                <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
              ) : isVerified ? (
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
              ) : (
                <Link2 className="h-3.5 w-3.5 shrink-0" />
              )}
              <span>
                {isTampered
                  ? "TAMPER DETECTED"
                  : isPendingHuman
                    ? "HUMAN GATE REQUIRED"
                    : isVerified
                      ? "CHAIN VERIFIED"
                      : "GENESIS READY"}
              </span>
              <span className="text-white/20">|</span>
              <span>{chainReport.recordCount} BLK</span>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
