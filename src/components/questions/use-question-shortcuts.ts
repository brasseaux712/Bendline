"use client";

import { useEffect } from "react";

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return true;
  if (target.isContentEditable) return true;
  return Boolean(target.closest("input, textarea, select, [contenteditable='true']"));
}

export function useQuestionShortcuts({
  enabled = true,
  optionCount,
  revealed,
  onSelect,
  onSubmitOrAdvance,
  onToggleExplanation,
  onEscape,
}: {
  enabled?: boolean;
  optionCount: number;
  revealed: boolean;
  onSelect: (index: number) => void;
  onSubmitOrAdvance: () => void;
  onToggleExplanation: () => void;
  onEscape: () => void;
}) {
  useEffect(() => {
    if (!enabled) return;

    function onKeyDown(event: KeyboardEvent) {
      if (isTypingTarget(event.target)) return;
      if (event.metaKey || event.ctrlKey || event.altKey) return;

      const key = event.key;

      if (key === "Escape") {
        event.preventDefault();
        onEscape();
        return;
      }

      if ((key === "e" || key === "E") && revealed) {
        event.preventDefault();
        onToggleExplanation();
        return;
      }

      if (key === "Enter") {
        event.preventDefault();
        onSubmitOrAdvance();
        return;
      }

      if (revealed) return;

      const numeric = Number(key);
      if (Number.isInteger(numeric) && numeric >= 1 && numeric <= optionCount) {
        event.preventDefault();
        onSelect(numeric - 1);
        return;
      }

      const letterIndex = "abcd".indexOf(key.toLowerCase());
      if (letterIndex >= 0 && letterIndex < optionCount) {
        event.preventDefault();
        onSelect(letterIndex);
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    enabled,
    onEscape,
    onSelect,
    onSubmitOrAdvance,
    onToggleExplanation,
    optionCount,
    revealed,
  ]);
}
