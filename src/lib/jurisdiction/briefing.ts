import type { Jurisdiction } from "@/lib/domain/types";
import { formatEditionLabel } from "@/lib/domain/types";

export interface ExamPart {
  id: string;
  title: string;
  questionCount: number;
  passPct: number;
  topicSlugs: string[];
  notes: string;
}

export interface JurisdictionBriefing {
  state: string;
  editionLabel: string;
  bookPolicy: string;
  providedTables: string[];
  memorizeTables: string[];
  amendmentWatch: string;
  editionWarning: string | null;
  examParts: ExamPart[] | null;
  gasNote: string | null;
}

export const CO_EDITION_WARNING =
  "Colorado adopted the 2024 IPC/IFGC effective 2026-08-14, and PSI exams moved to the 2024 IPC from 2026-11-01, with 2021 books available on request until 2027-02-01. Bendline’s Colorado track still uses IPC 2021 because the verified table set in this product is IPC 2021. Confirm the edition printed on your PSI authorization before exam day.";

const WA_PARTS: ExamPart[] = [
  {
    id: "code-trade",
    title: "Part 1 · Code and trade knowledge",
    questionCount: 100,
    passPct: 70,
    topicSlugs: [
      "admin-definitions",
      "fixtures-fittings",
      "water-heaters",
      "backflow-cross-connection",
      "sanitary-drainage-dwv",
      "vents-venting",
      "traps-interceptors",
      "storm-drainage",
      "isometric-math-special",
    ],
    notes: "Closed book. Each part is scored separately at 70%.",
  },
  {
    id: "waste-vent",
    title: "Part 2 · Waste and vent sizing",
    questionCount: 25,
    passPct: 70,
    topicSlugs: ["sanitary-drainage-dwv", "vents-venting", "traps-interceptors"],
    notes:
      "Table 702.1 is provided. Table 703.2 is not provided and must be recalled.",
  },
  {
    id: "water-sizing",
    title: "Part 3 · Water sizing",
    questionCount: 25,
    passPct: 70,
    topicSlugs: ["water-supply-distribution"],
    notes: "Tables 610.3, 610.4, and 610.10 are provided at the exam.",
  },
];

export function getJurisdictionBriefing(
  jurisdiction: Jurisdiction
): JurisdictionBriefing {
  const editionLabel = formatEditionLabel(
    jurisdiction.code_family,
    jurisdiction.edition,
    jurisdiction.state
  );

  if (jurisdiction.state === "WA") {
    return {
      state: "WA",
      editionLabel,
      bookPolicy: "Closed book, three independently scored parts",
      providedTables: [
        "UPC Table 702.1",
        "UPC Table 610.3",
        "UPC Table 610.4",
        "UPC Table 610.10",
      ],
      memorizeTables: ["UPC Table 703.2"],
      amendmentWatch:
        "The exam uses the 2015 UPC with Washington amendments. The currently enforced field code is the 2021 UPC, which is a different book. Amendment-specific coverage remains in progress.",
      editionWarning: null,
      examParts: WA_PARTS,
      gasNote:
        "Fuel-gas sizing is not on the Washington PL01 exam, and UPC Chapter 12 is not adopted in Washington.",
    };
  }

  if (jurisdiction.state === "CA") {
    return {
      state: "CA",
      editionLabel,
      bookPolicy: "Closed book",
      providedTables: [],
      memorizeTables: [],
      amendmentWatch:
        "California tests the California Plumbing Code, which adopts the 2024 UPC with state amendments. Confirm local AHJ rules before exam day.",
      editionWarning: null,
      examParts: null,
      gasNote: null,
    };
  }

  if (jurisdiction.state === "CO") {
    return {
      state: "CO",
      editionLabel,
      bookPolicy: "Open book, 2021 IPC permitted as the current Bendline track",
      providedTables: ["2021 International Plumbing Code"],
      memorizeTables: [],
      amendmentWatch:
        "Colorado is an open-book PSI exam. Tab and index speed matter as much as recall.",
      editionWarning: CO_EDITION_WARNING,
      examParts: null,
      gasNote:
        "Fuel-gas content is field reference for the Colorado plumbing exam. The calculator uses IFGC 2021 tables and is labeled accordingly.",
    };
  }

  return {
    state: jurisdiction.state,
    editionLabel,
    bookPolicy: jurisdiction.open_book ? "Open book" : "Closed book",
    providedTables: jurisdiction.allowed_refs,
    memorizeTables: [],
    amendmentWatch: jurisdiction.amendments_note,
    editionWarning: null,
    examParts: null,
    gasNote: null,
  };
}

export function scaleExamParts(
  parts: ExamPart[],
  availableCount: number
): ExamPart[] {
  const official = parts.reduce((sum, part) => sum + part.questionCount, 0);
  if (availableCount >= official) return parts;
  const scaled = parts.map((part) => ({
    ...part,
    questionCount: Math.max(
      1,
      Math.round((part.questionCount / official) * availableCount)
    ),
  }));
  let drift =
    availableCount - scaled.reduce((sum, part) => sum + part.questionCount, 0);
  let index = 0;
  while (drift !== 0 && scaled.length > 0) {
    const target = scaled[index % scaled.length];
    if (drift > 0) {
      target.questionCount += 1;
      drift -= 1;
    } else if (target.questionCount > 1) {
      target.questionCount -= 1;
      drift += 1;
    }
    index += 1;
    if (index > 200) break;
  }
  return scaled;
}
