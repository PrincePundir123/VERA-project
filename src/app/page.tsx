"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { AlertCircle } from "lucide-react";
import { AuditHistoryDrawer } from "@/components/AuditHistoryDrawer";
import { CitationPopover } from "@/components/CitationPopover";
import { CryptoLockPanel } from "@/components/CryptoLockPanel";
import { FindingsFeed } from "@/components/FindingsFeed";
import { HumanAdjudicatorGate } from "@/components/HumanAdjudicatorGate";
import { InputRail } from "@/components/InputRail";
import { PipelineTraceBar } from "@/components/PipelineTraceBar";
import { RedlineDiffModal } from "@/components/RedlineDiffModal";
import { TopTelemetryBar } from "@/components/TopTelemetryBar";
import { ToastStack, type ToastItem } from "@/components/compliance/ToastStack";
import { FOUNDER_PRESETS } from "@/data/founder-presets";
import { GENESIS_HASH } from "@/lib/crypto-ledger";
import { evaluateGatePolicy } from "@/lib/gate-policy";
import { computeReadinessScore } from "@/lib/readiness-score";
import {
  appendWorkbenchChainEntry,
  clearWorkbenchChain,
  loadWorkbenchChain,
  saveWorkbenchChain,
  simulateWorkbenchChainTamper,
  verifyWorkbenchChain,
} from "@/lib/workbench-ledger";
import type {
  AuditResponse,
  DecisionLockReceipt,
  DomSignals,
  EnforcementCase,
  FindingDecision,
  FounderPreset,
  MarketId,
  RegulatorPersona,
  WorkbenchChainEntry,
  WorkbenchChainReport,
} from "@/types/launchgate";

const EMPTY_CHAIN_REPORT: WorkbenchChainReport = {
  isValid: true,
  checkedAt: "",
  entryCount: 0,
  headHash: GENESIS_HASH,
  brokenSequences: [],
};

