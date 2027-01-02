export type ConfidenceLevel = "sure" | "unsure" | "guess";

export interface ConfidenceRecord {
  questionId: string;
  level: ConfidenceLevel;
  isCorrect: boolean;
  recordedAt: string;
}

const STORAGE_KEY = "bendline_confidence_v1";

export function loadConfidenceRecords(): ConfidenceRecord[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as ConfidenceRecord[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveConfidenceRecord(record: ConfidenceRecord): void {
  if (typeof window === "undefined") return;
  const next = [...loadConfidenceRecords(), record].slice(-400);
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
}

export function summarizeConfidence(records: ConfidenceRecord[]): {
  sureMisses: number;
  guessHits: number;
  total: number;
} {
  return {
    sureMisses: records.filter((row) => row.level === "sure" && !row.isCorrect)
      .length,
    guessHits: records.filter((row) => row.level === "guess" && row.isCorrect)
      .length,
    total: records.length,
  };
}
