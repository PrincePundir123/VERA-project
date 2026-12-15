"use client";

import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, CheckCircle2, Info, ShieldAlert, X } from "lucide-react";

export interface ToastItem {
  id: string;
  tone: "verified" | "warning" | "error" | "info";
  title: string;
  description: string;
}

interface ToastStackProps {
  toasts: ToastItem[];
  onDismiss: (id: string) => void;
}

export function ToastStack({ toasts, onDismiss }: ToastStackProps) {
  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-4 bottom-4 z-50 flex flex-col gap-2 sm:inset-x-auto sm:right-4 sm:w-full sm:max-w-sm"
    >
      <AnimatePresence>
        {toasts.map((toast) => {
          const borderClass =
            toast.tone === "verified"
              ? "border-emerald-400/40"
              : toast.tone === "warning"
                ? "border-amber-400/40"
                : toast.tone === "error"
                  ? "border-rose-400/40"
                  : "border-white/10";

          const icon =
            toast.tone === "verified" ? (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
            ) : toast.tone === "warning" ? (
              <AlertTriangle className="h-4 w-4 shrink-0 text-amber-400" />
            ) : toast.tone === "error" ? (
              <ShieldAlert className="h-4 w-4 shrink-0 text-rose-400" />
            ) : (
              <Info className="h-4 w-4 shrink-0 text-[#A1A1AA]" />
            );

          return (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.98 }}
              transition={{ duration: 0.18 }}
              className={`pointer-events-auto rounded-xl border ${borderClass} bg-[#0C0C0E]/95 p-3.5 shadow-2xl backdrop-blur-xl`}
            >
              <div className="flex items-start gap-2.5">
                <div className="mt-0.5">{icon}</div>
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-semibold text-[#FAFAFA]">
                    {toast.title}
                  </div>
                  <p className="mt-0.5 break-words text-[11px] leading-relaxed text-[#A1A1AA]">
                    {toast.description}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onDismiss(toast.id)}
                  className="rounded p-0.5 text-[#A1A1AA] transition hover:text-[#FAFAFA]"
                  aria-label="Dismiss notification"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
