"use client";

import { useMemo, useState } from "react";
import { AlertCircle } from "lucide-react";
import { CitationPopover } from "@/components/CitationPopover";
import { CryptoLockPanel } from "@/components/CryptoLockPanel";
import { FindingsFeed } from "@/components/FindingsFeed";
import { HumanAdjudicatorGate } from "@/components/HumanAdjudicatorGate";
import { InputRail } from "@/components/InputRail";
import { PipelineTraceBar } from "@/components/PipelineTraceBar";
import { TopTelemetryBar } from "@/components/TopTelemetryBar";
import { FOUNDER_PRESETS } from "@/data/founder-presets";
import { evaluateGatePolicy } from "@/lib/gate-policy";
import type {
  AuditResponse,
  DomSignals,
  EnforcementCase,
  FindingDecision,
  FounderPreset,
  MarketId,
} from "@/types/launchgate";

export default function HomePage() {
  const initialPreset = FOUNDER_PRESETS[0];

  const [activePresetId, setActivePresetId] = useState<string | null>(
    initialPreset.id,
  );
  const [copy, setCopy] = useState<string>(initialPreset.copy);
  const [targetMarkets, setTargetMarkets] = useState<MarketId[]>(
    initialPreset.targetMarkets,
  );
  const [sourceUrl, setSourceUrl] = useState<string | undefined>(undefined);
  const [domSignals, setDomSignals] = useState<DomSignals | null>(null);

  const [isAuditing, setIsAuditing] = useState(false);
  const [auditError, setAuditError] = useState<string | null>(null);
  const [auditResult, setAuditResult] = useState<AuditResponse | null>(null);
  const [decisions, setDecisions] = useState<Record<string, FindingDecision>>(
    {},
  );
  const [selectedFindingId, setSelectedFindingId] = useState<string | null>(
    null,
  );
  const [extraAdjudicationTokens, setExtraAdjudicationTokens] = useState(0);

  // Citation modal state
  const [citationModal, setCitationModal] = useState<{
    articleId: string | null;
    precedent: EnforcementCase | null;
  }>({ articleId: null, precedent: null });

  const runAudit = async (override?: {
    copy?: string;
    targetMarkets?: MarketId[];
    sourceUrl?: string;
    domSignals?: DomSignals | null;
  }) => {
    const effectiveCopy = override?.copy ?? copy;
    const effectiveMarkets = override?.targetMarkets ?? targetMarkets;
    const effectiveUrl =
      override?.sourceUrl !== undefined ? override.sourceUrl : sourceUrl;
    const effectiveDom =
      override?.domSignals !== undefined ? override.domSignals : domSignals;

    if (effectiveCopy.trim().length < 12) {
      setAuditError("Please enter at least 12 characters of launch copy.");
      return;
    }

    setIsAuditing(true);
    setAuditError(null);

    try {
      const res = await fetch("/api/audit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          copy: effectiveCopy,
          targetMarkets: effectiveMarkets,
          sourceUrl: effectiveUrl,
          domSignals: effectiveDom ?? undefined,
        }),
      });

      const data = (await res.json()) as AuditResponse & { error?: string };
      if (!res.ok) {
        throw new Error(data.error ?? "Audit failed.");
      }

      setAuditResult(data);
      setDecisions({});
      setExtraAdjudicationTokens(0);
      setSelectedFindingId(data.findings[0]?.id ?? null);
    } catch (err) {
      setAuditError(
        err instanceof Error ? err.message : "Failed to execute audit.",
      );
    } finally {
      setIsAuditing(false);
    }
  };

  const handleSelectPreset = (preset: FounderPreset) => {
    setActivePresetId(preset.id);
    setCopy(preset.copy);
    setTargetMarkets(preset.targetMarkets);
    setSourceUrl(undefined);
    setDomSignals(null);
    void runAudit({
      copy: preset.copy,
      targetMarkets: preset.targetMarkets,
      sourceUrl: undefined,
      domSignals: null,
    });
  };

  const handleUpdateDecision = (
    findingId: string,
    decision: FindingDecision,
  ) => {
    setDecisions((prev) => ({
      ...prev,
      [findingId]: decision,
    }));
  };

  const findings = useMemo(
    () => auditResult?.findings ?? [],
    [auditResult?.findings],
  );

  const selectedFinding = useMemo(
    () => findings.find((f) => f.id === selectedFindingId) ?? findings[0] ?? null,
    [findings, selectedFindingId],
  );

  const policy = useMemo(
    () => evaluateGatePolicy(findings, decisions),
    [findings, decisions],
  );

  return (
    <div className="bg-studio-grid min-h-screen text-[#FAFAFA]">
      <TopTelemetryBar
        telemetry={auditResult?.telemetry ?? null}
        extraAdjudicationTokens={extraAdjudicationTokens}
        activeNav="workspace"
      />

      <PipelineTraceBar
        isAuditing={isAuditing}
        pipelineTrace={auditResult?.pipelineTrace ?? []}
        telemetry={auditResult?.telemetry ?? null}
      />

      <main className="mx-auto max-w-[1640px] px-4 py-5 sm:px-6">
        {/* Compact Command Strip */}
        <div className="no-print mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.06] pb-3 font-mono text-[10.5px] text-[#8E8E98]">
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-[#D4D4D8]">
              COMPLIANCE STUDIO · EU / FR / UK / US
            </span>
            <span className="hidden text-white/15 sm:inline">/</span>
            <span className="hidden sm:inline">35 Curated Statutes</span>
            <span className="hidden text-white/15 sm:inline">/</span>
            <span className="hidden sm:inline">18 Enforcement Fines</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-0.5 text-[#A1A1AA]">
              Zero-Persistence Browser Session
            </span>
          </div>
        </div>

        {auditError && (
          <div className="mb-4 flex items-center gap-2 rounded-xl border border-[#F43F5E]/40 bg-[#F43F5E]/10 px-4 py-3 text-xs text-[#FDA4AF]">
            <AlertCircle className="h-4 w-4 shrink-0 text-[#F43F5E]" />
            <span>{auditError}</span>
          </div>
        )}

        {/* Responsive 3-Pane Editorial Studio Workbench */}
        <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
          <div className="no-print lg:col-span-3">
            <InputRail
              copy={copy}
              setCopy={(val) => {
                setCopy(val);
                setActivePresetId(null);
              }}
              targetMarkets={targetMarkets}
              setTargetMarkets={setTargetMarkets}
              activePresetId={activePresetId}
              onSelectPreset={handleSelectPreset}
              onRunAudit={(override) => void runAudit(override)}
              isAuditing={isAuditing}
              deterministicSignals={auditResult?.deterministicSignals ?? []}
              domSignals={domSignals}
              setDomSignals={setDomSignals}
              sourceUrl={sourceUrl}
              setSourceUrl={setSourceUrl}
            />
          </div>

          <div className="no-print lg:col-span-5">
            <FindingsFeed
              findings={findings}
              clearedClaims={auditResult?.clearedClaims ?? []}
              decisions={decisions}
              selectedFindingId={selectedFinding?.id ?? null}
              onSelectFinding={setSelectedFindingId}
              onOpenCitation={(articleId, precedent = null) =>
                setCitationModal({ articleId, precedent })
              }
              onSelectPreset={handleSelectPreset}
              isAuditing={isAuditing}
            />
          </div>

          <div className="lg:col-span-4">
            <HumanAdjudicatorGate
              findings={findings}
              selectedFinding={selectedFinding}
              onSelectFinding={setSelectedFindingId}
              decisions={decisions}
              onUpdateDecision={handleUpdateDecision}
              policy={policy}
              targetMarkets={auditResult?.targetMarkets ?? targetMarkets}
              onTelemetryTokens={(t) =>
                setExtraAdjudicationTokens((prev) => prev + t)
              }
              lockPanelSlot={
                <CryptoLockPanel
                  key={auditResult?.auditId ?? "no-audit"}
                  auditResult={auditResult}
                  decisions={decisions}
                  policy={policy}
                  extraAdjudicationTokens={extraAdjudicationTokens}
                  onReAuditCopy={(editedCopy) => {
                    setCopy(editedCopy);
                    setActivePresetId(null);
                    void runAudit({ copy: editedCopy });
                  }}
                />
              }
            />
          </div>
        </div>
      </main>

      <CitationPopover
        articleId={citationModal.articleId}
        precedentCase={citationModal.precedent}
        onClose={() => setCitationModal({ articleId: null, precedent: null })}
      />
    </div>
  );
}
