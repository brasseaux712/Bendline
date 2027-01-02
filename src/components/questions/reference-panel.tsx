"use client";

import { AnimatePresence, motion } from "motion/react";
import { DRAWER, SETTLE } from "@/lib/motion";

export function ReferencePanel({
  open,
  codeRef,
  editionLabel,
  note,
  onClose,
}: {
  open: boolean;
  codeRef: string;
  editionLabel: string;
  note?: string | null;
  onClose: () => void;
}) {
  return (
    <AnimatePresence>
      {open ? (
        <>
          <motion.button
            key="reference-panel-backdrop"
            type="button"
            aria-label="Close reference"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={SETTLE}
            className="fixed inset-0 z-40 bg-black/35"
            onClick={onClose}
          />
          <motion.aside
            key="reference-panel"
            role="dialog"
            aria-label="Item reference"
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 12 }}
            transition={DRAWER}
            className="fixed inset-y-0 right-0 z-50 w-full max-w-sm border-l border-line-strong bg-canvas px-5 py-5"
          >
            <div className="flex items-start justify-between gap-3">
              <h2 className="text-sm font-semibold text-ink-primary">Reference</h2>
              <button
                type="button"
                onClick={onClose}
                className="inline-flex min-h-[44px] items-center text-sm text-ink-secondary hover:text-ink-primary"
              >
                Close
              </button>
            </div>
            <dl className="mt-5 space-y-4 text-sm">
              <div>
                <dt className="text-caption text-ink-muted">Edition</dt>
                <dd className="mt-1 font-mono text-xs text-ink-primary">{editionLabel}</dd>
              </div>
              <div>
                <dt className="text-caption text-ink-muted">Code pointer</dt>
                <dd className="mt-1 font-mono text-xs text-ink-primary">{codeRef}</dd>
              </div>
            </dl>
            {note ? (
              <p className="mt-5 max-w-[42ch] text-sm leading-relaxed text-ink-secondary">
                {note}
              </p>
            ) : null}
            <p className="mt-6 text-caption text-ink-muted">
              Verify against your adopted code. Not legal advice.
            </p>
          </motion.aside>
        </>
      ) : null}
    </AnimatePresence>
  );
}
