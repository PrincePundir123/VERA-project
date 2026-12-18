"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  Clock,
  FileCheck2,
  Github,
  History,
  Shield,
} from "lucide-react";
import { LockfileVerifierModal } from "@/components/LockfileVerifierModal";
import type { RuntimeTelemetry } from "@/types/launchgate";

const GITHUB_REPO_URL = "https://github.com/PrincePundir123/VERA-project";

interface TopTelemetryBarProps {
  telemetry: RuntimeTelemetry | null;
  extraAdjudicationTokens: number;
  activeNav?: "workspace" | "submission";
  historyCount?: number;
  historyTampered?: boolean;
  onOpenHistory?: () => void;
}

export function TopTelemetryBar({
  telemetry,
  extraAdjudicationTokens,
  activeNav = "workspace",
  historyCount = 0,
  historyTampered = false,
  onOpenHistory,
}: TopTelemetryBarProps) {
  const [showVerifier, setShowVerifier] = useState(false);
  const totalTokens = (telemetry?.totalTokens ?? 0) + extraAdjudicationTokens;
  const isOffline = telemetry?.mode === "OFFLINE_GROUNDED";
  const modelLabel =
    telemetry?.activeModelLabel ?? "Groq Free · Open-Weight Ready";
  const timeSavedText = telemetry
    ? `${telemetry.estimatedManualHours}h → ${telemetry.launchGateMinutes}m`
    : "4.5h → 1.6m";

  return (
    <>
      <header className="no-print sticky top-0 z-40 h-12 border-b border-white/[0.08] bg-[#09090B]">
      <div className="mx-auto flex h-full max-w-[1440px] items-center justify-between gap-3 px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-2.5">
          <Link
            href="/"
            className="flex items-center gap-2 text-[#F4F4F5] transition-colors hover:text-white"
          >
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-white/[0.08] bg-[#111114]">
              <Shield className="h-3.5 w-3.5 text-[#F4F4F5]" strokeWidth={1.75} />
            </span>
            <span className="text-[13px] font-semibold tracking-tight">
              LaunchGate
            </span>
          </Link>
          <span className="text-xs text-[#71717A]">/</span>
          <span className="truncate font-mono text-[11px] text-[#A1A1AA]">
            {activeNav === "workspace" ? "Workbench" : "Judge Pack"}
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <div className="hidden items-center gap-2.5 rounded-md border border-white/[0.08] bg-[#111114] px-2.5 py-1 font-mono text-[11px] tabular-nums md:flex">
            <span className="flex items-center gap-1.5">
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  isOffline ? "bg-[#F59E0B]" : "bg-[#10B981]"
                }`}
              />
              <span className="max-w-[220px] truncate text-[#F4F4F5]">
                {modelLabel}
              </span>
            </span>
            <span className="h-3 w-px bg-white/[0.08]" />
            <span className="text-[#A1A1AA]">
              <span className="text-[#F4F4F5]">
                {totalTokens.toLocaleString()}
              </span>{" "}
              tok
            </span>
            <span className="h-3 w-px bg-white/[0.08]" />
            <span className="text-[#10B981]">$0.00</span>
            <span className="hidden h-3 w-px bg-white/[0.08] lg:inline-block" />
            <span className="hidden items-center gap-1 text-[#A1A1AA] lg:flex">
              <Clock className="h-3.5 w-3.5 text-[#71717A]" strokeWidth={1.75} />
              <span>{timeSavedText}</span>
            </span>
          </div>

          <button
            type="button"
            onClick={() => setShowVerifier(true)}
            className="flex h-7 items-center gap-1.5 rounded-md border border-white/[0.08] bg-[#111114] px-2.5 text-xs font-medium text-[#F4F4F5] transition-colors hover:border-white/[0.16] hover:bg-[#18181B]"
          >
            <FileCheck2 className="h-3.5 w-3.5 text-[#10B981]" strokeWidth={1.75} />
            <span className="hidden sm:inline">Verify Lockfile</span>
          </button>

          {activeNav === "workspace" && onOpenHistory && (
            <button
              type="button"
              onClick={onOpenHistory}
              className="flex h-7 items-center gap-1.5 rounded-md border border-white/[0.08] bg-[#111114] px-2.5 text-xs font-medium text-[#F4F4F5] transition-colors hover:border-white/[0.16] hover:bg-[#18181B]"
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  historyTampered
                    ? "bg-[#F43F5E]"
                    : historyCount > 0
                      ? "bg-[#10B981]"
                      : "bg-[#71717A]"
                }`}
              />
              <History className="h-3.5 w-3.5 text-[#A1A1AA]" strokeWidth={1.75} />
              <span className="font-mono text-[11px] tabular-nums">
                {historyCount}
              </span>
            </button>
          )}

          {activeNav === "workspace" ? (
            <Link
              href="/submission"
              className="flex h-7 items-center gap-1 rounded-md border border-white/[0.16] bg-[#18181B] px-2.5 text-xs font-medium text-[#F4F4F5] transition-colors hover:bg-[#1E1E22]"
            >
              <span>Judge Pack</span>
              <ArrowUpRight className="h-3.5 w-3.5 text-[#A1A1AA]" strokeWidth={1.75} />
            </Link>
          ) : (
            <Link
              href="/"
              className="flex h-7 items-center gap-1.5 rounded-md border border-white/[0.16] bg-[#18181B] px-2.5 text-xs font-medium text-[#F4F4F5] transition-colors hover:bg-[#1E1E22]"
            >
              <ArrowLeft className="h-3.5 w-3.5 text-[#A1A1AA]" strokeWidth={1.75} />
              <span>Workbench</span>
            </Link>
          )}

          <span className="h-4 w-px bg-white/[0.08]" aria-hidden="true" />

          <a
            href={GITHUB_REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Open LaunchGate repository on GitHub"
            title="View source on GitHub"
            className="flex h-7 w-7 items-center justify-center rounded-md border border-white/[0.08] bg-[#111114] text-[#A1A1AA] transition-colors hover:border-white/[0.16] hover:bg-[#18181B] hover:text-[#F4F4F5]"
          >
            <Github className="h-3.5 w-3.5" strokeWidth={1.75} />
          </a>
        </div>
      </div>
    </header>
      <LockfileVerifierModal
        isOpen={showVerifier}
        onClose={() => setShowVerifier(false)}
      />
    </>
  );
}
