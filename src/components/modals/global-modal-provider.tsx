"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { AnimatePresence, motion } from "motion/react";
import { X } from "lucide-react";
import { AuthCard } from "@/components/auth/auth-card";
import { AFFILIATION_DISCLAIMER } from "@/lib/legal/constants";
import { DRAWER, SETTLE } from "@/lib/motion";
import { AccountBillingContent } from "./account-billing-content";
import type { GlobalModalId } from "./types";

interface GlobalModalContextValue {
  activeModal: GlobalModalId | null;
  openModal: (id: GlobalModalId) => void;
  closeModal: () => void;
}

const GlobalModalContext = createContext<GlobalModalContextValue | null>(null);

export function GlobalModalProvider({ children }: { children: ReactNode }) {
  const [activeModal, setActiveModal] = useState<GlobalModalId | null>(null);

  const openModal = useCallback((id: GlobalModalId) => {
    setActiveModal(id);
  }, []);

  const closeModal = useCallback(() => {
    setActiveModal(null);
  }, []);

  const value = useMemo<GlobalModalContextValue>(
    () => ({ activeModal, openModal, closeModal }),
    [activeModal, openModal, closeModal]
  );

  return (
    <GlobalModalContext.Provider value={value}>
      {children}

      <Dialog.Root
        open={activeModal === "account"}
        onOpenChange={(open) => {
          if (!open) closeModal();
        }}
      >
        <AnimatePresence>
          {activeModal === "account" && (
            <Dialog.Portal forceMount>
              <Dialog.Overlay asChild>
                <motion.div
                  key="account-modal-backdrop"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={SETTLE}
                  onClick={closeModal}
                  className="fixed inset-0 z-[55] cursor-pointer bg-black/75"
                />
              </Dialog.Overlay>

              <div
                onClick={(e) => {
                  if (e.target === e.currentTarget) closeModal();
                }}
                className="fixed inset-0 z-[55] flex cursor-pointer items-center justify-center p-3 sm:p-6"
              >
                <Dialog.Content
                  asChild
                  onPointerDownOutside={() => closeModal()}
                >
                  <motion.div
                    key="account-modal-panel"
                    initial={{ opacity: 0, scale: 0.97, y: 8 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.98, y: 4 }}
                    transition={DRAWER}
                    className="pointer-events-auto flex max-h-[88dvh] w-full max-w-4xl cursor-default flex-col overflow-hidden rounded-2xl border border-ink/[0.1] bg-card shadow-[0_32px_90px_rgba(0,0,0,0.65)] focus:outline-none"
                  >
                    <Dialog.Title className="sr-only">
                      Account & Billing
                    </Dialog.Title>
                    <Dialog.Description className="sr-only">
                      Manage subscription plans, offline sync, data export, and account settings.
                    </Dialog.Description>

                    <div className="flex shrink-0 items-center justify-between gap-2 border-b border-ink/[0.08] bg-card/95 px-3 py-2.5 sm:px-6 sm:py-3">
                      <p className="px-1 text-sm font-medium text-ink-primary">
                        Account & Billing
                      </p>
                      <Dialog.Close asChild>
                        <button
                          type="button"
                          aria-label="Close modal"
                          className="inline-flex h-10 w-10 min-h-[40px] min-w-[40px] shrink-0 items-center justify-center rounded-lg border border-ink/[0.1] bg-canvas text-ink-secondary transition-colors duration-150 hover:border-ink/25 hover:text-ink-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-cyan"
                        >
                          <X className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                        </button>
                      </Dialog.Close>
                    </div>

                    <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5 sm:px-6 sm:py-6">
                      <AccountBillingContent
                        inModal
                        onDeleted={closeModal}
                      />
                    </div>

                    <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-t border-ink/[0.08] bg-card/95 px-5 py-3 text-xs text-ink-muted sm:px-6">
                      <span className="min-w-0 truncate">{AFFILIATION_DISCLAIMER}</span>
                      <Dialog.Close asChild>
                        <button
                          type="button"
                          className="btn-secondary min-h-[38px] px-4 py-1.5 text-xs font-semibold"
                        >
                          Done
                        </button>
                      </Dialog.Close>
                    </div>
                  </motion.div>
                </Dialog.Content>
              </div>
            </Dialog.Portal>
          )}
        </AnimatePresence>
      </Dialog.Root>

      <Dialog.Root
        open={activeModal === "signin"}
        onOpenChange={(open) => {
          if (!open) closeModal();
        }}
      >
        <AnimatePresence>
          {activeModal === "signin" && (
            <Dialog.Portal forceMount>
              <Dialog.Overlay asChild>
                <motion.div
                  key="signin-modal-backdrop"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={SETTLE}
                  onClick={closeModal}
                  className="fixed inset-0 z-[55] cursor-pointer bg-black/70"
                />
              </Dialog.Overlay>

              <div
                onClick={(e) => {
                  if (e.target === e.currentTarget) closeModal();
                }}
                className="fixed inset-0 z-[55] flex cursor-pointer items-center justify-center p-3 sm:p-6"
              >
                <Dialog.Content asChild onPointerDownOutside={() => closeModal()}>
                  <motion.div
                    key="signin-modal-panel"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 6 }}
                    transition={DRAWER}
                    className="pointer-events-auto flex max-h-[88dvh] w-full max-w-md cursor-default flex-col overflow-hidden rounded-2xl border border-ink/[0.1] bg-card focus:outline-none"
                  >
                    <Dialog.Title className="sr-only">Sign in</Dialog.Title>
                    <Dialog.Description className="sr-only">
                      Sign in to sync jurisdiction rules, review queue, and drawings.
                    </Dialog.Description>
                    <div className="flex shrink-0 items-center justify-between gap-2 border-b border-ink/[0.08] px-4 py-3">
                      <p className="text-sm font-medium text-ink-primary">Sign in</p>
                      <Dialog.Close asChild>
                        <button
                          type="button"
                          aria-label="Close sign in"
                          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-ink/[0.1] text-ink-secondary hover:text-ink-primary"
                        >
                          <X className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                        </button>
                      </Dialog.Close>
                    </div>
                    <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4">
                      <AuthCard compact primarySubmit />
                    </div>
                  </motion.div>
                </Dialog.Content>
              </div>
            </Dialog.Portal>
          )}
        </AnimatePresence>
      </Dialog.Root>
    </GlobalModalContext.Provider>
  );
}

export function useGlobalModal(): GlobalModalContextValue {
  const ctx = useContext(GlobalModalContext);
  if (!ctx) {
    throw new Error("useGlobalModal must be used inside GlobalModalProvider");
  }
  return ctx;
}
