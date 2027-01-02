import type { CalcOutput, CalcStep } from "@/lib/calc/types";
import type { AiErrorType, ServableQuestion } from "@/lib/domain/types";

export interface WorkedMathRow {
  formula: string;
  substituted: string;
  result: string;
  governingRef: string;
  fieldPitfall: string;
  missTag: AiErrorType;
}

export interface WorkedMathStripModel {
  kind:
    | "offset45"
    | "rolling"
    | "static_head"
    | "drainage_fall"
    | "slope"
    | "residual_pressure"
    | "calc_step"
    | "generic";
  rows: WorkedMathRow[];
}

function firstMatch(text: string, pattern: RegExp): string | null {
  const match = text.match(pattern);
  return match?.[1] ?? null;
}

function num(value: string | null): number | null {
  if (!value) return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function formatNumber(value: number, digits = 2): string {
  const rounded = Number(value.toFixed(digits));
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(digits);
}

function row(
  partial: Omit<WorkedMathRow, "governingRef" | "missTag"> & {
    governingRef: string;
    missTag?: AiErrorType;
  }
): WorkedMathRow {
  return {
    missTag: partial.missTag ?? "arithmetic",
    ...partial,
  };
}

function parseOffset45(
  stem: string,
  explanation: string,
  codeRef: string
): WorkedMathStripModel | null {
  const haystack = `${stem} ${explanation}`.toLowerCase();
  if (
    haystack.includes("rolling offset") ||
    haystack.includes("true offset") ||
    haystack.includes("true diagonal")
  ) {
    return null;
  }
  if (
    !/(45[- ]degree|45°|1\.414|isometric riser turns 45)/i.test(
      `${stem} ${explanation}`
    )
  ) {
    return null;
  }

  const offset =
    num(
      firstMatch(
        stem,
        /(?:offset(?:s)?|rises?)\s+(?:of\s+)?(\d+(?:\.\d+)?)\s*inch/i
      )
    ) ??
    num(firstMatch(stem, /(\d+(?:\.\d+)?)\s*inches?\s+horizontally/i)) ??
    num(firstMatch(explanation, /(\d+(?:\.\d+)?)\s*\*\s*1\.414/i)) ??
    num(firstMatch(explanation, /(\d+(?:\.\d+)?)\s*times\s*1\.414/i));
  if (offset === null) return null;

  const travel = offset * 1.414;
  return {
    kind: "offset45",
    rows: [
      row({
        formula: "travel = offset × 1.414",
        substituted: `${formatNumber(offset, 2)} × 1.414`,
        result: `${formatNumber(travel, 2)} in`,
        governingRef: codeRef,
        fieldPitfall:
          "Travel is the offset times 1.414, not the offset plus the rise.",
      }),
    ],
  };
}

function parseRolling(
  stem: string,
  explanation: string,
  codeRef: string
): WorkedMathStripModel | null {
  const haystack = `${stem} ${explanation}`.toLowerCase();
  if (
    !haystack.includes("rolling offset") &&
    !haystack.includes("true offset") &&
    !haystack.includes("true diagonal") &&
    !/hypotenuse/i.test(explanation)
  ) {
    return null;
  }

  const rise =
    num(firstMatch(stem, /rise(?:s)?\s+(?:of\s+)?(\d+(?:\.\d+)?)/i)) ??
    num(firstMatch(stem, /vertical rise is\s+(\d+(?:\.\d+)?)/i)) ??
    num(firstMatch(explanation, /sqrt\((\d+(?:\.\d+)?)\^2/i));
  const roll =
    num(firstMatch(stem, /roll(?:s)?\s+(?:of\s+)?(\d+(?:\.\d+)?)/i)) ??
    num(firstMatch(stem, /horizontal(?:ly)? offset is\s+(\d+(?:\.\d+)?)/i)) ??
    num(firstMatch(stem, /horizontal roll of\s+(\d+(?:\.\d+)?)/i)) ??
    num(firstMatch(explanation, /\^2 \+ (\d+(?:\.\d+)?)\^2/i));
  if (rise === null || roll === null) return null;

  const trueOffset = Math.sqrt(rise * rise + roll * roll);
  const asksTravel =
    /travel/i.test(stem) || /1\.414/.test(explanation) || /45-degree/i.test(stem);

  const rows: WorkedMathRow[] = [
    row({
      formula: "true offset = √(rise² + roll²)",
      substituted: `√(${formatNumber(rise, 2)}² + ${formatNumber(roll, 2)}²)`,
      result: `${formatNumber(trueOffset, 2)} in`,
      governingRef: codeRef,
      fieldPitfall:
        "True offset is the hypotenuse of rise and roll, not their sum.",
    }),
  ];

  if (asksTravel && /1\.414|45/.test(`${stem} ${explanation}`)) {
    rows.push(
      row({
        formula: "travel = true offset × 1.414",
        substituted: `${formatNumber(trueOffset, 2)} × 1.414`,
        result: `${formatNumber(trueOffset * 1.414, 2)} in`,
        governingRef: codeRef,
        fieldPitfall:
          "Apply 1.414 after the true offset, not to rise or roll alone.",
      })
    );
  }

  return { kind: "rolling", rows };
}

function parseStaticHead(
  stem: string,
  explanation: string,
  codeRef: string
): WorkedMathStripModel | null {
  if (!/0\.433/.test(`${stem} ${explanation}`)) return null;
  if (/residual/i.test(stem) && /friction/i.test(stem)) return null;

  const feet =
    num(firstMatch(stem, /(\d+(?:\.\d+)?)\s*-?\s*foot/i)) ??
    num(firstMatch(stem, /(\d+(?:\.\d+)?)\s*feet/i)) ??
    num(firstMatch(stem, /(\d+(?:\.\d+)?)\s*ft/i)) ??
    num(firstMatch(explanation, /(\d+(?:\.\d+)?)\s*(?:ft|\*)/i));
  if (feet === null) return null;

  const psi = feet * 0.433;
  return {
    kind: "static_head",
    rows: [
      row({
        formula: "p = h × 0.433 psi/ft",
        substituted: `${formatNumber(feet, 2)} × 0.433`,
        result: `${formatNumber(psi, 2)} psi`,
        governingRef: codeRef,
        fieldPitfall:
          "Use 0.433 psi per foot of water; do not treat feet as psi or round the factor to 0.5.",
        missTag: "unit",
      }),
    ],
  };
}

function parseResidualPressure(
  stem: string,
  explanation: string,
  codeRef: string
): WorkedMathStripModel | null {
  if (!/residual/i.test(`${stem} ${explanation}`)) return null;
  const street = num(firstMatch(stem, /(\d+(?:\.\d+)?)\s*psi/i));
  const lift = num(firstMatch(stem, /(\d+(?:\.\d+)?)\s*feet higher/i));
  const friction = num(firstMatch(stem, /(\d+(?:\.\d+)?)\s*psi friction/i));
  if (street === null || lift === null || friction === null) return null;
  const staticLoss = lift * 0.433;
  const residual = street - staticLoss - friction;
  return {
    kind: "residual_pressure",
    rows: [
      row({
        formula: "static loss = lift × 0.433 psi/ft",
        substituted: `${formatNumber(lift, 2)} × 0.433`,
        result: `${formatNumber(staticLoss, 2)} psi`,
        governingRef: codeRef,
        fieldPitfall:
          "Convert the vertical lift with 0.433 psi/ft before subtracting friction.",
        missTag: "unit",
      }),
      row({
        formula: "residual = street − static loss − friction",
        substituted: `${formatNumber(street, 2)} − ${formatNumber(staticLoss, 2)} − ${formatNumber(friction, 2)}`,
        result: `${formatNumber(residual, 2)} psi`,
        governingRef: codeRef,
        fieldPitfall:
          "Subtract both static head and friction; street pressure alone is not residual pressure.",
      }),
    ],
  };
}

function parseDrainageFall(
  stem: string,
  explanation: string,
  codeRef: string
): WorkedMathStripModel | null {
  const asksSlope =
    /what is the slope/i.test(stem) ||
    /falls \d+ inches/i.test(stem);
  if (asksSlope) {
    const feet =
      num(firstMatch(stem, /(\d+(?:\.\d+)?)\s*-?\s*foot/i)) ??
      num(firstMatch(explanation, /over\s+(\d+(?:\.\d+)?)\s*feet/i));
    const inches = num(firstMatch(stem, /falls?\s+(\d+(?:\.\d+)?)\s*inches/i));
    if (feet === null || inches === null || feet === 0) return null;
    const slope = inches / feet;
    return {
      kind: "slope",
      rows: [
        row({
          formula: "slope = total fall ÷ run length",
          substituted: `${formatNumber(inches, 2)} ÷ ${formatNumber(feet, 2)}`,
          result: `${formatNumber(slope, 2)} in/ft`,
          governingRef: codeRef,
          fieldPitfall:
            "Keep fall in inches and length in feet; 10 inches over 40 feet is 1/4 inch per foot.",
        }),
      ],
    };
  }

  const hasFallLanguage =
    /total (?:vertical )?fall|vertical drop|1\/4|0\.25|grade/i.test(
      `${stem} ${explanation}`
    ) && /fall|drop|slope/i.test(stem);
  if (!hasFallLanguage) return null;

  const feet =
    num(firstMatch(stem, /(\d+(?:\.\d+)?)\s*-?\s*foot/i)) ??
    num(firstMatch(stem, /over\s+(\d+(?:\.\d+)?)\s*feet/i)) ??
    num(firstMatch(stem, /runs?\s+(\d+(?:\.\d+)?)\s*feet/i)) ??
    num(firstMatch(explanation, /(\d+(?:\.\d+)?)\s*(?:ft|times)/i));
  if (feet === null) return null;

  const slope =
    /1\/8/.test(stem) ? 0.125 : /1\/2/.test(stem) && !/1\/4/.test(stem) ? 0.5 : 0.25;
  const fall = feet * slope;
  return {
    kind: "drainage_fall",
    rows: [
      row({
        formula: "fall = length × slope",
        substituted: `${formatNumber(feet, 2)} × ${formatNumber(slope, 2)}`,
        result: `${formatNumber(fall, 2)} in`,
        governingRef: codeRef,
        fieldPitfall:
          "Convert 1/4 inch per foot to 0.25 before multiplying by the run length.",
      }),
    ],
  };
}

export function buildWorkedMathFromQuestion(
  question: Pick<
    ServableQuestion,
    "stem" | "explanation_seed" | "code_ref" | "type"
  >
): WorkedMathStripModel | null {
  const stem = question.stem;
  const explanation = question.explanation_seed;
  const codeRef = question.code_ref;

  return (
    parseRolling(stem, explanation, codeRef) ??
    parseOffset45(stem, explanation, codeRef) ??
    parseResidualPressure(stem, explanation, codeRef) ??
    parseStaticHead(stem, explanation, codeRef) ??
    parseDrainageFall(stem, explanation, codeRef)
  );
}

export function buildWorkedMathFromCalcSteps(
  steps: CalcStep[],
  codeRef: string,
  missTag: AiErrorType = "lookup"
): WorkedMathStripModel {
  return {
    kind: "calc_step",
    rows: steps.map((step) =>
      row({
        formula: step.label,
        substituted: step.formula,
        result: step.value,
        governingRef: codeRef,
        fieldPitfall:
          "Read the loaded table cell; do not invent a missing DFU, WSFU, or length column.",
        missTag,
      })
    ),
  };
}

export function formatCalcResult(output: CalcOutput<unknown>): string {
  const result = output.result as Record<string, unknown>;
  if (typeof result.total_dfu === "number") {
    return `${result.total_dfu} DFU`;
  }
  if (typeof result.min_pipe_size_in === "number" && "max_dfu_at_size" in result) {
    return `${result.min_pipe_size_in} in pipe`;
  }
  if (typeof result.min_vent_size_in === "number") {
    return `${result.min_vent_size_in} in vent`;
  }
  if (typeof result.total_wsfu === "number") {
    const gpm =
      typeof result.demand_gpm === "number" ? ` · ${result.demand_gpm} gpm` : "";
    const size =
      typeof result.min_pipe_size_in === "number"
        ? ` · ${result.min_pipe_size_in} in`
        : "";
    return `${result.total_wsfu} WSFU${gpm}${size}`;
  }
  if (typeof result.min_pipe_size_in === "number" && "required_cfh" in result) {
    return `${result.min_pipe_size_in} in gas pipe`;
  }
  return output.steps.at(-1)?.value ?? "Result ready";
}

export function ledgerRecordExists(
  questionId: string,
  ledgerIds: Iterable<string>
): boolean {
  for (const id of ledgerIds) {
    if (id === questionId) return true;
  }
  return false;
}
