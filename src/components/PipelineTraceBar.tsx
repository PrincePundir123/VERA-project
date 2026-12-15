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
  { num: "01", label: "Deterministic Scanner", meta: "0 tokens" },
  { num: "02", label: "Legal Retriever", meta: "BM25 · 35 Laws" },
  { num: "03", label: "Claim Extractor", meta: "Agent 1" },
  { num: "04", label: "Red-Team Auditor", meta: "Agent 2" },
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
    <div className="no-print border-b border-white/[0.07] bg-[#09090D]/90 backdrop-blur-xl">
      <div className="mx-auto max-w-[1640px] px-4 py-2.5 sm:px-6">
        {/* Offline Grounded Mode Notice */}
        {telemetry?.mode === "OFFLINE_GROUNDED" && telemetry.fallbackBanner && (
          <div className="mb-2.5 flex items-start gap-2 rounded-lg border border-[#F59E0B]/35 bg-[#F59E0B]/10 px-3 py-2 text-xs text-[#FDE68A]">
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
          {/* Connected 4-Stage Rail */}
          <div className="flex flex-wrap items-center gap-1.5">
            {isAuditing
              ? DEFAULT_STAGE_LABELS.map((item, idx) => (
                  <div key={item.num} className="flex items-center gap-1.5">
                    <div className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-1 text-[11px] text-[#D4D4D8]">
                      <Loader2 className="h-3 w-3 animate-spin text-[#38BDF8]" />
                      <span className="font-mono text-[10px] text-[#71717A]">
                        {item.num}
                      </span>
                      <span className="font-medium">{item.label}</span>
                      <span className="hidden font-mono text-[10px] text-[#71717A] sm:inline">
                        {item.meta}
                      </span>
                    </div>
                    {idx < DEFAULT_STAGE_LABELS.length - 1 && (
                      <span className="hidden h-px w-3 bg-white/15 md:inline-block" />
                    )}
                  </div>
                ))
              : pipelineTrace.map((stage, idx) => (
                  <div key={stage.stageId} className="flex items-center gap-1.5">
                    <div className="flex items-center gap-2 rounded-lg border border-white/[0.08] bg-white/[0.03] px-2.5 py-1 text-[11px]">
                      <CheckCircle2
                        className={`h-3 w-3 ${
                          stage.status === "FALLBACK"
                            ? "text-[#F59E0B]"
                            : "text-[#10B981]"
                        }`}
                      />
                      <span className="font-mono text-[10px] text-[#71717A]">
                        0{idx + 1}
                      </span>
                      <span className="font-medium text-[#FAFAFA]">
                        {stage.label}
                      </span>
                      <span className="font-mono text-[10px] tabular-nums text-[#8E8E98]">
                        {stage.durationMs}ms · {stage.tokensUsed}t
                      </span>
                    </div>
                    {idx < pipelineTrace.length - 1 && (
                      <span className="hidden h-px w-3 bg-white/15 md:inline-block" />
                    )}
                  </div>
                ))}
          </div>

          {pipelineTrace.length > 0 && (
            <button
              type="button"
              onClick={() => setDrawerOpen((prev) => !prev)}
              className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-1 text-[11px] font-medium text-[#D4D4D8] transition hover:border-white/20 hover:bg-white/[0.06] hover:text-[#FAFAFA]"
            >
              <Terminal className="h-3 w-3 text-[#38BDF8]" />
              <span>Forensic Trace</span>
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
              transition={{ duration: 0.2 }}
              className="overflow-hidden"
            >
              <div className="mt-3 grid grid-cols-1 gap-2.5 pb-1 md:grid-cols-2 xl:grid-cols-4">
                {pipelineTrace.map((stage, idx) => (
                  <div
                    key={stage.stageId}
                    className="studio-subpanel rounded-xl p-3.5 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-[#FAFAFA]">
                        0{idx + 1} · {stage.label}
                      </span>
                      <span className="rounded bg-[#38BDF8]/10 px-1.5 py-0.5 font-mono text-[10px] tabular-nums text-[#38BDF8]">
                        {stage.durationMs}ms
                      </span>
                    </div>
                    <div className="mt-1.5 flex items-center gap-1.5 font-mono text-[10px] text-[#8E8E98]">
                      <Cpu className="h-3 w-3 shrink-0" />
                      <span className="truncate">{stage.modelLabel}</span>
                    </div>
                    <p className="mt-2 text-[11px] leading-relaxed text-[#A1A1AA]">
                      {stage.summary}
                    </p>
                    <ul className="mt-2.5 space-y-1 border-t border-white/[0.07] pt-2 font-mono text-[10px] text-[#D4D4D8]">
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