export default function HomePage() {
  const initialPreset = FOUNDER_PRESETS[0];

  const [activePresetId, setActivePresetId] = useState<string | null>(
    initialPreset.id,
  );
  const [copy, setCopy] = useState<string>(initialPreset.copy);
  const [targetMarkets, setTargetMarkets] = useState<MarketId[]>(
    initialPreset.targetMarkets,
  );
  const [regulatorPersona, setRegulatorPersona] =
    useState<RegulatorPersona>("MULTI_REGULATOR");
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
  const [showDiffModal, setShowDiffModal] = useState(false);
  const [showHistoryDrawer, setShowHistoryDrawer] = useState(false);

  const [chainEntries, setChainEntries] = useState<WorkbenchChainEntry[]>([]);
  const [chainReport, setChainReport] =
    useState<WorkbenchChainReport>(EMPTY_CHAIN_REPORT);
  const [preTamperChain, setPreTamperChain] = useState<
    WorkbenchChainEntry[] | null
  >(null);
  const [isVerifyingChain, setIsVerifyingChain] = useState(false);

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

  useEffect(() => {
    let cancelled = false;
    async function hydrateChain() {
      const stored = loadWorkbenchChain();
      if (stored.length === 0 || cancelled) return;
      const report = await verifyWorkbenchChain(stored);
      if (cancelled) return;
      setChainEntries(stored);
      setChainReport(report);
    }
    void hydrateChain();
    return () => {
      cancelled = true;
    };
  }, []);

  const runAudit = async (override?: {
    copy?: string;
    targetMarkets?: MarketId[];
    regulatorPersona?: RegulatorPersona;
    sourceUrl?: string;
    domSignals?: DomSignals | null;
  }) => {
    const effectiveCopy = override?.copy ?? copy;
    const effectiveMarkets = override?.targetMarkets ?? targetMarkets;
    const effectivePersona = override?.regulatorPersona ?? regulatorPersona;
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
          regulatorPersona: effectivePersona,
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

  const handleReceiptSigned = async (receipt: DecisionLockReceipt) => {
    if (chainEntries.length > 0 && !chainReport.isValid) {
      pushToast({
        tone: "warning",
        title: "History Chain Not Appended",
        description:
          "Existing history chain has tampering. Restore or clear history to append.",
      });
      return;
    }
    const next = await appendWorkbenchChainEntry(chainEntries, receipt);
    saveWorkbenchChain(next);
    const report = await verifyWorkbenchChain(next);
    setChainEntries(next);
    setChainReport(report);
    setPreTamperChain(null);
  };

  const handleVerifyHistoryChain = async () => {
    setIsVerifyingChain(true);
    try {
      const report = await verifyWorkbenchChain(chainEntries);
      setChainReport(report);
      pushToast({
        tone: report.isValid ? "verified" : "error",
        title: report.isValid
          ? "Audit History Verified"
          : "History Tampering Detected",
        description: report.isValid
          ? `All ${report.entryCount} chained launch sign-offs verified.`
          : report.reason ?? "Chain hash mismatch detected.",
      });
    } finally {
      setIsVerifyingChain(false);
    }
  };

  const handleSimulateHistoryTamper = async () => {
    if (chainEntries.length === 0) return;
    setIsVerifyingChain(true);
    try {
      if (!preTamperChain && chainReport.isValid) {
        setPreTamperChain(
          JSON.parse(JSON.stringify(chainEntries)) as WorkbenchChainEntry[],
        );
      }
      const tampered = simulateWorkbenchChainTamper(chainEntries);
      saveWorkbenchChain(tampered);
      const report = await verifyWorkbenchChain(tampered);
      setChainEntries(tampered);
      setChainReport(report);
      pushToast({
        tone: "error",
        title: "History Tamper Simulated",
        description: report.reason ?? "Modified latest block without re-signing.",
      });
    } finally {
      setIsVerifyingChain(false);
    }
  };

  const handleRestoreHistoryChain = async () => {
    if (!preTamperChain) return;
    setIsVerifyingChain(true);
    try {
      saveWorkbenchChain(preTamperChain);
      const report = await verifyWorkbenchChain(preTamperChain);
      setChainEntries(preTamperChain);
      setChainReport(report);
      setPreTamperChain(null);
      pushToast({
        tone: "verified",
        title: "Clean History Restored",
        description: `Restored ${preTamperChain.length} verified launch block(s).`,
      });
    } finally {
      setIsVerifyingChain(false);
    }
  };

  const handleClearHistory = () => {
    clearWorkbenchChain();
    setChainEntries([]);
    setPreTamperChain(null);
    setChainReport(EMPTY_CHAIN_REPORT);
    pushToast({
      tone: "info",
      title: "Audit History Cleared",
      description: "Reset persistent launch chain to Genesis.",
    });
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

  const readiness = useMemo(
    () => computeReadinessScore(findings, decisions),
    [findings, decisions],
  );

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#09090B] text-[#F4F4F5]">
      <TopTelemetryBar
        telemetry={auditResult?.telemetry ?? null}
        extraAdjudicationTokens={extraAdjudicationTokens}
        activeNav="workspace"
        historyCount={chainEntries.length}
        historyTampered={chainEntries.length > 0 && !chainReport.isValid}
        onOpenHistory={() => setShowHistoryDrawer(true)}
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
              regulatorPersona={regulatorPersona}
              setRegulatorPersona={setRegulatorPersona}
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
              readiness={readiness}
              regulatorPersona={regulatorPersona}
              selectedFindingId={selectedFinding?.id ?? null}
              onSelectFinding={setSelectedFindingId}
              onOpenCitation={(articleId, precedent = null) =>
                setCitationModal({ articleId, precedent })
              }
              onOpenDiff={() => setShowDiffModal(true)}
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
              regulatorPersona={regulatorPersona}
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
                  onReceiptSigned={(receipt) =>
                    void handleReceiptSigned(receipt)
                  }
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

      <RedlineDiffModal
        isOpen={showDiffModal}
        onClose={() => setShowDiffModal(false)}
        originalCopy={auditResult?.auditedCopy ?? copy}
        findings={findings}
        decisions={decisions}
        onNotify={pushToast}
      />

      <AuditHistoryDrawer
        isOpen={showHistoryDrawer}
        onClose={() => setShowHistoryDrawer(false)}
        entries={chainEntries}
        chainReport={chainReport}
        isVerifying={isVerifyingChain}
        canRestoreClean={Boolean(preTamperChain)}
        onVerifyChain={() => void handleVerifyHistoryChain()}
        onSimulateTamper={() => void handleSimulateHistoryTamper()}
        onRestoreClean={() => void handleRestoreHistoryChain()}
        onClearHistory={handleClearHistory}
        onNotify={pushToast}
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
