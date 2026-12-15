"use client";

import { useState } from "react";
import {
  AlertCircle,
  Check,
  Eraser,
  FileText,
  Globe,
  Loader2,
  Play,
  Radar,
} from "lucide-react";
import { FOUNDER_PRESETS, MARKET_OPTIONS } from "@/data/founder-presets";
import type {
  DeterministicSignal,
  DomSignals,
  FounderPreset,
  MarketId,
  RegulatorPersona,
  ScrapeResult,
} from "@/types/launchgate";

const PERSONA_OPTIONS: Array<{ id: RegulatorPersona; label: string }> = [
  { id: "MULTI_REGULATOR", label: "All Regulators (EU · UK · US · IN)" },
  { id: "CNIL_EU", label: "CNIL France" },
  { id: "DGCCRF_FR", label: "DGCCRF FR" },
  { id: "FTC_US", label: "US FTC" },
  { id: "CCPA_DPDP_IN", label: "India CCPA/DPDP" },
];

const SAMPLE_URLS: Array<{ label: string; url: string }> = [
  { label: "StubbleTrail · Climate", url: "https://stubbletrail.vercel.app/" },
  { label: "Linear · SaaS Pricing", url: "https://linear.app/pricing" },
  { label: "Allbirds · D2C Eco", url: "https://www.allbirds.com/" },
];

interface InputRailProps {
  copy: string;
  setCopy: (value: string) => void;
  targetMarkets: MarketId[];
  setTargetMarkets: (markets: MarketId[]) => void;
  regulatorPersona: RegulatorPersona;
  setRegulatorPersona: (persona: RegulatorPersona) => void;
  activePresetId: string | null;
  onSelectPreset: (preset: FounderPreset) => void;
  onRunAudit: (override?: {
    copy?: string;
    targetMarkets?: MarketId[];
    sourceUrl?: string;
    domSignals?: DomSignals;
  }) => void;
  onNotify?: (toast: {
    tone: "verified" | "warning" | "error" | "info";
    title: string;
    description: string;
  }) => void;
  isAuditing: boolean;
  deterministicSignals: DeterministicSignal[];
  domSignals: DomSignals | null;
  setDomSignals: (signals: DomSignals | null) => void;
  sourceUrl: string | undefined;
  setSourceUrl: (url: string | undefined) => void;
}

