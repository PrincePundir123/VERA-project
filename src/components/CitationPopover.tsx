"use client";

import { useEffect } from "react";
import { BookOpen, CheckSquare, Gavel, ShieldAlert, X } from "lucide-react";
import { getArticleById, getCasesForArticle } from "@/data/corpus-loader";
import type { EnforcementCase, LegalArticle } from "@/types/launchgate";

interface CitationPopoverProps {
  articleId: string | null;
  precedentCase?: EnforcementCase | null;
  onClose: () => void;
}

export function CitationPopover({
  articleId,
  precedentCase,
  onClose,
}: CitationPopoverProps) {
  const article: LegalArticle | undefined = articleId
    ? getArticleById(articleId)
    : undefined;
  const linkedCases = article ? getCasesForArticle(article.id) : [];
  const activeCase = precedentCase ?? linkedCases[0];

  useEffect(() => {
    if (!articleId && !precedentCase) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [articleId, precedentCase, onClose]);

  if (!article && !activeCase) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-lg border border-white/[0.16] bg-[#111114] p-5 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-4 border-b border-white/[0.08] pb-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              {article && (
                <span className="rounded border border-[#38BDF8]/35 bg-[#38BDF8]/10 px-2 py-0.5 font-mono text-[11px] font-medium text-[#38BDF8]">
                  [{article.id}]
                </span>
              )}
              <span className="font-mono text-[11px] text-[#71717A]">
                {article?.jurisdiction ?? activeCase?.regulator}
              </span>
            </div>
            <h3 className="mt-1.5 text-sm font-semibold text-[#F4F4F5]">
              {article
                ? `${article.regulation} — ${article.article}`
                : activeCase?.caseName}
            </h3>
            {article && (
              <p className="mt-0.5 text-xs text-[#A1A1AA]">{article.title}</p>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <span className="hidden rounded border border-white/[0.08] bg-[#18181B] px-1.5 py-0.5 font-mono text-[10px] text-[#71717A] sm:inline">
              ESC
            </span>
            <button
              type="button"
              onClick={onClose}
              className="rounded border border-white/[0.08] bg-[#18181B] p-1 text-[#A1A1AA] transition-colors hover:text-[#F4F4F5]"
              aria-label="Close citation"
            >
              <X className="h-4 w-4" strokeWidth={1.75} />
            </button>
          </div>
        </div>

        {article && (
          <div className="mt-4 space-y-3 text-xs">
            <div className="rounded-md border border-white/[0.08] bg-[#18181B] p-3.5">
              <div className="mb-1 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-[#A1A1AA]">
                <BookOpen className="h-3.5 w-3.5 text-[#38BDF8]" strokeWidth={1.75} />
                <span>Statutory Summary</span>
              </div>
              <p className="leading-relaxed text-[#F4F4F5]">
                {article.summary}
              </p>
              <p className="mt-1.5 font-mono text-[10px] text-[#71717A]">
                {article.officialSourceLabel}
              </p>
            </div>

            <div className="rounded-md border border-[#F43F5E]/30 bg-[#F43F5E]/[0.05] p-3.5">
              <div className="mb-1.5 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-[#F43F5E]">
                <ShieldAlert className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span>Red Flags</span>
              </div>
              <ul className="list-disc space-y-1 pl-4 text-[#F4F4F5]">
                {article.redFlags.map((flag, idx) => (
                  <li key={idx}>{flag}</li>
                ))}
              </ul>
            </div>

            <div className="rounded-md border border-[#10B981]/30 bg-[#10B981]/[0.05] p-3.5">
              <div className="mb-1 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-[#10B981]">
                <CheckSquare className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span>Founder Checklist</span>
              </div>
              <p className="leading-relaxed text-[#F4F4F5]">
                {article.founderChecklist}
              </p>
            </div>
          </div>
        )}

        {activeCase && (
          <div className="mt-3 rounded-md border border-[#F59E0B]/30 bg-[#F59E0B]/[0.05] p-3.5 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 font-semibold text-[#F4F4F5]">
                <Gavel className="h-3.5 w-3.5 text-[#F59E0B]" strokeWidth={1.75} />
                <span>{activeCase.caseName}</span>
              </div>
              <span className="rounded border border-[#F59E0B]/40 bg-[#F59E0B]/10 px-2 py-0.5 font-mono text-[10px] text-[#F59E0B]">
                {activeCase.penalty}
              </span>
            </div>
            <p className="mt-1 font-mono text-[10px] text-[#A1A1AA]">
              {activeCase.regulator} · {activeCase.year} · {activeCase.gtmTrap}
            </p>
            <p className="mt-2 leading-relaxed text-[#F4F4F5]">
              {activeCase.summary}
            </p>
            <p className="mt-2 border-t border-white/[0.08] pt-2 text-[#A1A1AA]">
              <span className="font-medium text-[#F59E0B]">Takeaway:</span>{" "}
              {activeCase.founderTakeaway}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
