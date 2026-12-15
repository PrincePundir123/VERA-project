"use client";

import { useState } from "react";
import {
  AlertCircle,
  Check,
  Code2,
  Eraser,
  FileText,
  Loader2,
  Play,
  RotateCcw,
  Shield,
} from "lucide-react";
import { canonicalSerialize } from "@/lib/crypto-ledger";
import type {
  ComplianceCheckInput,
  DataResidencyRegion,
  Jurisdiction,
  ReleaseStage,
} from "@/types/compliance";

interface LaunchSpecInspectorProps {
  spec: ComplianceCheckInput;
  onChangeSpec: (next: ComplianceCheckInput) => void;
  onRunGate: () => void;
  onNotify?: (toast: {
    tone: "verified" | "warning" | "error" | "info";
    title: string;
    description: string;
  }) => void;
  isEvaluating: boolean;
}

const RESIDENCY_OPTIONS: Array<{ value: DataResidencyRegion; label: string }> = [
  { value: "EU_FRANKFURT", label: "EU Frankfurt (eu-central-1)" },
  { value: "UK_LONDON", label: "UK London (eu-west-2)" },
  { value: "US_EAST", label: "US East (us-east-1)" },
  { value: "GLOBAL_UNSPECIFIED", label: "Global / Unspecified Region" },
];

const RELEASE_STAGES: Array<{ value: ReleaseStage; label: string }> = [
  { value: "PRE_LAUNCH", label: "PRE_LAUNCH" },
  { value: "STAGING", label: "STAGING" },
  { value: "PRODUCTION_CHANGE", label: "PRODUCTION_CHANGE" },
];

const BOOLEAN_FLAGS: Array<{
  key:
    | "containsPii"
    | "trainsAiModels"
    | "collectsHealthData"
    | "financialReturnClaims"
    | "hasDpaAndBaa"
    | "hasPrivacyNotice";
  label: string;
}> = [
  { key: "containsPii", label: "Contains PII / Customer Identifiers" },
  { key: "trainsAiModels", label: "Trains AI Models on Inputs" },
  { key: "collectsHealthData", label: "Collects Health / PHI Data" },
  { key: "financialReturnClaims", label: "Financial Yield / Return Claims" },
  { key: "hasDpaAndBaa", label: "Signed DPA / SCC / BAA Active" },
  { key: "hasPrivacyNotice", label: "Point-of-Collection Privacy Notice" },
];

const VALID_JURISDICTIONS = new Set<Jurisdiction>(["EU", "UK", "US"]);
const VALID_RESIDENCIES = new Set<DataResidencyRegion>([
  "EU_FRANKFURT",
  "UK_LONDON",
  "US_EAST",
  "GLOBAL_UNSPECIFIED",
]);
const VALID_STAGES = new Set<ReleaseStage>([
  "PRE_LAUNCH",
  "STAGING",
  "PRODUCTION_CHANGE",
]);

