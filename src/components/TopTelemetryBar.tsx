"use client";

import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Clock, Sparkles } from "lucide-react";
import type { RuntimeTelemetry } from "@/types/launchgate";

interface TopTelemetryBarProps {
  telemetry: RuntimeTelemetry | null;
  extraAdjudicationTokens: number;
  activeNav?: "workspace" | "submission";
}

function LaunchGateEmblem() {
  return (
    <svg
      width="32"
      height="32"
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect
        x="1"
        y="1"
        width="30"
        height="30"
        rx="8"
        fill="#0D0D12"
        stroke="rgba(255,255,255,0.14)"
      />
      <path
        d="M16 6.5L23.5 9.8V15.6C23.5 20.3 20.3 24.1 16 25.5C11.7 24.1 8.5 20.3 8.5 15.6V9.8L16 6.5Z"
        stroke="#FAFAFA"
        strokeWidth="1.35"
      />
      <path
        d="M12.75 16L15 18.25L19.5 13.75"
        stroke="#10B981"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function TopTelemetryBar({
  telemetry,
  extraAdjudicationTokens,
  activeNav = "workspace",
}: TopTelemetryBarProps) {
  const totalTokens = (telemetry?.totalTokens ?? 0) + extraAdjudicationTokens;
  const isOffline = telemetry?.mode === "OFFLINE_GROUNDED";
  const modelLabel =
    telemetry?.activeModelLabel ?? "Groq Free · Open-Weight Ready";
  const timeSavedText = telemetry
    ? `${telemetry.estimatedManualHours}h → ${telemetry.launchGateMinutes}m`
    : "4.5h → 1.6m";

  return (
    <header className="no-print sticky top-0 z-40 border-b border-white/[0.08] bg-[#060608]/80 backdrop-blur-2xl">
      <div className="mx-auto flex max-w-[1640px] flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
        {/* Left Brand Mark */}
        <Link
          href="/"
          className="group flex items-center gap-3 text-[#FAFAFA] transition-opacity hover:opacity-95"
        >
          <LaunchGateEmblem />
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[15px] font-semibold tracking-tight text-[#FAFAFA]">
                LaunchGate
              </span>
              <span className="rounded-full border border-white/10 bg-white/[0.04] px-2 py-0.5 font-mono text-[9.5px] uppercase tracking-[0.14em] text-[#A1A1AA]">
                HETIC · 2026
              </span>
            </div>
            <p className="text-[11px] tracking-tight text-[#8E8E98]">
              Pre-Launch Geo-Compliance Red-Teamer
            </p>
          </div>
        </Link>

        {/* Right Telemetry Dock & Primary Navigation */}
        <div className="flex flex-wrap items-center gap-2.5 text-xs">
          {/* Unified Telemetry Dock */}
          <div className="glass-pill flex flex-wrap items-center gap-2 rounded-full px-3 py-1.5">
            <span className="flex items-center gap-2 font-mono text-[11px]">
              <span className="relative flex h-2 w-2">
                <span
                  className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-70 ${
                    isOffline ? "bg-[#F59E0B]" : "bg-[#10B981]"
                  }`}
                />
                <span
                  className={`relative inline-flex h-2 w-2 rounded-full ${
                    isOffline ? "bg-[#F59E0B]" : "bg-[#10B981]"
                  }`}
                />
              </span>
              <span
                className={isOffline ? "text-[#FCD34D]" : "text-[#E4E4E7]"}
              >
                {modelLabel}
              </span>
            </span>

            <span className="hidden h-3 w-px bg-white/10 md:inline-block" />

            <span className="hidden items-center gap-1.5 font-mono text-[11px] text-[#A1A1AA] md:flex">
              <Sparkles className="h-3 w-3 text-[#38BDF8]" />
              <span className="tabular-nums text-[#FAFAFA]">
                {totalTokens.toLocaleString()}
              </span>
              <span>tok</span>
            </span>

            <span className="hidden h-3 w-px bg-white/10 md:inline-block" />

            <span className="hidden font-mono text-[11px] font-medium text-[#10B981] md:inline">
              $0.00
            </span>

            <span className="hidden h-3 w-px bg-white/10 xl:inline-block" />

            <span className="hidden items-center gap-1 font-mono text-[11px] text-[#A1A1AA] xl:flex">
              <Clock className="h-3 w-3 text-[#38BDF8]" />
              <span className="tabular-nums">{timeSavedText}</span>
            </span>
          </div>

          {/* Primary Nav Action */}
          {activeNav === "workspace" ? (
            <Link
              href="/submission"
              className="group flex items-center gap-1.5 rounded-full bg-[#FAFAFA] px-3.5 py-1.5 text-xs font-semibold text-[#060608] shadow-[0_0_24px_-6px_rgba(255,255,255,0.4)] transition hover:bg-[#E4E4E7]"
            >
              <span>Judge Pack</span>
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          ) : (
            <Link
              href="/"
              className="flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.05] px-3.5 py-1.5 text-xs font-medium text-[#FAFAFA] transition hover:bg-white/[0.1]"
            >
              <ArrowLeft className="h-3.5 w-3.5 text-[#38BDF8]" />
              <span>Back to Studio</span>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
