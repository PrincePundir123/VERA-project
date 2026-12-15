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
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.18 }}
            onClick={(e) => e.stopPropagation()}
            className="studio-panel max-h-[86vh] w-full max-w-2xl overflow-y-auto rounded-2xl p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4 border-b border-white/[0.08] pb-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  {article && (
                    <span className="rounded-full border border-[#38BDF8]/40 bg-[#38BDF8]/10 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#7DD3FC]">
                      [{article.id}]
                    </span>
                  )}
                  <span className="font-mono text-[11px] uppercase tracking-wider text-[#8E8E98]">
                    {article?.jurisdiction ?? activeCase?.regulator}
                  </span>
                </div>
                <h3 className="mt-2 text-lg font-semibold tracking-tight text-[#FAFAFA]">
                  {article
                    ? `${article.regulation} — ${article.article}`
                    : activeCase?.caseName}
                </h3>
                {article && (
                  <p className="mt-0.5 text-xs font-medium text-[#38BDF8]">
                    {article.title}
                  </p>
                )}
              </div>

              <div className="flex items-center gap-2">
                <span className="hidden rounded border border-white/10 bg-white/[0.03] px-1.5 py-0.5 font-mono text-[10px] text-[#71717A] sm:inline">
                  ESC
                </span>
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-lg border border-white/10 bg-white/[0.03] p-1.5 text-[#A1A1AA] transition hover:bg-white/[0.08] hover:text-[#FAFAFA]"
                  aria-label="Close legal citation"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {article && (
              <div className="mt-4 space-y-4 text-xs">
                <div className="studio-subpanel rounded-xl p-4">
                  <div className="mb-1.5 flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#8E8E98]">
                    <BookOpen className="h-3.5 w-3.5 text-[#38BDF8]" />
                    Statutory Provision Summary
                  </div>
                  <p className="leading-relaxed text-[#E4E4E7]">
                    {article.summary}
                  </p>
                  <p className="mt-2 font-mono text-[10.5px] text-[#8E8E98]">
                    Official Citation: {article.officialSourceLabel}
                  </p>
                </div>

                <div className="rounded-xl border border-[#F43F5E]/30 bg-[#F43F5E]/[0.06] p-4">
                  <div className="mb-2 flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#FDA4AF]">
                    <ShieldAlert className="h-3.5 w-3.5 text-[#F43F5E]" />
                    Common Founder Red Flags
                  </div>
                  <ul className="list-disc space-y-1.5 pl-4 text-[#E4E4E7]">
                    {article.redFlags.map((flag, idx) => (
                      <li key={idx}>{flag}</li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl border border-[#10B981]/30 bg-[#10B981]/[0.06] p-4">
                  <div className="mb-1.5 flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#6EE7B7]">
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
              <div className="mt-4 rounded-xl border border-[#F59E0B]/35 bg-[#F59E0B]/[0.06] p-4 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 font-semibold text-[#FDE68A]">
                    <Gavel className="h-3.5 w-3.5 text-[#F59E0B]" />
                    <span>Enforcement Precedent: {activeCase.caseName}</span>
                  </div>
                  <span className="rounded-full border border-[#F59E0B]/40 bg-[#F59E0B]/15 px-2.5 py-0.5 font-mono text-[10.5px] font-semibold text-[#F59E0B]">
                    {activeCase.penalty}
                  </span>
                </div>
                <p className="mt-1 font-mono text-[10.5px] text-[#A1A1AA]">
                  {activeCase.regulator} · {activeCase.year} · Trap:{" "}
                  {activeCase.gtmTrap}
                </p>
                <p className="mt-2.5 leading-relaxed text-[#E4E4E7]">
                  {activeCase.summary}
                </p>
                <p className="mt-2.5 border-t border-[#F59E0B]/20 pt-2.5 text-[#FDE68A]">
                  <span className="font-semibold text-[#F59E0B]">
                    Founder Takeaway:
                  </span>{" "}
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
