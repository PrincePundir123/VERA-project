"use client";

import { useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Cpu,
  Loader2,
  Terminal,
} from "lucide-react";
import { LEGAL_CORPUS } from "@/data/corpus-loader";
import type { PipelineStageTrace, RuntimeTelemetry } from "@/types/launchgate";

interface PipelineTraceBarProps {
  isAuditing: boolean;
  pipelineTrace: PipelineStageTrace[];
  telemetry: RuntimeTelemetry | null;
}

const DEFAULT_STAGE_LABELS = [
  { num: "01", label: "Scanner", meta: "0t" },
  { num: "02", label: "BM25", meta: `${LEGAL_CORPUS.length} Laws` },
  { num: "03", label: "Extractor", meta: "Agent 1" },
  { num: "04", label: "Red-Team", meta: "Agent 2" },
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
    <div className="no-print border-b border-white/[0.08] bg-[#111114]">
      <div className="mx-auto max-w-[1440px] px-4 py-2 sm:px-6">
        {telemetry?.mode === "OFFLINE_GROUNDED" && telemetry.fallbackBanner && (
          <div className="mb-2 flex items-start gap-2 rounded-md border border-[#F59E0B]/35 bg-[#F59E0B]/10 px-2.5 py-1.5 text-[11px] text-[#F59E0B]">
            <AlertTriangle
              className="mt-0.5 h-3.5 w-3.5 shrink-0"
              strokeWidth={1.75}
            />
            <span className="min-w-0 break-words">{telemetry.fallbackBanner}</span>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {isAuditing
              ? DEFAULT_STAGE_LABELS.map((item) => (
                  <div
                    key={item.num}
                    className="flex items-center gap-1.5 rounded border border-white/[0.08] bg-[#18181B] px-2 py-1 font-mono text-[11px] text-[#A1A1AA]"
                  >
                    <Loader2
                      className="h-3.5 w-3.5 animate-spin text-[#F4F4F5]"
                      strokeWidth={1.75}
                    />
                    <span className="text-[#71717A]">{item.num}</span>
                    <span className="text-[#F4F4F5]">{item.label}</span>
                  </div>
                ))
              : pipelineTrace.map((stage, idx) => (
                  <div
                    key={stage.stageId}
                    className="flex items-center gap-1.5 rounded border border-white/[0.08] bg-[#18181B] px-2 py-1 text-[11px]"
                  >
                    <CheckCircle2
                      className={`h-3.5 w-3.5 shrink-0 ${
                        stage.status === "FALLBACK"
                          ? "text-[#F59E0B]"
                          : "text-[#10B981]"
                      }`}
                      strokeWidth={1.75}
                    />
                    <span className="font-mono text-[10px] text-[#71717A]">
                      0{idx + 1}
                    </span>
                    <span className="font-medium text-[#F4F4F5]">
                      {stage.label}
                    </span>
                    <span className="font-mono text-[10px] tabular-nums text-[#71717A]">
                      {stage.durationMs}ms · {stage.tokensUsed}t
                    </span>
                  </div>
                ))}
          </div>

          {pipelineTrace.length > 0 && (
            <button
              type="button"
              onClick={() => setDrawerOpen((prev) => !prev)}
              className="flex items-center gap-1.5 rounded border border-white/[0.08] bg-[#18181B] px-2.5 py-1 text-[11px] font-medium text-[#A1A1AA] transition-colors hover:border-white/[0.16] hover:text-[#F4F4F5]"
            >
              <Terminal className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span>Trace</span>
              {drawerOpen ? (
                <ChevronUp className="h-3.5 w-3.5" strokeWidth={1.75} />
              ) : (
                <ChevronDown className="h-3.5 w-3.5" strokeWidth={1.75} />
              )}
            </button>
          )}
        </div>

        {drawerOpen && pipelineTrace.length > 0 && (
          <div className="mt-2.5 grid grid-cols-1 gap-2.5 pb-1 md:grid-cols-2 xl:grid-cols-4">
            {pipelineTrace.map((stage, idx) => (
              <div
                key={stage.stageId}
                className="rounded-md border border-white/[0.08] bg-[#18181B] p-3 text-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate font-medium text-[#F4F4F5]">
                    0{idx + 1} · {stage.label}
                  </span>
                  <span className="shrink-0 font-mono text-[10px] tabular-nums text-[#A1A1AA]">
                    {stage.durationMs}ms
                  </span>
                </div>
                <div className="mt-1 flex items-center gap-1.5 font-mono text-[10px] text-[#71717A]">
                  <Cpu className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
                  <span className="truncate">{stage.modelLabel}</span>
                </div>
                <p className="mt-2 text-[11px] leading-relaxed text-[#A1A1AA]">
                  {stage.summary}
                </p>
                <ul className="mt-2 space-y-1 border-t border-white/[0.08] pt-2 font-mono text-[10px] text-[#A1A1AA]">
                  {stage.details.slice(0, 4).map((d, i) => (
                    <li key={i} className="truncate" title={d}>
                      {d}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
