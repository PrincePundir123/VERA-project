"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Cpu,
  Loader2,
  Terminal,
} from "lucide-react";
import type { PipelineStageTrace, RuntimeTelemetry } from "@/types/launchgate";

interface PipelineTraceBarProps {
  isAuditing: boolean;
  pipelineTrace: PipelineStageTrace[];
  telemetry: RuntimeTelemetry | null;
}

const DEFAULT_STAGE_LABELS = [
  "1. Deterministic Scanner (0 tokens)",
  "2. Legal Retriever (BM25)",
  "3. Agent 1: Claim Extractor",
  "4. Agent 2: Adversarial Red-Teamer",
];

export function PipelineTraceBar({
  isAuditing,
  pipelineTrace,
  telemetry,
}: PipelineTraceBarProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);

  if (!isAuditing && pipelineTrace.length === 0) {
    return null;
  }

  return (
    <div className="no-print border-b border-[#27272A] bg-[#0C0C0F]">
      <div className="mx-auto max-w-[1600px] px-4 py-2.5 sm:px-6">
        {/* Offline Grounded Mode Notice */}
        {telemetry?.mode === "OFFLINE_GROUNDED" && telemetry.fallbackBanner && (
          <div className="mb-2.5 flex items-start gap-2 rounded-lg border border-[#F59E0B]/35 bg-[#F59E0B]/10 px-3 py-2 text-xs text-[#FCD34D]">
            <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#F59E0B]" />
            <div>
              <span className="font-semibold text-[#F59E0B]">
                Offline Grounded Mode Active:
              </span>{" "}
              {telemetry.fallbackBanner}
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            {isAuditing
              ? DEFAULT_STAGE_LABELS.map((label) => (
                  <div
                    key={label}
                    className="flex items-center gap-1.5 rounded-md border border-[#27272A] bg-[#111114] px-2.5 py-1 text-[11px] text-[#A1A1AA]"
                  >
                    <Loader2 className="h-3 w-3 animate-spin text-[#38BDF8]" />
                    <span>{label}</span>
                  </div>
                ))
              : pipelineTrace.map((stage) => (
                  <div
                    key={stage.stageId}
                    className="flex items-center gap-1.5 rounded-md border border-[#27272A] bg-[#111114] px-2.5 py-1 text-[11px]"
                  >
                    <CheckCircle2
                      className={`h-3 w-3 ${
                        stage.status === "FALLBACK"
                          ? "text-[#F59E0B]"
                          : "text-[#10B981]"
                      }`}
                    />
                    <span className="font-medium text-[#FAFAFA]">
                      {stage.label}
                    </span>
                    <span className="font-mono text-[10px] text-[#A1A1AA]">
                      {stage.durationMs}ms · {stage.tokensUsed} tok
                    </span>
                  </div>
                ))}
          </div>

          {pipelineTrace.length > 0 && (
            <button
              type="button"
              onClick={() => setDrawerOpen((prev) => !prev)}
              className="flex items-center gap-1.5 rounded-md border border-[#27272A] bg-[#111114] px-2.5 py-1 text-[11px] font-medium text-[#A1A1AA] transition hover:border-[#3F3F46] hover:text-[#FAFAFA]"
            >
              <Terminal className="h-3 w-3 text-[#38BDF8]" />
              <span>Agent Reasoning & Trace Drawer</span>
              {drawerOpen ? (
                <ChevronUp className="h-3.5 w-3.5" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5" />
              )}
            </button>
          )}
        </div>

        <AnimatePresence>
          {drawerOpen && pipelineTrace.length > 0 && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <div className="mt-3 grid grid-cols-1 gap-2.5 pb-1 md:grid-cols-2 xl:grid-cols-4">
                {pipelineTrace.map((stage) => (
                  <div
                    key={stage.stageId}
                    className="studio-panel rounded-lg p-3 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-[#FAFAFA]">
                        {stage.label}
                      </span>
                      <span className="font-mono text-[10px] text-[#38BDF8]">
                        {stage.durationMs}ms
                      </span>
                    </div>
                    <div className="mt-1 flex items-center gap-1 font-mono text-[10px] text-[#A1A1AA]">
                      <Cpu className="h-3 w-3" />
                      <span className="truncate">{stage.modelLabel}</span>
                    </div>
                    <p className="mt-2 text-[11px] leading-relaxed text-[#A1A1AA]">
                      {stage.summary}
                    </p>
                    <ul className="mt-2 space-y-1 border-t border-[#27272A] pt-2 font-mono text-[10px] text-[#D4D4D8]">
                      {stage.details.slice(0, 4).map((d, i) => (
                        <li key={i} className="truncate" title={d}>
                          {d}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
