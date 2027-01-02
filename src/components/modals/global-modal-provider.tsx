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
                  className="fixed inset-0 z-[55] cursor-pointer bg-black/70"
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
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 4 }}
                    transition={DRAWER}
                    className="pointer-events-auto flex max-h-[88dvh] w-full max-w-3xl cursor-default flex-col overflow-hidden rounded-xl border border-line-subtle bg-card focus:outline-none"
                  >
                    <Dialog.Title className="sr-only">
                      Account & Billing
                    </Dialog.Title>
                    <Dialog.Description className="sr-only">
                      Manage subscription plans, offline sync, data export, and account settings.
                    </Dialog.Description>

                    <div className="flex shrink-0 items-center justify-between gap-2 border-b border-line-subtle px-5 py-3">
                      <p className="text-sm font-medium text-ink-primary">
                        Account & Billing
                      </p>
                      <Dialog.Close asChild>
                        <button
                          type="button"
                          aria-label="Close modal"
                          className="inline-flex h-10 w-10 min-h-[40px] min-w-[40px] shrink-0 items-center justify-center rounded-md text-ink-secondary transition-colors hover:text-ink-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                        >
                          <X className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                        </button>
                      </Dialog.Close>
                    </div>

                    <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5 sm:px-6">
                      <AccountBillingContent
                        inModal
                        onDeleted={closeModal}
                      />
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
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 4 }}
                    transition={DRAWER}
                    className="pointer-events-auto relative w-full max-w-[420px] cursor-default rounded-xl border border-line-subtle bg-card p-5 focus:outline-none sm:p-6"
                  >
                    <Dialog.Title className="sr-only">
                      Sign in to Bendline
                    </Dialog.Title>
                    <Dialog.Description className="sr-only">
                      Sync your jurisdiction rules, review queue, and isometric drawings offline and across devices.
                    </Dialog.Description>
                    <Dialog.Close asChild>
                      <button
                        type="button"
                        aria-label="Close sign in"
                        className="absolute right-3 top-3 inline-flex h-10 w-10 items-center justify-center rounded-md text-ink-secondary hover:text-ink-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                      >
                        <X className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                      </button>
                    </Dialog.Close>
                    <AuthCard compact primarySubmit embedded />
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
