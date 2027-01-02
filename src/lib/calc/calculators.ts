import type { CodeFamily } from "@/lib/domain/types";
import { OutOfRangeInputError } from "./errors";
import {
  CALC_ENGINE_VERSION,
  type CalcOutput,
  type CalcStep,
  type CodeTableStore,
} from "./types";

// ---------------------------------------------------------------------------
// 1. DFU Totals Calculator
// ---------------------------------------------------------------------------

export interface DfuItemInput {
  fixture_key: string;
  count: number;
}

export interface DfuCalcInput {
  code_family: CodeFamily;
  edition: string;
  items: DfuItemInput[];
}

export interface DfuBreakdownRow {
  fixture_key: string;
  label: string;
  count: number;
  unit_dfu: number;
  subtotal_dfu: number;
  min_trap_in: number | null;
}

export interface DfuCalcResult {
  total_dfu: number;
  // Largest known minimum trap among selected fixtures; null when the table
  // prints no trap size for any of them (e.g. IPC WC/urinal: trap consistent
  // with fixture outlet).
  min_trap_size_in: number | null;
  item_breakdown: DfuBreakdownRow[];
}

export function calculateDfuTotal(
  input: DfuCalcInput,
  store: CodeTableStore
): CalcOutput<DfuCalcResult> {
  const table = store.getTable(
    input.code_family,
    input.edition,
    "dfu_fixtures"
  );

  if (!Array.isArray(input.items) || input.items.length === 0) {
    throw new OutOfRangeInputError(
      "Provide at least one fixture item to calculate DFU totals."
    );
  }

  const fixtureByKey = new Map(
    table.data.fixtures.map((f) => [f.fixture_key, f])
  );

  const breakdown: DfuBreakdownRow[] = [];
  const steps: CalcStep[] = [];
  let totalDfu = 0;
  let maxMinTrap: number | null = null;
  let sawUnknownTrap = false;

  input.items.forEach((item, index) => {
    if (!Number.isInteger(item.count) || item.count < 1) {
      throw new OutOfRangeInputError(
        `Fixture count must be a positive integer (got ${item.count} for "${item.fixture_key}").`,
        { fixture_key: item.fixture_key, count: item.count }
      );
    }

    const row = fixtureByKey.get(item.fixture_key);
    if (!row) {
      throw new OutOfRangeInputError(
        `Unknown fixture_key "${item.fixture_key}" in ${input.code_family} ${input.edition} dfu_fixtures table.`,
        { fixture_key: item.fixture_key }
      );
    }

    if (row.dfu === null) {
      throw new OutOfRangeInputError(
        `"${row.label}" has no fixed DFU value in ${table.code_ref}` +
          (row.dfu_note ? ` (${row.dfu_note})` : "") +
          ". It is sized from the connected load / footnote rules, so Bendline will not invent a unit value for it.",
        { fixture_key: row.fixture_key }
      );
    }

    const subtotal = Number((row.dfu * item.count).toFixed(2));
    totalDfu += subtotal;
    if (row.min_trap_in === null) {
      sawUnknownTrap = true;
    } else if (maxMinTrap === null || row.min_trap_in > maxMinTrap) {
      maxMinTrap = row.min_trap_in;
    }

    breakdown.push({
      fixture_key: row.fixture_key,
      label: row.label,
      count: item.count,
      unit_dfu: row.dfu,
      subtotal_dfu: subtotal,
      min_trap_in: row.min_trap_in,
    });

    steps.push({
      step: index + 1,
      label: row.label,
      formula:
        row.min_trap_in === null
          ? `${item.count} x ${row.dfu} DFU (min trap not tabulated${row.min_trap_note ? `: ${row.min_trap_note}` : ""})`
          : `${item.count} x ${row.dfu} DFU (min trap ${row.min_trap_in} in)`,
      value: `${subtotal} DFU`,
    });
  });

  const roundedTotal = Number(totalDfu.toFixed(2));
  steps.push({
    step: steps.length + 1,
    label: "Total Drainage Fixture Units",
    formula: "Sum of fixture subtotals",
    value: `${roundedTotal} DFU`,
  });

  return {
    result: {
      total_dfu: roundedTotal,
      min_trap_size_in: maxMinTrap,
      item_breakdown: breakdown,
    },
    steps,
    assumptions: [
      `Fixture DFU values read strictly from table "${table.title}" (${table.code_ref}).`,
      "Simultaneous discharge factors beyond tabulated unit weights are excluded.",
      ...(sawUnknownTrap
        ? [
            "At least one selected fixture has no tabulated minimum trap size; min_trap_size_in is the largest known minimum among the rest (null if none is tabulated).",
          ]
        : []),
      ...(table.notes ? [`Table provenance: ${table.notes}`] : []),
    ],
    edition: {
      code_family: table.code_family,
      edition: table.edition,
      table_key: table.table_key,
      code_ref: table.code_ref,
      calc_version: CALC_ENGINE_VERSION,
    },
  };
}