export function LaunchSpecInspector({
  spec,
  onChangeSpec,
  onRunGate,
  onNotify,
  isEvaluating,
}: LaunchSpecInspectorProps) {
  const [inspectorView, setInspectorView] = useState<"editor" | "json">(
    "editor",
  );
  const [jsonDraft, setJsonDraft] = useState(() =>
    JSON.stringify(JSON.parse(canonicalSerialize(spec)), null, 2),
  );
  const [jsonError, setJsonError] = useState<string | null>(null);

  const openJsonView = () => {
    setJsonDraft(JSON.stringify(JSON.parse(canonicalSerialize(spec)), null, 2));
    setJsonError(null);
    setInspectorView("json");
  };

  const handleApplyJson = () => {
    try {
      const parsed: unknown = JSON.parse(jsonDraft);
      if (parsed === null || typeof parsed !== "object" || Array.isArray(parsed)) {
        throw new Error("Root JSON value must be an object.");
      }
      const candidate = parsed as Partial<ComplianceCheckInput>;
      if (
        typeof candidate.assetName !== "string" ||
        !candidate.assetName.trim()
      ) {
        throw new Error("Missing required non-empty string field: assetName.");
      }
      if (typeof candidate.payloadText !== "string") {
        throw new Error("Missing required string field: payloadText.");
      }
      if (
        !Array.isArray(candidate.jurisdictions) ||
        candidate.jurisdictions.length === 0 ||
        !candidate.jurisdictions.every((j) =>
          VALID_JURISDICTIONS.has(j as Jurisdiction),
        )
      ) {
        throw new Error(
          'jurisdictions must be a non-empty array of "EU", "UK", or "US".',
        );
      }
      const nextSpec: ComplianceCheckInput = {
        id:
          typeof candidate.id === "string" && candidate.id.trim()
            ? candidate.id
            : spec.id,
        assetName: candidate.assetName.trim(),
        releaseStage: VALID_STAGES.has(candidate.releaseStage as ReleaseStage)
          ? (candidate.releaseStage as ReleaseStage)
          : spec.releaseStage,
        jurisdictions: candidate.jurisdictions as Jurisdiction[],
        dataResidency: VALID_RESIDENCIES.has(
          candidate.dataResidency as DataResidencyRegion,
        )
          ? (candidate.dataResidency as DataResidencyRegion)
          : spec.dataResidency,
        payloadText: candidate.payloadText,
        containsPii: Boolean(candidate.containsPii),
        trainsAiModels: Boolean(candidate.trainsAiModels),
        collectsHealthData: Boolean(candidate.collectsHealthData),
        financialReturnClaims: Boolean(candidate.financialReturnClaims),
        hasDpaAndBaa: Boolean(candidate.hasDpaAndBaa),
        hasPrivacyNotice: Boolean(candidate.hasPrivacyNotice),
      };
      onChangeSpec(nextSpec);
      setJsonError(null);
      setInspectorView("editor");
      onNotify?.({
        tone: "verified",
        title: "JSON Payload Applied",
        description: `Updated launch specification "${nextSpec.assetName}".`,
      });
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Malformed JSON payload.";
      setJsonError(msg);
      onNotify?.({
        tone: "error",
        title: "Malformed JSON Rejected",
        description: msg,
      });
    }
  };

  const toggleJurisdiction = (jur: Jurisdiction) => {
    const exists = spec.jurisdictions.includes(jur);
    if (exists && spec.jurisdictions.length === 1) return;
    const next = exists
      ? spec.jurisdictions.filter((j) => j !== jur)
      : [...spec.jurisdictions, jur];
    onChangeSpec({ ...spec, jurisdictions: next });
  };

  const toggleFlag = (key: (typeof BOOLEAN_FLAGS)[number]["key"]) => {
    onChangeSpec({ ...spec, [key]: !spec[key] });
  };

  const missingAssetName = !spec.assetName.trim();
  const shortPayload = spec.payloadText.trim().length < 10;
  const canEvaluate = !isEvaluating && !missingAssetName && !shortPayload;

  return (
    <section className="obsidian-card flex min-w-0 flex-col gap-4 rounded-xl p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3.5">
        <div className="flex min-w-0 items-center gap-2">
          <Shield className="h-4 w-4 shrink-0 text-[#A1A1AA]" />
          <div className="min-w-0">
            <h2 className="text-sm font-semibold text-[#FAFAFA]">
              Launch Spec & Payload Inspector
            </h2>
            <p className="truncate text-[11px] text-[#A1A1AA]">
              Configure residency, regulatory flags, and release copy
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 rounded-lg border border-white/10 bg-[#050505] p-0.5">
          <button
            type="button"
            onClick={() => setInspectorView("editor")}
            className={`flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[11px] font-medium transition ${
              inspectorView === "editor"
                ? "bg-white/10 text-[#FAFAFA]"
                : "text-[#A1A1AA] hover:text-[#FAFAFA]"
            }`}
          >
            <FileText className="h-3 w-3" />
            <span>Spec Editor</span>
          </button>
          <button
            type="button"
            onClick={openJsonView}
            className={`flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[11px] font-medium transition ${
              inspectorView === "json"
                ? "bg-white/10 text-[#FAFAFA]"
                : "text-[#A1A1AA] hover:text-[#FAFAFA]"
            }`}
          >
            <Code2 className="h-3 w-3" />
            <span>Canonical JSON</span>
          </button>
        </div>
      </div>

      {inspectorView === "json" ? (
        <div className="obsidian-subcard overflow-hidden rounded-lg">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 px-3 py-2 font-mono text-[10px] uppercase tracking-wider text-[#A1A1AA]">
            <span>Editable Canonical Payload</span>
            <span className="tabular-nums">ID: {spec.id}</span>
          </div>
          <textarea
            value={jsonDraft}
            onChange={(e) => {
              setJsonDraft(e.target.value);
              if (jsonError) setJsonError(null);
            }}
            rows={17}
            spellCheck={false}
            className="w-full resize-y bg-[#050505] p-3.5 font-mono text-[11px] leading-relaxed text-[#FAFAFA] focus:outline-none"
          />
          {jsonError && (
            <div className="flex items-start gap-2 border-t border-rose-400/30 bg-rose-400/10 px-3 py-2.5 text-[11px] text-rose-400">
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span className="break-words">{jsonError}</span>
            </div>
          )}
          <div className="flex flex-wrap items-center justify-end gap-2 border-t border-white/10 bg-[#0C0C0E] px-3 py-2.5">
            <button
              type="button"
              onClick={openJsonView}
              className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#050505] px-2.5 py-1.5 text-[11px] font-medium text-[#A1A1AA] transition hover:text-[#FAFAFA]"
            >
              <RotateCcw className="h-3 w-3" />
              <span>Revert</span>
            </button>
            <button
              type="button"
              onClick={handleApplyJson}
              className="flex items-center gap-1.5 rounded-lg border border-emerald-400/40 bg-emerald-400/10 px-3 py-1.5 text-[11px] font-semibold text-emerald-400 transition hover:bg-emerald-400/20"
            >
              <Check className="h-3.5 w-3.5" />
              <span>Apply JSON</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block font-mono text-[10px] uppercase tracking-wider text-[#A1A1AA]">
                Launch Asset Name
              </label>
              <input
                type="text"
                value={spec.assetName}
                onChange={(e) =>
                  onChangeSpec({ ...spec, assetName: e.target.value })
                }
                placeholder="Enter release or campaign name..."
                className="w-full rounded-lg border border-white/10 bg-[#050505] px-3 py-2 text-xs text-[#FAFAFA] placeholder:text-[#A1A1AA]/50 focus:border-white/30 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block font-mono text-[10px] uppercase tracking-wider text-[#A1A1AA]">
                Release Stage
              </label>
              <select
                value={spec.releaseStage}
                onChange={(e) =>
                  onChangeSpec({
                    ...spec,
                    releaseStage: e.target.value as ReleaseStage,
                  })
                }
                className="w-full rounded-lg border border-white/10 bg-[#050505] px-3 py-2 font-mono text-xs text-[#FAFAFA] focus:border-white/30 focus:outline-none"
              >
                {RELEASE_STAGES.map((stage) => (
                  <option key={stage.value} value={stage.value}>
                    {stage.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block font-mono text-[10px] uppercase tracking-wider text-[#A1A1AA]">
                Target Jurisdictions
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {(["EU", "UK", "US"] as const).map((jur) => {
                  const active = spec.jurisdictions.includes(jur);
                  return (
                    <button
                      key={jur}
                      type="button"
                      onClick={() => toggleJurisdiction(jur)}
                      className={`rounded-lg border py-2 font-mono text-xs font-medium transition ${
                        active
                          ? "border-white/30 bg-white/10 text-[#FAFAFA]"
                          : "border-white/10 bg-[#050505] text-[#A1A1AA] hover:text-[#FAFAFA]"
                      }`}
                    >
                      {jur}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="mb-1.5 block font-mono text-[10px] uppercase tracking-wider text-[#A1A1AA]">
                Data Residency
              </label>
              <select
                value={spec.dataResidency}
                onChange={(e) =>
                  onChangeSpec({
                    ...spec,
                    dataResidency: e.target.value as DataResidencyRegion,
                  })
                }
                className="w-full rounded-lg border border-white/10 bg-[#050505] px-3 py-2 font-mono text-xs text-[#FAFAFA] focus:border-white/30 focus:outline-none"
              >
                {RESIDENCY_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <span className="mb-1.5 block font-mono text-[10px] uppercase tracking-wider text-[#A1A1AA]">
              Compliance Controls & Risk Flags
            </span>
            <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
              {BOOLEAN_FLAGS.map((flag) => {
                const enabled = spec[flag.key];
                return (
                  <button
                    key={flag.key}
                    type="button"
                    onClick={() => toggleFlag(flag.key)}
                    className={`flex min-w-0 items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left text-[11px] transition ${
                      enabled
                        ? "border-white/25 bg-white/[0.06] text-[#FAFAFA]"
                        : "border-white/10 bg-[#050505] text-[#A1A1AA] hover:border-white/20"
                    }`}
                  >
                    <span className="truncate">{flag.label}</span>
                    <span
                      className={`shrink-0 rounded px-1.5 py-0.5 font-mono text-[10px] ${
                        enabled
                          ? "bg-white/15 text-[#FAFAFA]"
                          : "bg-white/[0.03] text-[#A1A1AA]"
                      }`}
                    >
                      {enabled ? "TRUE" : "FALSE"}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-wider text-[#A1A1AA]">
              <span>Marketing Copy & Data Payload</span>
              <div className="flex items-center gap-2">
                <span className="tabular-nums">
                  {spec.payloadText.length.toLocaleString()} chars
                </span>
                {spec.payloadText.length > 0 && (
                  <button
                    type="button"
                    onClick={() => onChangeSpec({ ...spec, payloadText: "" })}
                    className="flex items-center gap-1 rounded border border-white/10 px-1.5 py-0.5 text-[9.5px] text-[#A1A1AA] transition hover:border-white/20 hover:text-[#FAFAFA]"
                  >
                    <Eraser className="h-2.5 w-2.5" />
                    <span>Clear</span>
                  </button>
                )}
              </div>
            </div>
            <textarea
              value={spec.payloadText}
              onChange={(e) =>
                onChangeSpec({ ...spec, payloadText: e.target.value })
              }
              rows={9}
              placeholder="Paste landing page headline, consent boxes, pricing terms, or customer data schema..."
              className="w-full resize-y rounded-lg border border-white/10 bg-[#050505] p-3 font-mono text-[11.5px] leading-relaxed text-[#FAFAFA] placeholder:text-[#A1A1AA]/50 focus:border-white/30 focus:outline-none"
            />
          </div>
        </div>
      )}

      {(missingAssetName || shortPayload) && (
        <div className="flex items-center gap-2 rounded-lg border border-amber-400/35 bg-amber-400/5 px-3 py-2 text-[11px] text-amber-400">
          <AlertCircle className="h-3.5 w-3.5 shrink-0" />
          <span>
            {missingAssetName
              ? "Enter a Launch Asset Name before running the compliance gate."
              : "Provide at least 10 characters of launch copy or payload to evaluate."}
          </span>
        </div>
      )}

      <button
        type="button"
        disabled={!canEvaluate}
        onClick={onRunGate}
        className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#FAFAFA] px-4 py-2.5 text-xs font-semibold text-[#050505] transition hover:bg-zinc-200 disabled:cursor-not-allowed disabled:opacity-45"
      >
        {isEvaluating ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>Evaluating Rules & Signing Audit Block...</span>
          </>
        ) : (
          <>
            <Play className="h-3.5 w-3.5 fill-current" />
            <span>Run Deterministic Compliance Gate</span>
          </>
        )}
      </button>
    </section>
  );
}
