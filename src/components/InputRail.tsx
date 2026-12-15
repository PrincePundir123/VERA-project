"use client";

import { useState } from "react";
import {
  AlertCircle,
  Check,
  FileText,
  Globe,
  Loader2,
  Play,
  Radar,
  Sparkles,
} from "lucide-react";
import { FOUNDER_PRESETS, MARKET_OPTIONS } from "@/data/founder-presets";
import type {
  DeterministicSignal,
  DomSignals,
  FounderPreset,
  MarketId,
  ScrapeResult,
} from "@/types/launchgate";

interface InputRailProps {
  copy: string;
  setCopy: (value: string) => void;
  targetMarkets: MarketId[];
  setTargetMarkets: (markets: MarketId[]) => void;
  activePresetId: string | null;
  onSelectPreset: (preset: FounderPreset) => void;
  onRunAudit: (override?: {
    copy?: string;
    targetMarkets?: MarketId[];
    sourceUrl?: string;
    domSignals?: DomSignals;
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
  activePresetId,
  onSelectPreset,
  onRunAudit,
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
      if (targetMarkets.length === 1) return; // Require at least 1 market
      setTargetMarkets(targetMarkets.filter((m) => m !== id));
    } else {
      setTargetMarkets([...targetMarkets, id]);
    }
  };

  const handleFetchUrl = async () => {
    if (!urlInput.trim()) return;
    setIsScraping(true);
    setScrapeError(null);

    try {
      const normalized = /^https?:\/\//i.test(urlInput.trim())
        ? urlInput.trim()
        : `https://${urlInput.trim()}`;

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
    } catch (err) {
      setScrapeError(
        err instanceof Error
          ? err.message
          : "URL scrape failed. Paste raw copy instead.",
      );
    } finally {
      setIsScraping(false);
    }
  };