// ---------------------------------------------------------------------------
// 2. Drain Sizing Calculator
// ---------------------------------------------------------------------------

export type DrainSystemKind =
  | "horizontal_branch"
  | "building_drain"
  | "vertical_stack";

export interface DrainCalcInput {
  code_family: CodeFamily;
  edition: string;
  total_dfu: number;
  slope_in_per_ft: number;
  system_kind: DrainSystemKind;
  // IPC Table 710.1(2) stack column selector. Required to disambiguate when
  // the loaded table splits stack capacity by branch intervals; defaults to
  // "stack_greater_than_three_branch_intervals" (total stack load column)
  // and the basis used is reported in the result/assumptions.
  branch_interval_basis?: string;
}

export const DEFAULT_BRANCH_INTERVAL_BASIS =
  "stack_greater_than_three_branch_intervals";

export interface DrainCalcResult {
  min_pipe_size_in: number;
  max_dfu_at_size: number;
  utilization_pct: number;
  slope_in_per_ft: number;
  // Slope of the table row used; null when the source table is not
  // slope-keyed for this system kind.
  table_slope_in_per_ft: number | null;
  system_kind: DrainSystemKind;
  branch_interval_basis: string | null;
}

export function calculateDrainSize(
  input: DrainCalcInput,
  store: CodeTableStore
): CalcOutput<DrainCalcResult> {
  const table = store.getTable(
    input.code_family,
    input.edition,
    "drain_sizing"
  );

  if (!Number.isFinite(input.total_dfu) || input.total_dfu <= 0) {
    throw new OutOfRangeInputError(
      `total_dfu must be greater than 0 (received ${input.total_dfu}).`,
      { total_dfu: input.total_dfu }
    );
  }

  if (
    !Number.isFinite(input.slope_in_per_ft) ||
    (input.system_kind === "vertical_stack"
      ? input.slope_in_per_ft < 0
      : input.slope_in_per_ft <= 0)
  ) {
    throw new OutOfRangeInputError(
      `Invalid slope ${input.slope_in_per_ft} in/ft for ${input.system_kind}.`,
      { slope_in_per_ft: input.slope_in_per_ft, system_kind: input.system_kind }
    );
  }

  const kindRows = table.data.entries.filter(
    (entry) => entry.system_kind === input.system_kind
  );

  // IPC stack capacities are split by branch-interval basis; selecting
  // without it would pick an arbitrary one of three capacities.
  const bases = Array.from(
    new Set(
      kindRows
        .map((e) => e.branch_interval_basis)
        .filter((b): b is string => typeof b === "string" && b.length > 0)
    )
  );
  let basisRows = kindRows;
  let basisUsed: string | null = null;
  if (bases.length > 0) {
    basisUsed = input.branch_interval_basis ?? DEFAULT_BRANCH_INTERVAL_BASIS;
    if (!bases.includes(basisUsed)) {
      throw new OutOfRangeInputError(
        `Unknown branch_interval_basis "${basisUsed}" for ${input.code_family} ${input.edition} ${input.system_kind}. Available: ${bases.join(", ")}.`,
        { branch_interval_basis: basisUsed, available: bases }
      );
    }
    basisRows = kindRows.filter(
      (e) => e.branch_interval_basis === basisUsed
    );
  }

  // Exact-slope rows win when the table is slope-keyed; slope-null rows
  // (source table not slope-keyed for this kind) match any entered slope.
  const exactSlopeRows = basisRows.filter(
    (entry) =>
      entry.slope_in_per_ft !== null &&
      Math.abs(entry.slope_in_per_ft - input.slope_in_per_ft) <= 1e-6
  );
  const slopeNullRows = basisRows.filter(
    (entry) => entry.slope_in_per_ft === null
  );
  const matchingRows = (exactSlopeRows.length > 0
    ? exactSlopeRows
    : slopeNullRows
  )
    .slice()
    .sort((a, b) => a.pipe_size_in - b.pipe_size_in);

  if (matchingRows.length === 0) {
    const availableSlopes = Array.from(
      new Set(
        basisRows
          .map((e) => e.slope_in_per_ft)
          .filter((v): v is number => v !== null)
      )
    ).sort((a, b) => a - b);
    throw new OutOfRangeInputError(
      `No tabulated drain sizing entries for ${input.system_kind} at ${input.slope_in_per_ft} in/ft in ${input.code_family} ${input.edition}.` +
        (availableSlopes.length > 0
          ? ` Tabulated slopes: ${availableSlopes.join(", ")} in/ft.`
          : ""),
      { slope_in_per_ft: input.slope_in_per_ft, system_kind: input.system_kind }
    );
  }

  const match = matchingRows.find((row) => row.max_dfu >= input.total_dfu);
  if (!match) {
    const maxCap = matchingRows[matchingRows.length - 1].max_dfu;
    throw new OutOfRangeInputError(
      `Load of ${input.total_dfu} DFU exceeds maximum tabulated capacity (${maxCap} DFU) for ${input.system_kind} at ${input.slope_in_per_ft} in/ft.`,
      { total_dfu: input.total_dfu, max_tabulated_dfu: maxCap }
    );
  }

  const utilizationPct = Number(
    ((input.total_dfu / match.max_dfu) * 100).toFixed(1)
  );

  return {
    result: {
      min_pipe_size_in: match.pipe_size_in,
      max_dfu_at_size: match.max_dfu,
      utilization_pct: utilizationPct,
      slope_in_per_ft: input.slope_in_per_ft,
      table_slope_in_per_ft: match.slope_in_per_ft,
      system_kind: input.system_kind,
      branch_interval_basis: basisUsed,
    },
    steps: [
      {
        step: 1,
        label: "Filter system & grade",
        formula:
          match.slope_in_per_ft === null
            ? `${input.system_kind} (table not slope-keyed${basisUsed ? `; basis: ${basisUsed}` : ""})`
            : `${input.system_kind} @ ${input.slope_in_per_ft} in/ft`,
        value: `${matchingRows.length} tabulated pipe sizes`,
      },
      {
        step: 2,
        label: "Select smallest pipe meeting DFU load",
        formula: `max_dfu >= ${input.total_dfu} DFU`,
        value: `${match.pipe_size_in} in (capacity ${match.max_dfu} DFU)`,
      },
      {
        step: 3,
        label: "Compute capacity utilization",
        formula: `(${input.total_dfu} / ${match.max_dfu}) * 100`,
        value: `${utilizationPct}%`,
      },
    ],
    assumptions: [
      `Capacity thresholds read from "${table.title}" (${table.code_ref}).`,
      "Assumes uniform grade without hydraulic restrictions or unvented offsets.",
      ...(match.slope_in_per_ft === null
        ? [
            "This table is not slope-keyed for this system kind; minimum slope is a separate code rule (IPC Table 704.1 / UPC Section 708) and is not checked here.",
          ]
        : []),
      ...(basisUsed
        ? [
            `Stack capacity column used: ${basisUsed}. If the stack has a different branch-interval count, re-run with that basis — capacities differ by column.`,
          ]
        : []),
      ...(input.code_family === "UPC"
        ? [
            "DFU capacity is not the only limit: Table 703.2 notes cap water closets per pipe size (e.g. 3-in limits) and vertical stack length; those note limits are not in this calculator and must be checked in the code book.",
          ]
        : []),
      ...(input.code_family === "IPC" && input.system_kind === "building_drain"
        ? [
            "Table 710.1(1) Note a: a building drain serving a water closet must be at least 3 in, regardless of DFU capacity.",
          ]
        : []),
      ...(input.code_family === "IPC" && input.system_kind === "horizontal_branch"
        ? [
            "Horizontal fixture branches size from Table 710.1(2); branches of the building drain size as building_drain by slope under Table 710.1(1).",
          ]
        : []),
      ...(table.notes ? [`Table provenance: ${table.notes}`] : []),
    ],
    edition: {
      code_family: table.code_family,
      edition: table.edition,
      table_key: table.table_key,
      code_ref: table.code_ref,
      calc_version: CALC_ENGINE_VERSION,
    },
  };
}

