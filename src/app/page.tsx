"use client";

import { useCallback, useMemo, useState } from "react";
import { AlertCircle } from "lucide-react";
import { CitationPopover } from "@/components/CitationPopover";
import { CryptoLockPanel } from "@/components/CryptoLockPanel";
import { FindingsFeed } from "@/components/FindingsFeed";
import { HumanAdjudicatorGate } from "@/components/HumanAdjudicatorGate";
import { InputRail } from "@/components/InputRail";
import { PipelineTraceBar } from "@/components/PipelineTraceBar";
import { TopTelemetryBar } from "@/components/TopTelemetryBar";
import { ToastStack, type ToastItem } from "@/components/compliance/ToastStack";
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
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const [citationModal, setCitationModal] = useState<{
    articleId: string | null;
    precedent: EnforcementCase | null;
  }>({ articleId: null, precedent: null });

  const pushToast = useCallback((toast: Omit<ToastItem, "id">) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { ...toast, id }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 4200);
  }, []);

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
      const msg = "Please enter at least 12 characters of launch copy.";
      setAuditError(msg);
      pushToast({
        tone: "warning",
        title: "Incomplete Input",
        description: msg,
      });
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

      pushToast({
        tone: "warning",
        title: "Audit Complete · Human Gate Locked",
        description: `${data.findings.length} risk(s) surfaced. Adjudicate each item before SHA-256 lock.`,
      });
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Failed to execute audit.";
      setAuditError(msg);
      pushToast({
        tone: "error",
        title: "Audit Request Failed",
        description: msg,
      });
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
    <div className="min-h-screen overflow-x-hidden bg-[#09090B] text-[#F4F4F5]">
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

      <main className="mx-auto max-w-[1440px] px-4 py-4 sm:px-6">
        {auditError && (
          <div className="no-print mb-3 flex items-center gap-2 rounded-md border border-[#F43F5E]/40 bg-[#F43F5E]/10 px-3 py-2 text-xs text-[#F43F5E]">
            <AlertCircle className="h-4 w-4 shrink-0" strokeWidth={1.75} />
            <span className="min-w-0 break-words">{auditError}</span>
          </div>
        )}

        <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-12">
          <div className="no-print min-w-0 lg:col-span-3">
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
              onNotify={pushToast}
              isAuditing={isAuditing}
              deterministicSignals={auditResult?.deterministicSignals ?? []}
              domSignals={domSignals}
              setDomSignals={setDomSignals}
              sourceUrl={sourceUrl}
              setSourceUrl={setSourceUrl}
            />
          </div>

          <div className="no-print min-w-0 lg:col-span-5">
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

          <div className="min-w-0 lg:col-span-4">
            <HumanAdjudicatorGate
              findings={findings}
              selectedFinding={selectedFinding}
              onSelectFinding={setSelectedFindingId}
              decisions={decisions}
              onUpdateDecision={handleUpdateDecision}
              onOpenCitation={(articleId, precedent = null) =>
                setCitationModal({ articleId, precedent })
              }
              onNotify={pushToast}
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
                  onNotify={pushToast}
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

      <ToastStack
        toasts={toasts}
        onDismiss={(id) =>
          setToasts((prev) => prev.filter((item) => item.id !== id))
        }
      />
    </div>
  );
}