  return (
    <aside className="studio-panel flex flex-col gap-4 rounded-xl p-4">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-[#27272A] pb-3">
        <div>
          <h2 className="text-sm font-semibold text-[#FAFAFA]">
            1. Launch Asset & Markets
          </h2>
          <p className="text-[11px] text-[#A1A1AA]">
            One-click demo presets, live URL, or raw GTM copy
          </p>
        </div>
        <span className="rounded border border-[#27272A] bg-[#09090B] px-2 py-0.5 font-mono text-[10px] text-[#A1A1AA]">
          PRE-LAUNCH
        </span>
      </div>

      {/* 3 One-Click Founder Presets */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-medium uppercase tracking-wider text-[#A1A1AA]">
            One-Click Founder Presets
          </span>
          <span className="flex items-center gap-1 text-[10px] text-[#38BDF8]">
            <Sparkles className="h-3 w-3" /> Auto-runs audit
          </span>
        </div>

        <div className="space-y-1.5">
          {FOUNDER_PRESETS.map((preset) => {
            const active = activePresetId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                disabled={isAuditing}
                onClick={() => onSelectPreset(preset)}
                className={`w-full rounded-lg border p-2.5 text-left transition ${
                  active
                    ? "border-[#38BDF8]/60 bg-[#38BDF8]/10"
                    : "border-[#27272A] bg-[#0C0C0F] hover:border-[#3F3F46]"
                } disabled:opacity-60`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#FAFAFA]">
                    {preset.name.split(" — ")[0]}
                  </span>
                  <span className="rounded border border-[#27272A] bg-[#111114] px-1.5 py-0.5 font-mono text-[10px] text-[#A1A1AA]">
                    {preset.badge}
                  </span>
                </div>
                <p className="mt-0.5 text-[11px] text-[#A1A1AA]">
                  {preset.tagline}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Input Mode Switcher */}
      <div className="space-y-2">
        <div className="grid grid-cols-2 gap-1 rounded-lg border border-[#27272A] bg-[#09090B] p-1">
          <button
            type="button"
            onClick={() => setInputMode("copy")}
            className={`flex items-center justify-center gap-1.5 rounded-md py-1.5 text-xs font-medium transition ${
              inputMode === "copy"
                ? "bg-[#111114] text-[#FAFAFA] shadow-sm"
                : "text-[#A1A1AA] hover:text-[#FAFAFA]"
            }`}
          >
            <FileText className="h-3.5 w-3.5" />
            <span>Paste Copy</span>
          </button>
          <button
            type="button"
            onClick={() => setInputMode("url")}
            className={`flex items-center justify-center gap-1.5 rounded-md py-1.5 text-xs font-medium transition ${
              inputMode === "url"
                ? "bg-[#111114] text-[#FAFAFA] shadow-sm"
                : "text-[#A1A1AA] hover:text-[#FAFAFA]"
            }`}
          >
            <Globe className="h-3.5 w-3.5" />
            <span>Live URL</span>
          </button>
        </div>

        {inputMode === "url" ? (
          <div className="space-y-2 rounded-lg border border-[#27272A] bg-[#0C0C0F] p-3">
            <label className="block text-[11px] text-[#A1A1AA]">
              Public Staging or Landing Page URL (SSRF-Protected)
            </label>
            <div className="flex gap-2">
              <input
                type="url"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                placeholder="https://your-startup.com/pricing"
                className="w-full rounded-md border border-[#27272A] bg-[#09090B] px-2.5 py-1.5 font-mono text-xs text-[#FAFAFA] placeholder:text-[#52525B] focus:border-[#38BDF8] focus:outline-none"
              />
              <button
                type="button"
                onClick={handleFetchUrl}
                disabled={isScraping || !urlInput.trim()}
                className="flex shrink-0 items-center gap-1 rounded-md bg-[#38BDF8] px-3 py-1.5 text-xs font-semibold text-[#09090B] transition hover:bg-[#7DD3FC] disabled:opacity-50"
              >
                {isScraping ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Globe className="h-3.5 w-3.5" />
                )}
                <span>Fetch</span>
              </button>
            </div>
            {scrapeError && (
              <div className="flex items-start gap-1.5 rounded border border-[#F43F5E]/40 bg-[#F43F5E]/10 p-2 text-[11px] text-[#FDA4AF]">
                <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#F43F5E]" />
                <span>{scrapeError}</span>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[11px] text-[#A1A1AA]">
              <span>Landing Page / Ad / Pricing Copy</span>
              <span className="font-mono text-[10px]">
                {copy.length.toLocaleString()} chars
              </span>
            </div>
            <textarea
              value={copy}
              onChange={(e) => {
                setCopy(e.target.value);
                if (domSignals) setDomSignals(null);
              }}
              rows={9}
              placeholder="Paste your landing page headline, signup checkboxes, Meta ad copy, pricing terms, or footer clauses..."
              className="w-full resize-y rounded-lg border border-[#27272A] bg-[#09090B] p-3 font-mono text-[11.5px] leading-relaxed text-[#FAFAFA] placeholder:text-[#52525B] focus:border-[#38BDF8] focus:outline-none"
            />
            {sourceUrl && (
              <div className="flex items-center justify-between rounded border border-[#27272A] bg-[#0C0C0F] px-2.5 py-1 font-mono text-[10px] text-[#38BDF8]">
                <span className="truncate">Fetched: {sourceUrl}</span>
                {domSignals && (
                  <span className="shrink-0 text-[#A1A1AA]">
                    {domSignals.precheckedCheckboxes.length} prechecked DOM
                  </span>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Target Markets */}
      <div className="space-y-2">
        <span className="text-[11px] font-medium uppercase tracking-wider text-[#A1A1AA]">
          Target Launch Markets
        </span>
        <div className="grid grid-cols-1 gap-1.5">
          {MARKET_OPTIONS.map((opt) => {
            const selected = targetMarkets.includes(opt.id);
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => toggleMarket(opt.id)}
                className={`flex items-center justify-between rounded-lg border px-2.5 py-2 text-left transition ${
                  selected
                    ? "border-[#38BDF8]/50 bg-[#38BDF8]/10 text-[#FAFAFA]"
                    : "border-[#27272A] bg-[#0C0C0F] text-[#A1A1AA] hover:border-[#3F3F46]"
                }`}
              >
                <div>
                  <div className="text-xs font-medium">{opt.shortLabel}</div>
                  <div className="text-[10px] text-[#A1A1AA]">
                    {opt.frameworks}
                  </div>
                </div>
                <span
                  className={`flex h-4 w-4 items-center justify-center rounded border ${
                    selected
                      ? "border-[#38BDF8] bg-[#38BDF8] text-[#09090B]"
                      : "border-[#3F3F46]"
                  }`}
                >
                  {selected && <Check className="h-3 w-3 stroke-[3]" />}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Run Audit CTA */}
      <button
        type="button"
        disabled={isAuditing || copy.trim().length < 12}
        onClick={() => onRunAudit()}
        className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#FAFAFA] px-4 py-2.5 text-xs font-semibold text-[#09090B] transition hover:bg-[#E4E4E7] disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isAuditing ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>Red-Teaming Against 35 Statutes...</span>
          </>
        ) : (
          <>
            <Play className="h-3.5 w-3.5 fill-current" />
            <span>Run Red-Team Audit</span>
          </>
        )}
      </button>

      {/* Deterministic Pre-Flight Summary */}
      {deterministicSignals.length > 0 && (
        <div className="space-y-2 border-t border-[#27272A] pt-3">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-[11px] font-medium text-[#FAFAFA]">
              <Radar className="h-3.5 w-3.5 text-[#F43F5E]" />
              Pre-Flight Signals (0 tokens)
            </span>
            <span className="font-mono text-[10px] text-[#F43F5E]">
              {deterministicSignals.length} triggered
            </span>
          </div>
          <div className="space-y-1.5">
            {deterministicSignals.map((sig) => (
              <div
                key={sig.id}
                className="rounded-md border border-[#27272A] bg-[#09090B] px-2.5 py-1.5 text-[11px]"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-medium text-[#FAFAFA]">{sig.label}</span>
                  <span className="font-mono text-[10px] text-[#F43F5E]">
                    {sig.severity}
                  </span>
                </div>
                <div className="mt-0.5 font-mono text-[10px] text-[#38BDF8]">
                  {sig.suggestedArticleIds.join(" · ")}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </aside>
  );
}
