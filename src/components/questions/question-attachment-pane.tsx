"use client";

import type { QuestionAttachment } from "@/lib/study/question-attachment";

export function QuestionAttachmentPane({
  attachment,
}: {
  attachment: QuestionAttachment;
}) {
  return (
    <figure className="min-w-0 border-t border-line-subtle pt-4 lg:border-l lg:border-t-0 lg:pl-5 lg:pt-0">
      <figcaption className="mb-3 space-y-1">
        <p className="font-mono text-xs uppercase tracking-[0.12em] text-ink-muted">
          {attachment.title}
        </p>
        <p className="text-caption text-ink-secondary">{attachment.caption}</p>
      </figcaption>
      <div className="flex items-center justify-center rounded-lg border border-line-subtle bg-canvas/60 p-3">
        <AttachmentSvg kind={attachment.kind} />
      </div>
    </figure>
  );
}

function AttachmentSvg({ kind }: { kind: QuestionAttachment["kind"] }) {
  const stroke = "rgb(var(--ink) / 0.82)";
  const accent = "rgb(var(--primary))";
  const muted = "rgb(var(--muted))";

  if (kind === "offset45") {
    return (
      <svg viewBox="0 0 220 140" className="h-36 w-full max-w-[240px]" role="img" aria-label="45 degree offset schematic">
        <polyline points="20,110 80,110 150,40 200,40" fill="none" stroke={stroke} strokeWidth="3" />
        <line x1="80" y1="110" x2="150" y2="110" stroke={muted} strokeDasharray="4 4" />
        <text x="104" y="126" fill={muted} fontSize="11" fontFamily="ui-monospace, monospace">offset</text>
        <text x="128" y="68" fill={accent} fontSize="11" fontFamily="ui-monospace, monospace">× 1.414</text>
      </svg>
    );
  }

  if (kind === "rolling") {
    return (
      <svg viewBox="0 0 220 150" className="h-36 w-full max-w-[240px]" role="img" aria-label="Rolling offset schematic">
        <polyline points="30,120 30,70 120,70 120,30" fill="none" stroke={stroke} strokeWidth="3" />
        <line x1="30" y1="70" x2="120" y2="30" stroke={accent} strokeWidth="2" />
        <text x="8" y="100" fill={muted} fontSize="11" fontFamily="ui-monospace, monospace">rise</text>
        <text x="62" y="64" fill={muted} fontSize="11" fontFamily="ui-monospace, monospace">roll</text>
        <text x="78" y="42" fill={accent} fontSize="11" fontFamily="ui-monospace, monospace">true</text>
      </svg>
    );
  }

  if (kind === "static_head") {
    return (
      <svg viewBox="0 0 160 160" className="h-36 w-full max-w-[180px]" role="img" aria-label="Static head schematic">
        <rect x="58" y="18" width="44" height="120" fill="none" stroke={stroke} strokeWidth="3" />
        <rect x="62" y="48" width="36" height="86" fill="rgb(var(--accent) / 0.18)" />
        <text x="110" y="90" fill={accent} fontSize="11" fontFamily="ui-monospace, monospace">0.433</text>
        <text x="110" y="104" fill={muted} fontSize="11" fontFamily="ui-monospace, monospace">psi/ft</text>
      </svg>
    );
  }

  if (kind === "drainage_fall") {
    return (
      <svg viewBox="0 0 220 120" className="h-32 w-full max-w-[240px]" role="img" aria-label="Drainage fall schematic">
        <line x1="20" y1="36" x2="200" y2="84" stroke={stroke} strokeWidth="3" />
        <line x1="20" y1="36" x2="20" y2="84" stroke={muted} strokeDasharray="4 4" />
        <text x="28" y="68" fill={accent} fontSize="11" fontFamily="ui-monospace, monospace">fall</text>
        <text x="92" y="108" fill={muted} fontSize="11" fontFamily="ui-monospace, monospace">length × slope</text>
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 180 140" className="h-36 w-full max-w-[200px]" role="img" aria-label="Isometric axes schematic">
      <line x1="90" y1="120" x2="90" y2="24" stroke={stroke} strokeWidth="3" />
      <line x1="90" y1="120" x2="24" y2="82" stroke={accent} strokeWidth="3" />
      <line x1="90" y1="120" x2="156" y2="82" stroke={accent} strokeWidth="3" />
      <text x="96" y="28" fill={muted} fontSize="11" fontFamily="ui-monospace, monospace">vertical</text>
      <text x="8" y="78" fill={muted} fontSize="11" fontFamily="ui-monospace, monospace">30°</text>
      <text x="150" y="78" fill={muted} fontSize="11" fontFamily="ui-monospace, monospace">30°</text>
    </svg>
  );
}
