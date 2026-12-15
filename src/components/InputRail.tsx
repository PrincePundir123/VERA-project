"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  AlertCircle,
  ArrowRight,
  Check,
  FileText,
  Globe,
  Loader2,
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
      if (targetMarkets.length === 1) return;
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
    <aside className="studio-panel flex flex-col gap-4 rounded-2xl p-4">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-white/[0.07] pb-3">
        <div>
          <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#38BDF8]">
            01 · Ingestion
          </span>
          <h2 className="mt-0.5 text-sm font-semibold text-[#FAFAFA]">
            Launch Asset & Markets
          </h2>
        </div>
        <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-[#A1A1AA]">
          Pre-Launch
        </span>
      </div>

      {/* 3 One-Click Founder Presets */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-[#8E8E98]">
            One-Click Founder Presets
          </span>
          <span className="flex items-center gap-1 font-mono text-[10px] text-[#38BDF8]">
            <Sparkles className="h-3 w-3" /> Instant Audit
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
                className={`group relative w-full overflow-hidden rounded-xl border p-2.5 pl-3.5 text-left transition-all ${
                  active
                    ? "border-[#38BDF8]/50 bg-[#38BDF8]/[0.08] shadow-[0_0_24px_-12px_rgba(56,189,248,0.6)]"
                    : "border-white/[0.07] bg-[#09090C]/80 hover:border-white/15 hover:bg-white/[0.03]"
                } disabled:opacity-60`}
              >
                <span
                  className={`absolute inset-y-0 left-0 w-0.5 transition-colors ${
                    active
                      ? "bg-[#38BDF8]"
                      : "bg-transparent group-hover:bg-white/25"
                  }`}
                />
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#FAFAFA]">
                    {preset.name.split(" — ")[0]}
                  </span>
                  <span className="rounded-full border border-white/10 bg-white/[0.04] px-2 py-0.5 font-mono text-[9.5px] text-[#A1A1AA]">
                    {preset.badge}
                  </span>
                </div>
                <p className="mt-0.5 text-[11px] text-[#8E8E98]">
                  {preset.tagline}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Input Mode Switcher with layoutId pill */}
      <div className="space-y-2">
        <div className="relative grid grid-cols-2 gap-1 rounded-xl border border-white/[0.08] bg-[#07070A] p-1">
          {(["copy", "url"] as const).map((mode) => {
            const isSelected = inputMode === mode;
            return (
              <button
                key={mode}
                type="button"
                onClick={() => setInputMode(mode)}
                className={`relative z-10 flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-medium transition-colors ${
                  isSelected
                    ? "text-[#FAFAFA]"
                    : "text-[#8E8E98] hover:text-[#D4D4D8]"
                }`}
              >
                {isSelected && (
                  <motion.span
                    layoutId="inputModePill"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    className="absolute inset-0 -z-10 rounded-lg border border-white/10 bg-[#15151B]"
                  />
                )}
                {mode === "copy" ? (
                  <>
                    <FileText className="h-3.5 w-3.5" />
                    <span>Paste Copy</span>
                  </>
                ) : (
                  <>
                    <Globe className="h-3.5 w-3.5" />
                    <span>Live URL</span>
                  </>
                )}
              </button>
            );
          })}
        </div>

        {inputMode === "url" ? (
          <div className="studio-subpanel space-y-2.5 rounded-xl p-3">
            <label className="block font-mono text-[10px] uppercase tracking-wider text-[#8E8E98]">
              Public Staging or Landing URL (SSRF-Hardened)
            </label>
            <div className="flex gap-2">
              <input
                type="url"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                placeholder="https://your-startup.com/pricing"
                className="w-full rounded-lg border border-white/10 bg-[#060608] px-2.5 py-2 font-mono text-xs text-[#FAFAFA] placeholder:text-[#52525B] focus:border-[#38BDF8] focus:outline-none"
              />
              <button
                type="button"
                onClick={handleFetchUrl}
                disabled={isScraping || !urlInput.trim()}
                className="flex shrink-0 items-center gap-1.5 rounded-lg bg-[#38BDF8] px-3 py-2 text-xs font-semibold text-[#060608] transition hover:bg-[#7DD3FC] disabled:opacity-50"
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
              <div className="flex items-start gap-1.5 rounded-lg border border-[#F43F5E]/40 bg-[#F43F5E]/10 p-2.5 text-[11px] text-[#FDA4AF]">
                <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#F43F5E]" />
                <span>{scrapeError}</span>
              </div>
            )}
          </div>
        ) : (
          <div className="overflow-hidden rounded-xl border border-white/[0.08] bg-[#07070A]">
            <div className="flex items-center justify-between border-b border-white/[0.06] bg-white/[0.02] px-3 py-1.5 font-mono text-[10px] text-[#8E8E98]">
              <span>LAUNCH COPY BUFFER</span>
              <span className="tabular-nums">
                {copy.length.toLocaleString()} chars
              </span>
            </div>
            <textarea
              value={copy}
              onChange={(e) => {
                setCopy(e.target.value);
                if (domSignals) setDomSignals(null);
              }}
              rows={8}
              placeholder="Paste your landing page headline, signup checkboxes, Meta ad copy, pricing terms, or footer clauses..."
              className="w-full resize-y bg-transparent p-3 font-mono text-[11.5px] leading-relaxed text-[#E4E4E7] placeholder:text-[#52525B] focus:outline-none"
            />
            {sourceUrl && (
              <div className="flex items-center justify-between border-t border-white/[0.06] bg-[#38BDF8]/[0.05] px-3 py-1.5 font-mono text-[10px] text-[#38BDF8]">
                <span className="truncate">Source: {sourceUrl}</span>
                {domSignals && (
                  <span className="shrink-0 text-[#A1A1AA]">
                    {domSignals.precheckedCheckboxes.length} checked DOM
                  </span>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Target Markets (2x2 sleek selector grid) */}
      <div className="space-y-2">
        <span className="font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-[#8E8E98]">
          Target Launch Jurisdictions
        </span>
        <div className="grid grid-cols-2 gap-1.5">
          {MARKET_OPTIONS.map((opt) => {
            const selected = targetMarkets.includes(opt.id);
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => toggleMarket(opt.id)}
                className={`flex items-start justify-between gap-1.5 rounded-xl border p-2.5 text-left transition ${
                  selected
                    ? "border-[#38BDF8]/50 bg-[#38BDF8]/[0.09] text-[#FAFAFA]"
                    : "border-white/[0.07] bg-[#09090C]/70 text-[#8E8E98] hover:border-white/15 hover:text-[#D4D4D8]"
                }`}
              >
                <div className="min-w-0">
                  <div className="truncate text-[11px] font-semibold">
                    {opt.shortLabel}
                  </div>
                  <div className="mt-0.5 truncate text-[9.5px] text-[#71717A]">
                    {opt.frameworks}
                  </div>
                </div>
                <span
                  className={`mt-0.5 flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded border ${
                    selected
                      ? "border-[#38BDF8] bg-[#38BDF8] text-[#060608]"
                      : "border-white/20"
                  }`}
                >
                  {selected && <Check className="h-2.5 w-2.5 stroke-[3]" />}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Run Audit Primary CTA */}
      <button
        type="button"
        disabled={isAuditing || copy.trim().length < 12}
        onClick={() => onRunAudit()}
        className="group flex w-full items-center justify-center gap-2 rounded-xl bg-[#FAFAFA] px-4 py-3 text-xs font-semibold text-[#060608] shadow-[0_0_32px_-8px_rgba(255,255,255,0.45)] transition hover:bg-[#E4E4E7] disabled:cursor-not-allowed disabled:opacity-45"
      >
        {isAuditing ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>Simulating Regulator Attack...</span>
          </>
        ) : (
          <>
            <span>Run Red-Team Audit</span>
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
          </>
        )}
      </button>

      {/* Deterministic Pre-Flight Summary */}
      {deterministicSignals.length > 0 && (
        <div className="space-y-2 border-t border-white/[0.07] pt-3">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#FAFAFA]">
              <Radar className="h-3.5 w-3.5 text-[#F43F5E]" />
              Zero-Token Pre-Flight
            </span>
            <span className="rounded-full bg-[#F43F5E]/15 px-2 py-0.5 font-mono text-[10px] font-semibold text-[#FDA4AF]">
              {deterministicSignals.length} caught
            </span>
          </div>
          <div className="space-y-1.5">
            {deterministicSignals.map((sig) => (
              <div
                key={sig.id}
                className="studio-subpanel rounded-lg px-2.5 py-2 text-[11px]"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-medium text-[#FAFAFA]">{sig.label}</span>
                  <span className="font-mono text-[9.5px] font-semibold text-[#F43F5E]">
                    {sig.severity}
                  </span>
                </div>
                <div className="mt-1 font-mono text-[10px] text-[#38BDF8]">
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
