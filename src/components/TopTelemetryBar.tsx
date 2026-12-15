"use client";

import Link from "next/link";
import {
  Clock,
  Cpu,
  FileCheck2,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import type { RuntimeTelemetry } from "@/types/launchgate";

interface TopTelemetryBarProps {
  telemetry: RuntimeTelemetry | null;
  extraAdjudicationTokens: number;
  activeNav?: "workspace" | "submission";
}

export function TopTelemetryBar({
  telemetry,
  extraAdjudicationTokens,
  activeNav = "workspace",
}: TopTelemetryBarProps) {
  const totalTokens = (telemetry?.totalTokens ?? 0) + extraAdjudicationTokens;
  const isOffline = telemetry?.mode === "OFFLINE_GROUNDED";
  const modelLabel =
    telemetry?.activeModelLabel ?? "Groq Free · llama-3.3-70b-versatile (Ready)";
  const timeSavedText = telemetry
    ? `Manual: ${telemetry.estimatedManualHours} hrs → LaunchGate: ${telemetry.launchGateMinutes} min`
    : "Manual: 4.5 hrs → LaunchGate: ~1.6 min";

  return (
    <header className="no-print sticky top-0 z-40 border-b border-[#27272A] bg-[#09090B]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="flex items-center gap-2.5 text-[#FAFAFA] transition-opacity hover:opacity-90"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#27272A] bg-[#111114] text-[#F43F5E]">
              <ShieldAlert className="h-4 w-4" />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold tracking-tight">
                  LaunchGate
                </span>
                <span className="rounded border border-[#27272A] bg-[#111114] px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-[#A1A1AA]">
                  HETIC 2026
                </span>
              </div>
              <p className="text-[11px] text-[#A1A1AA]">
                Founder GTM Geo-Compliance Red-Teamer
              </p>
            </div>
          </Link>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          {/* Runtime Model Badge */}
          <div
            className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[11px] ${
              isOffline
                ? "border-[#F59E0B]/40 bg-[#F59E0B]/10 text-[#F59E0B]"
                : "border-[#10B981]/30 bg-[#10B981]/10 text-[#10B981]"
            }`}
          >
            <Cpu className="h-3.5 w-3.5" />
            <span>{modelLabel}</span>
          </div>

          {/* Tokens & $0.00 Cost */}
          <div className="hidden items-center gap-2 rounded-full border border-[#27272A] bg-[#111114] px-2.5 py-1 font-mono text-[11px] text-[#A1A1AA] md:flex">
            <Sparkles className="h-3 w-3 text-[#38BDF8]" />
            <span>Tokens: {totalTokens.toLocaleString()}</span>
            <span className="text-[#27272A]">|</span>
            <span className="text-[#10B981]">Cost: $0.00</span>
          </div>

          {/* Est. Time Saved */}
          <div className="hidden items-center gap-1.5 rounded-full border border-[#27272A] bg-[#111114] px-2.5 py-1 text-[11px] text-[#A1A1AA] xl:flex">
            <Clock className="h-3 w-3 text-[#38BDF8]" />
            <span>{timeSavedText}</span>
          </div>

          {/* Navigation Toggle */}
          {activeNav === "workspace" ? (
            <Link
              href="/submission"
              className="flex items-center gap-1.5 rounded-lg border border-[#38BDF8]/40 bg-[#38BDF8]/10 px-3 py-1.5 text-xs font-medium text-[#38BDF8] transition hover:bg-[#38BDF8]/20"
            >
              <FileCheck2 className="h-3.5 w-3.5" />
              <span>Judge Pack & Disclosures</span>
            </Link>
          ) : (
            <Link
              href="/"
              className="flex items-center gap-1.5 rounded-lg border border-[#27272A] bg-[#111114] px-3 py-1.5 text-xs font-medium text-[#FAFAFA] transition hover:border-[#3F3F46]"
            >
              <ShieldAlert className="h-3.5 w-3.5 text-[#F43F5E]" />
              <span>Back to Workbench</span>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