// ---------------------------------------------------------------------------
// 3. Vent Sizing with Developed Length Calculator
// ---------------------------------------------------------------------------

export interface VentCalcInput {
  code_family: CodeFamily;
  edition: string;
  soil_stack_size_in: number;
  total_dfu: number;
  developed_length_ft: number;
}

export interface VentCalcResult {
  min_vent_size_in: number;
  max_developed_length_ft: number;
  max_dfu_at_size: number;
  soil_stack_size_in: number;
  // "stack_table" = IPC Table 906.1 shape (keyed by stack size);
  // "dfu_length_table" = UPC Table 703.2 vent rows (no stack dimension).
  vent_mode: "stack_table" | "dfu_length_table";
  // Code minimum applied on top of the table: >=1-1/4 in and >=1/2 the
  // diameter of the drain/stack served.
  min_required_vent_in: number;
}

export function calculateVentSize(
  input: VentCalcInput,
  store: CodeTableStore
): CalcOutput<VentCalcResult> {
  const table = store.getTable(
    input.code_family,
    input.edition,
    "vent_sizing"
  );

  if (
    !Number.isFinite(input.soil_stack_size_in) ||
    input.soil_stack_size_in <= 0
  ) {
    throw new OutOfRangeInputError(
      `soil_stack_size_in must be positive (received ${input.soil_stack_size_in}).`
    );
  }
  if (!Number.isFinite(input.total_dfu) || input.total_dfu <= 0) {
    throw new OutOfRangeInputError(
      `total_dfu must be positive (received ${input.total_dfu}).`
    );
  }
  if (
    !Number.isFinite(input.developed_length_ft) ||
    input.developed_length_ft <= 0
  ) {
    throw new OutOfRangeInputError(
      `developed_length_ft must be positive (received ${input.developed_length_ft}).`
    );
  }

  const minRequiredVentIn = Math.max(1.25, input.soil_stack_size_in / 2);
  const isStackTable = table.data.entries.some(
    (e) => e.soil_stack_size_in !== null
  );
  const ventMode = isStackTable ? "stack_table" : "dfu_length_table";

  const stackRows = isStackTable
    ? table.data.entries.filter(
        (e) =>
          e.soil_stack_size_in !== null &&
          Math.abs(e.soil_stack_size_in - input.soil_stack_size_in) <= 1e-6
      )
    : table.data.entries;

  if (stackRows.length === 0) {
    throw new OutOfRangeInputError(
      `No vent sizing rows for ${input.soil_stack_size_in}-in soil/waste stack in ${input.code_family} ${input.edition}.`,
      { soil_stack_size_in: input.soil_stack_size_in }
    );
  }

  const qualifying = stackRows
    .filter(
      (e) =>
        e.max_dfu >= input.total_dfu &&
        e.max_developed_length_ft >= input.developed_length_ft &&
        e.vent_size_in >= minRequiredVentIn - 1e-6
    )
    .sort((a, b) => {
      if (a.vent_size_in !== b.vent_size_in) {
        return a.vent_size_in - b.vent_size_in;
      }
      return a.max_developed_length_ft - b.max_developed_length_ft;
    });

  const match = qualifying[0];
  if (!match) {
    throw new OutOfRangeInputError(
      `No tabulated vent size handles ${input.total_dfu} DFU at ${input.developed_length_ft} ft developed length on a ${input.soil_stack_size_in}-in stack (minimum vent by rule: ${minRequiredVentIn} in).`,
      {
        soil_stack_size_in: input.soil_stack_size_in,
        total_dfu: input.total_dfu,
        developed_length_ft: input.developed_length_ft,
      }
    );
  }

  return {
    result: {
      min_vent_size_in: match.vent_size_in,
      max_developed_length_ft: match.max_developed_length_ft,
      max_dfu_at_size: match.max_dfu,
      soil_stack_size_in: input.soil_stack_size_in,
      vent_mode: ventMode,
      min_required_vent_in: minRequiredVentIn,
    },
    steps: [
      {
        step: 1,
        label: isStackTable
          ? "Filter by soil/waste stack diameter"
          : "UPC vent rows (no stack dimension in table)",
        formula: isStackTable
          ? `soil_stack_size_in = ${input.soil_stack_size_in} in`
          : `vent size by DFU + length; drain/stack ${input.soil_stack_size_in} in sets the half-diameter minimum`,
        value: `${stackRows.length} vent entries`,
      },
      {
        step: 2,
        label: "Apply DFU, developed length & minimum-size limits",
        formula: `max_dfu >= ${input.total_dfu} AND max_developed_length_ft >= ${input.developed_length_ft} AND vent >= ${minRequiredVentIn} in`,
        value: `${qualifying.length} qualifying entries`,
      },
      {
        step: 3,
        label: "Select minimum vent diameter",
        formula: "Smallest vent_size_in meeting both limits",
        value: `${match.vent_size_in} in (up to ${match.max_developed_length_ft} ft / ${match.max_dfu} DFU)`,
      },
    ],
    assumptions: [
      `Vent limits read from "${table.title}" (${table.code_ref}).`,
      "Developed length measured along the centerline from connection to open air terminal.",
      `Minimum vent rule enforced: at least 1-1/4 in and at least half the drain/stack diameter (${minRequiredVentIn} in here), even if the table alone would allow smaller.`,
      ...(isStackTable
        ? [
            "Stack vents and vent stacks only; individual/branch/circuit/relief vents follow the half-drain-diameter rule (IPC Section 906.2), not this table.",
          ]
        : [
            "UPC vent sizing has no soil-stack column; aggregate vent area and the one-third-horizontal-length rule (Sections 904.1-904.2) are not checked here.",
          ]),
      ...(table.notes ? [`Table provenance: ${table.notes}`] : []),
    ],
    edition: {
      code_family: table.code_family,
      edition: table.edition,
      table_key: table.table_key,
      code_ref: table.code_ref,
      calc_version: CALC_ENGINE_VERSION,
    },
  };
}

