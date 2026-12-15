"use client";

import { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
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

  const isOpen = Boolean(article || activeCase);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.16 }}
            onClick={(e) => e.stopPropagation()}
            className="studio-panel max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-xl p-5 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#27272A] pb-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  {article && (
                    <span className="rounded border border-[#38BDF8]/40 bg-[#38BDF8]/10 px-2 py-0.5 font-mono text-xs font-semibold text-[#38BDF8]">
                      [{article.id}]
                    </span>
                  )}
                  <span className="text-xs text-[#A1A1AA]">
                    {article?.jurisdiction ?? activeCase?.regulator}
                  </span>
                </div>
                <h3 className="mt-1.5 text-base font-semibold text-[#FAFAFA]">
                  {article
                    ? `${article.regulation} — ${article.article}`
                    : activeCase?.caseName}
                </h3>
                {article && (
                  <p className="text-xs font-medium text-[#38BDF8]">
                    {article.title}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-[#27272A] bg-[#09090B] p-1.5 text-[#A1A1AA] transition hover:text-[#FAFAFA]"
                aria-label="Close legal citation"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {article && (
              <div className="mt-4 space-y-4 text-xs">
                <div>
                  <div className="mb-1 flex items-center gap-1.5 font-semibold uppercase tracking-wider text-[#A1A1AA]">
                    <BookOpen className="h-3.5 w-3.5 text-[#38BDF8]" />
                    Statutory Provision Summary
                  </div>
                  <p className="leading-relaxed text-[#E4E4E7]">
                    {article.summary}
                  </p>
                  <p className="mt-1.5 font-mono text-[11px] text-[#A1A1AA]">
                    Source: {article.officialSourceLabel}
                  </p>
                </div>

                <div className="rounded-lg border border-[#F43F5E]/30 bg-[#F43F5E]/5 p-3">
                  <div className="mb-1.5 flex items-center gap-1.5 font-semibold text-[#FDA4AF]">
                    <ShieldAlert className="h-3.5 w-3.5 text-[#F43F5E]" />
                    Common Founder Red Flags
                  </div>
                  <ul className="list-disc space-y-1 pl-4 text-[#E4E4E7]">
                    {article.redFlags.map((flag, idx) => (
                      <li key={idx}>{flag}</li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-lg border border-[#10B981]/30 bg-[#10B981]/5 p-3">
                  <div className="mb-1 flex items-center gap-1.5 font-semibold text-[#6EE7B7]">
                    <CheckSquare className="h-3.5 w-3.5 text-[#10B981]" />
                    Founder Compliance Checklist
                  </div>
                  <p className="leading-relaxed text-[#E4E4E7]">
                    {article.founderChecklist}
                  </p>
                </div>
              </div>
            )}

            {activeCase && (
              <div className="mt-4 rounded-lg border border-[#F59E0B]/35 bg-[#F59E0B]/5 p-3.5 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 font-semibold text-[#FCD34D]">
                    <Gavel className="h-3.5 w-3.5 text-[#F59E0B]" />
                    <span>Enforcement Precedent: {activeCase.caseName}</span>
                  </div>
                  <span className="rounded border border-[#F59E0B]/40 bg-[#F59E0B]/15 px-2 py-0.5 font-mono text-[11px] font-semibold text-[#F59E0B]">
                    {activeCase.penalty}
                  </span>
                </div>
                <p className="mt-1 font-mono text-[10px] text-[#A1A1AA]">
                  {activeCase.regulator} · {activeCase.year} · Trap:{" "}
                  {activeCase.gtmTrap}
                </p>
                <p className="mt-2 leading-relaxed text-[#E4E4E7]">
                  {activeCase.summary}
                </p>
                <p className="mt-2 border-t border-[#F59E0B]/20 pt-2 text-[#FCD34D]">
                  <span className="font-semibold">Founder Takeaway:</span>{" "}
                  {activeCase.founderTakeaway}
                </p>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