export function InputRail({
  copy,
  setCopy,
  targetMarkets,
  setTargetMarkets,
  regulatorPersona,
  setRegulatorPersona,
  activePresetId,
  onSelectPreset,
  onRunAudit,
  onNotify,
  isAuditing,
  deterministicSignals,
  domSignals,
  setDomSignals,
  sourceUrl,
  setSourceUrl,
}: InputRailProps) {
  const [inputMode, setInputMode] = useState<"copy" | "url">("copy");
  const [urlInput, setUrlInput] = useState("");
  const [isScraping, setIsScraping] = useState(false);
  const [scrapeError, setScrapeError] = useState<string | null>(null);

  const toggleMarket = (id: MarketId) => {
    if (targetMarkets.includes(id)) {
      if (targetMarkets.length === 1) return;
      setTargetMarkets(targetMarkets.filter((m) => m !== id));
    } else {
      setTargetMarkets([...targetMarkets, id]);
    }
  };

  const handleFetchUrl = async (override?: string) => {
    const target = (override ?? urlInput).trim();
    if (!target) return;
    setIsScraping(true);
    setScrapeError(null);

    try {
      const normalized = /^https?:\/\//i.test(target)
        ? target
        : `https://${target}`;

      const res = await fetch("/api/scrape", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: normalized }),
      });

      const data = (await res.json()) as ScrapeResult & { error?: string };
      if (!res.ok) {
        throw new Error(data.error ?? "Failed to fetch target URL.");
      }

      setCopy(data.extractedCopy);
      setDomSignals(data.domSignals);
      setSourceUrl(data.url);
      setInputMode("copy");
      onNotify?.({
        tone: "verified",
        title: "URL Scraped",
        description: `Extracted ${data.extractedCopy.length.toLocaleString()} characters from ${data.url}.`,
      });
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "URL scrape failed. Paste raw copy instead.";
      setScrapeError(message);
      onNotify?.({
        tone: "error",
        title: "URL Fetch Blocked or Failed",
        description: message,
      });
    } finally {
      setIsScraping(false);
    }
  };

  const copyTooShort = copy.trim().length < 12;

  return (
    <aside className="lg-surface flex min-w-0 flex-col gap-3.5 rounded-lg p-3.5">
      <div className="flex items-center justify-between border-b border-white/[0.08] pb-2.5">
        <span className="text-xs font-semibold text-[#F4F4F5]">
          Launch Asset
        </span>
        <span className="font-mono text-[10px] uppercase tracking-wider text-[#71717A]">
          Input
        </span>
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-[11px] text-[#71717A]">
          <span>Presets (1-Click Audit)</span>
          <span className="font-mono text-[10px]">
            {FOUNDER_PRESETS.length} Scenarios
          </span>
        </div>

        <div className="space-y-1">
          {FOUNDER_PRESETS.map((preset) => {
            const active = activePresetId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                disabled={isAuditing}
                onClick={() => onSelectPreset(preset)}
                className={`flex w-full items-center justify-between gap-2 rounded-md border px-2.5 py-2 text-left transition-colors disabled:opacity-50 ${
                  active
                    ? "border-white/[0.16] bg-[#18181B] text-[#F4F4F5]"
                    : "border-white/[0.08] bg-[#09090B] text-[#A1A1AA] hover:bg-[#1E1E22] hover:text-[#F4F4F5]"
                }`}
              >
                <div className="min-w-0">
                  <div className="truncate text-xs font-medium text-[#F4F4F5]">
                    {preset.name.split(" — ")[0]}
                  </div>
                  <div className="truncate text-[11px] text-[#71717A]">
                    {preset.tagline}
                  </div>
                </div>
                <span className="shrink-0 font-mono text-[10px] text-[#A1A1AA]">
                  {preset.badge}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-2">
        <div className="grid grid-cols-2 gap-1 rounded-md border border-white/[0.08] bg-[#09090B] p-0.5">
          <button
            type="button"
            onClick={() => setInputMode("copy")}
            className={`flex items-center justify-center gap-1.5 rounded py-1 text-[11px] font-medium transition-colors ${
              inputMode === "copy"
                ? "bg-[#18181B] text-[#F4F4F5]"
                : "text-[#A1A1AA] hover:text-[#F4F4F5]"
            }`}
          >
            <FileText className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>Paste Copy</span>
          </button>
          <button
            type="button"
            onClick={() => setInputMode("url")}
            className={`flex items-center justify-center gap-1.5 rounded py-1 text-[11px] font-medium transition-colors ${
              inputMode === "url"
                ? "bg-[#18181B] text-[#F4F4F5]"
                : "text-[#A1A1AA] hover:text-[#F4F4F5]"
            }`}
          >
            <Globe className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>Live URL</span>
          </button>
        </div>

        {inputMode === "url" ? (
          <div className="space-y-2 rounded-md border border-white/[0.08] bg-[#18181B] p-2.5">
            <label className="block text-[11px] text-[#A1A1AA]">
              Public Staging or Landing URL (SSRF-Safe)
            </label>
            <div className="flex gap-1.5">
              <input
                type="url"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                placeholder="https://your-startup.com"
                className="min-w-0 flex-1 rounded border border-white/[0.08] bg-[#09090B] px-2.5 py-1.5 font-mono text-xs text-[#F4F4F5] placeholder:text-[#71717A] focus:border-white/[0.16] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => void handleFetchUrl()}
                disabled={isScraping || !urlInput.trim()}
                className="flex shrink-0 items-center gap-1.5 rounded bg-[#FAFAFA] px-2.5 py-1.5 text-xs font-medium text-[#09090B] transition-colors hover:bg-zinc-200 disabled:opacity-45"
              >
                {isScraping ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" strokeWidth={1.75} />
                ) : (
                  <Globe className="h-3.5 w-3.5" strokeWidth={1.75} />
                )}
                <span>Fetch</span>
              </button>
            </div>
            <div className="space-y-1">
              <span className="block text-[10px] text-[#71717A]">
                Try a live site
              </span>
              <div className="flex flex-wrap gap-1">
                {SAMPLE_URLS.map((sample) => (
                  <button
                    key={sample.url}
                    type="button"
                    disabled={isScraping}
                    onClick={() => {
                      setUrlInput(sample.url);
                      void handleFetchUrl(sample.url);
                    }}
                    className="rounded border border-white/[0.08] bg-[#09090B] px-2 py-0.5 font-mono text-[10px] text-[#A1A1AA] transition-colors hover:bg-[#1E1E22] hover:text-[#F4F4F5] disabled:opacity-45"
                  >
                    {sample.label}
                  </button>
                ))}
              </div>
            </div>
            {scrapeError && (
              <div className="flex items-start gap-1.5 rounded border border-[#F43F5E]/40 bg-[#F43F5E]/10 p-2 text-[11px] text-[#F43F5E]">
                <AlertCircle
                  className="mt-0.5 h-3.5 w-3.5 shrink-0"
                  strokeWidth={1.75}
                />
                <span className="min-w-0 break-words">{scrapeError}</span>
              </div>
            )}
          </div>
        ) : (
          <div className="overflow-hidden rounded-md border border-white/[0.08] bg-[#18181B]">
            <div className="flex items-center justify-between border-b border-white/[0.08] bg-[#111114] px-2.5 py-1 font-mono text-[10px] text-[#71717A]">
              <span>COPY BUFFER</span>
              <div className="flex items-center gap-2">
                <span className="tabular-nums">
                  {copy.length.toLocaleString()} ch
                </span>
                {copy.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setCopy("");
                      setDomSignals(null);
                      setSourceUrl(undefined);
                    }}
                    className="flex items-center gap-1 text-[#A1A1AA] hover:text-[#F4F4F5]"
                  >
                    <Eraser className="h-3 w-3" strokeWidth={1.75} />
                    <span>Clear</span>
                  </button>
                )}
              </div>
            </div>
            <textarea
              value={copy}
              onChange={(e) => {
                setCopy(e.target.value);
                if (domSignals) setDomSignals(null);
              }}
              rows={7}
              placeholder="Paste landing page headline, consent boxes, ad copy, pricing terms..."
              className="w-full resize-y bg-transparent p-2.5 font-mono text-[11px] leading-relaxed text-[#F4F4F5] placeholder:text-[#71717A] focus:outline-none"
            />
            {sourceUrl && (
              <div className="flex items-center justify-between gap-2 border-t border-white/[0.08] bg-[#111114] px-2.5 py-1 font-mono text-[10px] text-[#38BDF8]">
                <span className="min-w-0 truncate">{sourceUrl}</span>
                {domSignals && (
                  <span className="shrink-0 text-[#A1A1AA]">
                    {domSignals.precheckedCheckboxes.length} checked
                  </span>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      <div className="space-y-1.5">
        <span className="block text-[11px] text-[#71717A]">
          Target Markets
        </span>
        <div className="grid grid-cols-2 gap-1.5">
          {MARKET_OPTIONS.map((opt) => {
            const selected = targetMarkets.includes(opt.id);
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => toggleMarket(opt.id)}
                className={`flex min-w-0 items-center justify-between gap-1.5 rounded-md border px-2.5 py-1.5 text-left transition-colors ${
                  opt.id === "IN" ? "col-span-2" : ""
                } ${
                  selected
                    ? "border-white/[0.16] bg-[#18181B] text-[#F4F4F5]"
                    : "border-white/[0.08] bg-[#09090B] text-[#A1A1AA] hover:bg-[#1E1E22]"
                }`}
              >
                <span className="truncate text-[11px] font-medium">
                  {opt.shortLabel}
                </span>
                <span
                  className={`flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-sm border ${
                    selected
                      ? "border-[#FAFAFA] bg-[#FAFAFA] text-[#09090B]"
                      : "border-white/[0.16]"
                  }`}
                >
                  {selected && <Check className="h-2.5 w-2.5 stroke-[2.5]" />}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-1.5">
        <span className="block text-[11px] text-[#71717A]">
          Regulator Persona
        </span>
        <div className="grid grid-cols-2 gap-1.5">
          {PERSONA_OPTIONS.map((p) => {
            const active = regulatorPersona === p.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => setRegulatorPersona(p.id)}
                className={`rounded-md border px-2.5 py-1.5 text-left text-[11px] font-medium transition-colors ${
                  p.id === "MULTI_REGULATOR" ? "col-span-2" : ""
                } ${
                  active
                    ? "border-white/[0.16] bg-[#18181B] text-[#F4F4F5]"
                    : "border-white/[0.08] bg-[#09090B] text-[#A1A1AA] hover:bg-[#1E1E22]"
                }`}
              >
                {p.label}
              </button>
            );
          })}
        </div>
      </div>

      {copyTooShort && (
        <div className="flex items-center gap-1.5 rounded border border-[#F59E0B]/35 bg-[#F59E0B]/10 px-2.5 py-1.5 text-[11px] text-[#F59E0B]">
          <AlertCircle className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
          <span>Enter at least 12 characters of copy to run audit.</span>
        </div>
      )}

      <button
        type="button"
        disabled={isAuditing || copyTooShort}
        onClick={() => onRunAudit()}
        className="flex h-9 w-full items-center justify-center gap-2 rounded-md bg-[#FAFAFA] px-3 text-xs font-semibold text-[#09090B] transition-colors hover:bg-zinc-200 disabled:cursor-not-allowed disabled:opacity-45"
      >
        {isAuditing ? (
          <>
            <Loader2 className="h-3.5 w-3.5 animate-spin" strokeWidth={1.75} />
            <span>Auditing Copy...</span>
          </>
        ) : (
          <>
            <Play className="h-3.5 w-3.5 fill-current" strokeWidth={1.75} />
            <span>Run Red-Team Audit</span>
          </>
        )}
      </button>

      {deterministicSignals.length > 0 && (
        <div className="space-y-1.5 border-t border-white/[0.08] pt-3">
          <div className="flex items-center justify-between text-[11px]">
            <span className="flex items-center gap-1.5 font-medium text-[#F4F4F5]">
              <Radar className="h-3.5 w-3.5 text-[#F43F5E]" strokeWidth={1.75} />
              <span>Pre-Flight Signals</span>
            </span>
            <span className="font-mono text-[10px] tabular-nums text-[#A1A1AA]">
              0 tokens · {deterministicSignals.length} caught
            </span>
          </div>
          <div className="space-y-1">
            {deterministicSignals.map((sig) => (
              <div
                key={sig.id}
                className="flex items-center justify-between gap-2 rounded border border-white/[0.08] bg-[#09090B] px-2.5 py-1.5 text-[11px]"
              >
                <span className="min-w-0 truncate text-[#F4F4F5]">
                  {sig.label}
                </span>
                <span className="shrink-0 font-mono text-[10px] text-[#F43F5E]">
                  {sig.severity}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </aside>
  );
}
