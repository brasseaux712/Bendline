import type { ServableQuestion } from "@/lib/domain/types";

export type QuestionAttachmentKind =
  | "offset45"
  | "rolling"
  | "static_head"
  | "drainage_fall"
  | "iso_axes";

export interface QuestionAttachment {
  kind: QuestionAttachmentKind;
  title: string;
  caption: string;
}

export function resolveQuestionAttachment(
  question: Pick<ServableQuestion, "stem" | "explanation_seed" | "code_ref" | "type">
): QuestionAttachment | null {
  const text = `${question.stem} ${question.explanation_seed} ${question.code_ref}`.toLowerCase();

  if (
    text.includes("rolling offset") ||
    text.includes("true offset") ||
    text.includes("true diagonal")
  ) {
    return {
      kind: "rolling",
      title: "Rolling offset",
      caption: "Rise and roll form the true offset before any 45° multiplier.",
    };
  }

  if (
    /45[- ]degree|1\.414|isometric riser turns 45/.test(text) &&
    /offset|travel/.test(text)
  ) {
    return {
      kind: "offset45",
      title: "45° offset",
      caption: "Center-to-center travel follows the offset, not the rise alone.",
    };
  }

  if (/0\.433/.test(text)) {
    return {
      kind: "static_head",
      title: "Static head",
      caption: "Water column height converts at 0.433 psi per foot.",
    };
  }

  if (
    /1\/4|0\.25|grade|total fall|vertical drop|falls \d+ inches/.test(text) &&
    /drain|fall|slope|grade/.test(text)
  ) {
    return {
      kind: "drainage_fall",
      title: "Drainage fall",
      caption: "Fall equals run length times the specified slope.",
    };
  }

  if (/isometric|30-degree|vertical pipe/.test(text)) {
    return {
      kind: "iso_axes",
      title: "Isometric axes",
      caption: "Vertical pipe stays vertical; horizontal runs follow the 30° axes.",
    };
  }

  return null;
}