// ---------------------------------------------------------------------------
// 4. WSFU Water-Supply Sizing Calculator
// ---------------------------------------------------------------------------

export type SupplyType = "flush_tank" | "flushometer";

export interface WsfuItemInput {
  fixture_key: string;
  count: number;
}

export interface WsfuCalcInput {
  code_family: CodeFamily;
  edition: string;
  supply_type: SupplyType;
  material: string;
  items: WsfuItemInput[];
}

export interface WsfuCalcResult {
  total_wsfu: number;
  // Null when the loaded code table has no demand curve / pipe-sizing table
  // in this form (UPC Table 610.4 method; IPC Appendix E friction charts).
  // Bendline reports the partial result instead of inventing values.
  demand_gpm: number | null;
  min_pipe_size_in: number | null;
  max_gpm_at_size: number | null;
  max_velocity_fps: number | null;
  material: string | null;
  partial: boolean;
}

export function calculateWsfuSupplySize(
  input: WsfuCalcInput,
  store: CodeTableStore
): CalcOutput<WsfuCalcResult> {
  const table = store.getTable(
    input.code_family,
    input.edition,
    "wsfu_supply"
  );

  if (!Array.isArray(input.items) || input.items.length === 0) {
    throw new OutOfRangeInputError(
      "Provide at least one supply fixture item to calculate WSFU demand."
    );
  }

  const fixtureMap = new Map(table.data.fixtures.map((f) => [f.fixture_key, f]));

  let totalWsfu = 0;
  for (const item of input.items) {
    if (!Number.isInteger(item.count) || item.count < 1) {
      throw new OutOfRangeInputError(
        `Fixture count must be a positive integer (got ${item.count}).`
      );
    }
    const row = fixtureMap.get(item.fixture_key);
    if (!row) {
      throw new OutOfRangeInputError(
        `Unknown WSFU fixture "${item.fixture_key}" in ${input.code_family} ${input.edition} wsfu_supply table.`,
        { fixture_key: item.fixture_key, supply_type: input.supply_type }
      );
    }
    // supply_type null = the source table makes no flush distinction for
    // this fixture; it counts under either supply type.
    if (row.supply_type && row.supply_type !== input.supply_type) {
      throw new OutOfRangeInputError(
        `Fixture "${row.label}" is a ${row.supply_type.replace("_", " ")} fixture and does not belong in a ${input.supply_type.replace("_", " ")} total.`,
        { fixture_key: item.fixture_key, supply_type: input.supply_type }
      );
    }
    if (row.wsfu === null) {
      throw new OutOfRangeInputError(
        `"${row.label}" has no per-fixture WSFU value in ${table.code_ref}. Flushometer-valve water closets and urinals are cumulative by number of valves on the pipe section (UPC Table 610.10), so Bendline will not invent a per-fixture value. Total the remaining fixtures here and apply Table 610.10 separately.`,
        { fixture_key: row.fixture_key }
      );
    }
    totalWsfu += row.wsfu * item.count;
  }
  totalWsfu = Number(totalWsfu.toFixed(2));

  const steps: CalcStep[] = [
    {
      step: 1,
      label: "Total WSFU load",
      formula: `Sum of ${input.items.length} fixture groups (${input.supply_type.replace("_", " ")} system; fixtures with no flush distinction count either way)`,
      value: `${totalWsfu} WSFU`,
    },
  ];
  const assumptions: string[] = [
    `WSFU fixture values read from "${table.title}" (${table.code_ref}).`,
  ];

  // Demand conversion only when the loaded table actually has a curve.
  const curve = (table.data.demand_curve ?? [])
    .filter((pt) => pt.supply_type === input.supply_type)
    .sort((a, b) => a.max_wsfu - b.max_wsfu);

  let demandGpm: number | null = null;
  if (curve.length === 0) {
    assumptions.push(
      input.code_family === "UPC"
        ? "Partial result: UPC Chapter 6 has no WSFU-to-gpm demand table. Size the supply from Table 610.4 (pressure range x developed length x meter/supply size) using this WSFU total; Bendline does not invent a demand curve or max-gpm values."
        : "Partial result: no demand curve is loaded for this table, so no gpm conversion is reported."
    );
  } else {
    const maxCurveWsfu = curve[curve.length - 1].max_wsfu;
    if (totalWsfu > maxCurveWsfu) {
      throw new OutOfRangeInputError(
        `Total ${totalWsfu} WSFU exceeds demand curve maximum (${maxCurveWsfu} WSFU).`,
        { total_wsfu: totalWsfu, max_curve_wsfu: maxCurveWsfu }
      );
    }
    if (totalWsfu <= curve[0].max_wsfu) {
      demandGpm = (totalWsfu / curve[0].max_wsfu) * curve[0].gpm;
    } else {
      let interpolated = curve[curve.length - 1].gpm;
      for (let i = 1; i < curve.length; i += 1) {
        const p0 = curve[i - 1];
        const p1 = curve[i];
        if (totalWsfu <= p1.max_wsfu) {
          const ratio =
            (totalWsfu - p0.max_wsfu) /
            Math.max(1e-9, p1.max_wsfu - p0.max_wsfu);
          interpolated = p0.gpm + ratio * (p1.gpm - p0.gpm);
          break;
        }
      }
      demandGpm = interpolated;
    }
    demandGpm = Number(demandGpm.toFixed(2));
    steps.push({
      step: steps.length + 1,
      label: "Convert WSFU to peak GPM",
      formula: `Interpolate demand curve at ${totalWsfu} WSFU`,
      value: `${demandGpm} GPM`,
    });
    assumptions.push(
      "Demand curve columns are predominantly flush-tank vs predominantly flushometer systems; interpolation between printed rows is a calculator convention."
    );
  }

  // Pipe size only when the loaded table actually has pipe-sizing rows.
  const pipeSizing = table.data.pipe_sizing ?? [];
  let chosenPipe: (typeof pipeSizing)[number] | null = null;
  if (pipeSizing.length === 0) {
    assumptions.push(
      input.code_family === "IPC"
        ? "Partial result: IPC Appendix E has no pipe-size/max-gpm table — pipe is sized by friction-loss charts plus pressure-loss accounting, and Appendix E is non-mandatory unless adopted. Bendline does not invent max-gpm or velocity values."
        : "Partial result: no pipe-sizing table is loaded for this code, so no pipe diameter is reported."
    );
  } else if (demandGpm !== null) {
    const pipes = pipeSizing
      .filter(
        (pp) => pp.material.toLowerCase() === input.material.trim().toLowerCase()
      )
      .sort((a, b) => a.pipe_size_in - b.pipe_size_in);
    if (pipes.length === 0) {
      throw new OutOfRangeInputError(
        `No water supply pipe sizing entries for material "${input.material}".`,
        { material: input.material }
      );
    }
    chosenPipe = pipes.find((pp) => pp.max_gpm >= demandGpm) ?? null;
    if (!chosenPipe) {
      const maxCap = pipes[pipes.length - 1].max_gpm;
      throw new OutOfRangeInputError(
        `Demand of ${demandGpm} GPM exceeds maximum tabulated capacity (${maxCap} GPM) for ${input.material}.`,
        { demand_gpm: demandGpm, max_gpm: maxCap }
      );
    }
    steps.push({
      step: steps.length + 1,
      label: "Select water pipe diameter",
      formula: `Smallest ${chosenPipe.material} size with max_gpm >= ${demandGpm} GPM`,
      value: `${chosenPipe.pipe_size_in} in (cap ${chosenPipe.max_gpm} GPM @ <= ${chosenPipe.max_velocity_fps} fps)`,
    });
    assumptions.push(
      "Friction loss budget and static elevation adjustments should be verified separately for long risers."
    );
  }

  if (table.notes) assumptions.push(`Table provenance: ${table.notes}`);

  return {
    result: {
      total_wsfu: totalWsfu,
      demand_gpm: demandGpm,
      min_pipe_size_in: chosenPipe?.pipe_size_in ?? null,
      max_gpm_at_size: chosenPipe?.max_gpm ?? null,
      max_velocity_fps: chosenPipe?.max_velocity_fps ?? null,
      material: chosenPipe?.material ?? null,
      partial: demandGpm === null || chosenPipe === null,
    },
    steps,
    assumptions,
    edition: {
      code_family: table.code_family,
      edition: table.edition,
      table_key: table.table_key,
      code_ref: table.code_ref,
      calc_version: CALC_ENGINE_VERSION,
    },
  };
}

