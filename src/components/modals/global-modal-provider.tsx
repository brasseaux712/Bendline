"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import dynamic from "next/dynamic";
import type { GlobalModalId } from "./types";

const GlobalModalLayer = dynamic(() =>
  import("./global-modal-layer").then((mod) => mod.GlobalModalLayer)
);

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
      {activeModal ? (
        <GlobalModalLayer activeModal={activeModal} closeModal={closeModal} />
      ) : null}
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