// ---------------------------------------------------------------------------
// 5. Gas Pipe Sizing Calculator
// ---------------------------------------------------------------------------

export interface GasCalcInput {
  code_family: CodeFamily;
  edition: string;
  total_btuh: number;
  developed_length_ft: number;
  // Local gas heating value override. The table default is a convention
  // (IFGC Appendix A example / CA handout conversion), not a code constant;
  // the serving gas supplier's value governs.
  heating_value_btu_per_cf?: number;
}

export interface GasCalcResult {
  required_cfh: number;
  lookup_length_ft: number;
  min_pipe_size_in: number;
  max_cfh_at_size: number;
  gas_type: string;
  material: string;
  heating_value_btu_per_cf: number;
  inlet_pressure_note: string | null;
  specific_gravity: number | null;
}

export function calculateGasPipeSize(
  input: GasCalcInput,
  store: CodeTableStore
): CalcOutput<GasCalcResult> {
  const table = store.getTable(
    input.code_family,
    input.edition,
    "gas_pipe_sizing"
  );

  if (!Number.isFinite(input.total_btuh) || input.total_btuh <= 0) {
    throw new OutOfRangeInputError(
      `total_btuh must be positive (received ${input.total_btuh}).`
    );
  }
  if (
    !Number.isFinite(input.developed_length_ft) ||
    input.developed_length_ft <= 0
  ) {
    throw new OutOfRangeInputError(
      `developed_length_ft must be positive (received ${input.developed_length_ft}).`
    );
  }

  const heatingValue =
    input.heating_value_btu_per_cf ?? table.data.heating_value_btu_per_cf;
  if (!Number.isFinite(heatingValue) || heatingValue <= 0) {
    throw new OutOfRangeInputError(
      `heating_value_btu_per_cf must be positive (received ${heatingValue}).`
    );
  }
  const requiredCfh = Number((input.total_btuh / heatingValue).toFixed(2));

  const uniqueLengths = Array.from(
    new Set(table.data.entries.map((e) => e.length_ft))
  ).sort((a, b) => a - b);

  const lookupLength = uniqueLengths.find(
    (len) => len >= input.developed_length_ft
  );
  if (lookupLength === undefined) {
    const maxLen = uniqueLengths[uniqueLengths.length - 1];
    throw new OutOfRangeInputError(
      `Developed length ${input.developed_length_ft} ft exceeds maximum tabulated length (${maxLen} ft).`,
      { developed_length_ft: input.developed_length_ft, max_length_ft: maxLen }
    );
  }

  const columnRows = table.data.entries
    .filter((e) => Math.abs(e.length_ft - lookupLength) <= 1e-6)
    .sort((a, b) => a.pipe_size_in - b.pipe_size_in);

  const match = columnRows.find((e) => e.max_cfh >= requiredCfh);
  if (!match) {
    const maxCap = columnRows[columnRows.length - 1]?.max_cfh ?? 0;
    throw new OutOfRangeInputError(
      `Demand of ${requiredCfh} CFH exceeds maximum capacity (${maxCap} CFH) at ${lookupLength} ft.`,
      { required_cfh: requiredCfh, lookup_length_ft: lookupLength, max_cfh: maxCap }
    );
  }

  return {
    result: {
      required_cfh: requiredCfh,
      lookup_length_ft: lookupLength,
      min_pipe_size_in: match.pipe_size_in,
      max_cfh_at_size: match.max_cfh,
      gas_type: table.data.gas_type,
      material: table.data.material,
      heating_value_btu_per_cf: heatingValue,
      inlet_pressure_note:
        table.data.inlet_pressure_note ??
        (table.data.inlet_pressure_inwc != null
          ? `${table.data.inlet_pressure_inwc} in. w.c. inlet`
          : null),
      specific_gravity: table.data.specific_gravity ?? null,
    },
    steps: [
      {
        step: 1,
        label: "Convert BTU/h demand to CFH",
        formula: `${input.total_btuh} BTU/h / ${heatingValue} BTU/cf`,
        value: `${requiredCfh} CFH`,
      },
      {
        step: 2,
        label: "Select next-higher tabulated length column",
        formula: `Smallest tabulated length >= ${input.developed_length_ft} ft`,
        value: `${lookupLength} ft`,
      },
      {
        step: 3,
        label: "Select minimum gas pipe diameter",
        formula: `max_cfh >= ${requiredCfh} CFH in ${lookupLength} ft column`,
        value: `${match.pipe_size_in} in (${match.max_cfh} CFH max)`,
      },
    ],
    assumptions: [
      `Gas table data read from "${table.title}" (${table.code_ref}).`,
      `Table basis: ${table.data.gas_type}, inlet ${table.data.inlet_pressure_note ?? (table.data.inlet_pressure_inwc != null ? `${table.data.inlet_pressure_inwc} in. w.c.` : "as tabulated")}, ${table.data.pressure_drop_inwc} in. w.c. pressure drop, ${table.data.material}${table.data.specific_gravity != null ? `, specific gravity ${table.data.specific_gravity}` : ""}. Other pressure/material/propane cases are separate tables and are not covered here.`,
      `Heating value ${heatingValue} Btu/cf is a local conversion assumption, not a code constant — use the serving gas supplier's value. Longest-length vs branch-length method and altitude adjustment are not checked here.`,
      ...(table.notes ? [`Table provenance: ${table.notes}`] : []),
    ],
    edition: {
      code_family: table.code_family,
      edition: table.edition,
      table_key: table.table_key,
      code_ref: table.code_ref,
      calc_version: CALC_ENGINE_VERSION,
    },
  };
}
