import { describe, expect, it } from "vitest";
import seedTables from "../code-tables.seed.json";
import {
  type CodeTableRecord,
  MissingCodeTableError,
  OutOfRangeInputError,
  TABLE_SCHEMA_BY_KEY,
  calculateDfuTotal,
  calculateDrainSize,
  calculateGasPipeSize,
  calculateVentSize,
  calculateWsfuSupplySize,
  createCodeTableStore,
  formatEditionLabel,
  generateCalcPracticeQuestion,
} from "../index";

const records = seedTables as unknown as CodeTableRecord[];
const store = createCodeTableStore(records);

describe("bundled verified code-table seed", () => {
  it("contains 14 records that parse against the schemas, with provenance", () => {
    expect(records).toHaveLength(14);
    const keys = new Set<string>();
    for (const record of records) {
      const key = `${record.code_family}::${record.edition}::${record.table_key}`;
      expect(keys.has(key), key).toBe(false);
      keys.add(key);
      const parsed = TABLE_SCHEMA_BY_KEY[record.table_key].safeParse(
        record.data
      );
      expect(parsed.success, `${key}: ${JSON.stringify(parsed)}`).toBe(true);
      expect(record.verified_at).toBe("2027-01-01T00:00:00Z");
      expect(record.notes).toMatch(/Confidence: (Verified|Likely)/);
      expect(record.title.length).toBeGreaterThan(0);
      expect(record.code_ref.length).toBeGreaterThan(0);
    }
    // TX/CO share IPC 2021; CA is UPC 2024 (2025 CPC); WA is UPC 2015.
    for (const [family, edition] of [
      ["IPC", "2021"],
      ["UPC", "2024"],
      ["UPC", "2015"],
    ] as const) {
      for (const tableKey of [
        "dfu_fixtures",
        "drain_sizing",
        "vent_sizing",
        "wsfu_supply",
      ] as const) {
        expect(store.hasTable(family, edition, tableKey)).toBe(true);
      }
    }
    expect(store.hasTable("IPC", "2021", "gas_pipe_sizing")).toBe(true);
    expect(store.hasTable("UPC", "2024", "gas_pipe_sizing")).toBe(true);
    // WA gas deliberately absent: UPC Ch. 12 not adopted in WA.
    expect(store.hasTable("UPC", "2015", "gas_pipe_sizing")).toBe(false);
  });

  it("labels California as 2025 CPC / 2024 UPC without changing the key", () => {
    expect(formatEditionLabel("UPC", "2024", "CA")).toBe("2025 CPC / 2024 UPC");
    expect(formatEditionLabel("UPC", "2015", "WA")).toBe("UPC 2015");
    expect(formatEditionLabel("IPC", "2021", "TX")).toBe("IPC 2021");
  });

  it("calculates DFU totals for IPC 2021, UPC 2024 and UPC 2015", () => {
    const ipc = calculateDfuTotal(
      {
        code_family: "IPC",
        edition: "2021",
        items: [
          { fixture_key: "lavatory", count: 1 },
          { fixture_key: "water_closet_private_1_6_gpf", count: 1 },
        ],
      },
      store
    );
    expect(ipc.result.total_dfu).toBe(4);
    // WC min trap is not tabulated in IPC Table 709.1; lavatory 1.25 governs
    // the known minimum and the gap is surfaced.
    expect(ipc.result.min_trap_size_in).toBe(1.25);
    expect(ipc.assumptions.join(" ")).toMatch(/no tabulated minimum trap/);

    const ca = calculateDfuTotal(
      {
        code_family: "UPC",
        edition: "2024",
        items: [
          { fixture_key: "lavatory_private", count: 1 },
          { fixture_key: "water_closet_1_6_gpf_gravity_tank_private", count: 1 },
        ],
      },
      store
    );
    expect(ca.result.total_dfu).toBe(4);
    expect(ca.result.min_trap_size_in).toBe(3);

    const wa = calculateDfuTotal(
      {
        code_family: "UPC",
        edition: "2015",
        items: [
          { fixture_key: "lavatory_single__private", count: 1 },
          { fixture_key: "water_closet_1_6_gpf_gravity_tank__private", count: 1 },
        ],
      },
      store
    );
    expect(wa.result.total_dfu).toBe(4);
  });

  it("refuses fixtures with no fixed DFU instead of treating null as 0", () => {
    expect(() =>
      calculateDfuTotal(
        {
          code_family: "IPC",
          edition: "2021",
          items: [{ fixture_key: "floor_sink", count: 1 }],
        },
        store
      )
    ).toThrowError(OutOfRangeInputError);
    expect(() =>
      calculateDfuTotal(
        {
          code_family: "UPC",
          edition: "2024",
          items: [{ fixture_key: "receptor_indirect_waste_2", count: 1 }],
        },
        store
      )
    ).toThrowError(/no fixed DFU/);
  });

  it("sizes drains for each edition, including slope-null IPC branches", () => {
    // IPC horizontal fixture branches are not slope-keyed in Table 710.1(2):
    // 13 DFU needs 3 in (2.5 in caps at 12) at any entered slope.
    for (const slope of [0.25, 0.5]) {
      const out = calculateDrainSize(
        {
          code_family: "IPC",
          edition: "2021",
          total_dfu: 13,
          slope_in_per_ft: slope,
          system_kind: "horizontal_branch",
        },
        store
      );
      expect(out.result.min_pipe_size_in).toBe(3);
      expect(out.result.table_slope_in_per_ft).toBeNull();
    }

    for (const edition of ["2024", "2015"]) {
      const out = calculateDrainSize(
        {
          code_family: "UPC",
          edition,
          total_dfu: 12,
          slope_in_per_ft: 0.25,
          system_kind: "horizontal_branch",
        },
        store
      );
      expect(out.result.min_pipe_size_in).toBe(3);
      expect(out.result.max_dfu_at_size).toBe(35);
      expect(out.assumptions.join(" ")).toMatch(/water closets/);
    }

    // WA derived 1/8 in/ft rows (note 5, x0.8): 4 in building drain = 172.
    const waReduced = calculateDrainSize(
      {
        code_family: "UPC",
        edition: "2015",
        total_dfu: 100,
        slope_in_per_ft: 0.125,
        system_kind: "building_drain",
      },
      store
    );
    expect(waReduced.result.min_pipe_size_in).toBe(4);
    expect(waReduced.result.max_dfu_at_size).toBe(172);
  });

  it("selects IPC stack capacity by branch_interval_basis", () => {
    const oneInterval = calculateDrainSize(
      {
        code_family: "IPC",
        edition: "2021",
        total_dfu: 50,
        slope_in_per_ft: 0,
        system_kind: "vertical_stack",
        branch_interval_basis: "one_branch_interval",
      },
      store
    );
    // 3-in stack, one branch interval caps at 20 DFU, so 50 DFU steps up.
    expect(oneInterval.result.min_pipe_size_in).toBeGreaterThan(3);
    expect(oneInterval.result.branch_interval_basis).toBe(
      "one_branch_interval"
    );

    const totalStack = calculateDrainSize(
      {
        code_family: "IPC",
        edition: "2021",
        total_dfu: 50,
        slope_in_per_ft: 0,
        system_kind: "vertical_stack",
        branch_interval_basis: "stack_greater_than_three_branch_intervals",
      },
      store
    );
    // Same load, >3-interval column: 3 in caps at 72 DFU.
    expect(totalStack.result.min_pipe_size_in).toBe(3);
    expect(totalStack.result.max_dfu_at_size).toBe(72);

    // Default basis is the total-stack-load column, reported in the result.
    const defaulted = calculateDrainSize(
      {
        code_family: "IPC",
        edition: "2021",
        total_dfu: 50,
        slope_in_per_ft: 0,
        system_kind: "vertical_stack",
      },
      store
    );
    expect(defaulted.result.branch_interval_basis).toBe(
      "stack_greater_than_three_branch_intervals"
    );
    expect(defaulted.result.min_pipe_size_in).toBe(3);

    expect(() =>
      calculateDrainSize(
        {
          code_family: "IPC",
          edition: "2021",
          total_dfu: 50,
          slope_in_per_ft: 0,
          system_kind: "vertical_stack",
          branch_interval_basis: "bogus",
        },
        store
      )
    ).toThrowError(OutOfRangeInputError);
  });

  it("sizes vents in IPC stack mode and UPC DFU/length mode", () => {
    const ipc = calculateVentSize(
      {
        code_family: "IPC",
        edition: "2021",
        soil_stack_size_in: 3,
        total_dfu: 20,
        developed_length_ft: 45,
      },
      store
    );
    expect(ipc.result.vent_mode).toBe("stack_table");
    expect(ipc.result.min_vent_size_in).toBe(2);

    for (const edition of ["2024", "2015"]) {
      const upc = calculateVentSize(
        {
          code_family: "UPC",
          edition,
          soil_stack_size_in: 3,
          total_dfu: 20,
          developed_length_ft: 45,
        },
        store
      );
      expect(upc.result.vent_mode).toBe("dfu_length_table");
      expect(upc.result.min_vent_size_in).toBe(2);
      expect(upc.result.min_required_vent_in).toBe(1.5);
    }

    // Half-diameter minimum beats the table: 1 DFU/10 ft on a 4-in stack
    // would table-size at 1-1/4 in, but the rule requires >=2 in.
    const floored = calculateVentSize(
      {
        code_family: "UPC",
        edition: "2015",
        soil_stack_size_in: 4,
        total_dfu: 1,
        developed_length_ft: 10,
      },
      store
    );
    expect(floored.result.min_vent_size_in).toBe(2);
  });

  it("returns WSFU partials for UPC and total+demand for IPC", () => {
    for (const [edition, fixture] of [
      ["2024", "lavatory_private"],
      ["2015", "lavatory__private"],
    ] as const) {
      // Lavatory has no flush distinction in Table 610.3; it must count
      // even when flushometer is the selected supply type.
      const out = calculateWsfuSupplySize(
        {
          code_family: "UPC",
          edition,
          supply_type: "flushometer",
          material: "",
          items: [{ fixture_key: fixture, count: 2 }],
        },
        store
      );
      expect(out.result.total_wsfu).toBe(2);
      expect(out.result.demand_gpm).toBeNull();
      expect(out.result.min_pipe_size_in).toBeNull();
      expect(out.result.partial).toBe(true);
      expect(out.assumptions.join(" ")).toMatch(/Table 610\.4/);
    }

    const ipc = calculateWsfuSupplySize(
      {
        code_family: "IPC",
        edition: "2021",
        supply_type: "flush_tank",
        material: "",
        items: [{ fixture_key: "lavatory_public", count: 5 }],
      },
      store
    );
    expect(ipc.result.total_wsfu).toBe(10);
    expect(ipc.result.demand_gpm).toBe(14.6);
    // Appendix E has no pipe-size/max-gpm table: partial, not invented.
    expect(ipc.result.min_pipe_size_in).toBeNull();
    expect(ipc.result.partial).toBe(true);
    expect(ipc.assumptions.join(" ")).toMatch(/friction-loss/);
  });

  it("refuses UPC flushometer fixtures with cumulative Table 610.10 values", () => {
    expect(() =>
      calculateWsfuSupplySize(
        {
          code_family: "UPC",
          edition: "2024",
          supply_type: "flushometer",
          material: "",
          items: [
            {
              fixture_key: "urinal_1_0_gpf_flushometer_valve_public",
              count: 2,
            },
          ],
        },
        store
      )
    ).toThrowError(/Table 610\.10/);
  });

  it("sizes gas for IPC/CA with editable heating value; WA gas is absent", () => {
    const ipc = calculateGasPipeSize(
      {
        code_family: "IPC",
        edition: "2021",
        total_btuh: 120000,
        developed_length_ft: 40,
      },
      store
    );
    expect(ipc.result.required_cfh).toBe(120);
    expect(ipc.result.min_pipe_size_in).toBe(0.75);
    expect(ipc.result.inlet_pressure_note).toMatch(/Less than 2 psi/);
    expect(ipc.assumptions.join(" ")).not.toMatch(/null in\. w\.c\./);

    // CA default heating value 1100: 88,000 BTU/h = 80 CFH -> 1/2 in at
    // 40 ft (81 CFH cap). Overriding to 1000 gives 88 CFH -> 3/4 in.
    const caDefault = calculateGasPipeSize(
      {
        code_family: "UPC",
        edition: "2024",
        total_btuh: 88000,
        developed_length_ft: 40,
      },
      store
    );
    expect(caDefault.result.heating_value_btu_per_cf).toBe(1100);
    expect(caDefault.result.min_pipe_size_in).toBe(0.5);

    const caOverride = calculateGasPipeSize(
      {
        code_family: "UPC",
        edition: "2024",
        total_btuh: 88000,
        developed_length_ft: 40,
        heating_value_btu_per_cf: 1000,
      },
      store
    );
    expect(caOverride.result.required_cfh).toBe(88);
    expect(caOverride.result.min_pipe_size_in).toBe(0.75);

    expect(() =>
      calculateGasPipeSize(
        {
          code_family: "UPC",
          edition: "2015",
          total_btuh: 88000,
          developed_length_ft: 40,
        },
        store
      )
    ).toThrowError(MissingCodeTableError);
  });

  it("generator never builds questions from null/partial data", () => {
    // WSFU pipe-size questions are ungradeable for every seeded edition
    // (UPC 610.4 method; IPC Appendix E friction charts).
    for (const [family, edition] of [
      ["IPC", "2021"],
      ["UPC", "2024"],
      ["UPC", "2015"],
    ] as const) {
      expect(() =>
        generateCalcPracticeQuestion({
          calcType: "wsfu",
          code_family: family,
          edition,
          store,
          seed: 7,
        })
      ).toThrowError(OutOfRangeInputError);
    }

    // DFU/drain/vent generate across editions and seeds; gas where seeded.
    for (const [family, edition] of [
      ["IPC", "2021"],
      ["UPC", "2024"],
      ["UPC", "2015"],
    ] as const) {
      for (const calcType of ["dfu", "drain", "vent"] as const) {
        for (let seed = 1; seed <= 20; seed += 1) {
          const q = generateCalcPracticeQuestion({
            calcType,
            code_family: family,
            edition,
            store,
            seed,
          });
          expect(q.options).toHaveLength(4);
          expect(q.optionValues[q.correct_index]).toBeGreaterThan(0);
        }
      }
    }
    for (const [family, edition] of [
      ["IPC", "2021"],
      ["UPC", "2024"],
    ] as const) {
      const q = generateCalcPracticeQuestion({
        calcType: "gas",
        code_family: family,
        edition,
        store,
        seed: 11,
      });
      expect(q.options).toHaveLength(4);
    }
    expect(() =>
      generateCalcPracticeQuestion({
        calcType: "gas",
        code_family: "UPC",
        edition: "2015",
        store,
        seed: 11,
      })
    ).toThrowError(MissingCodeTableError);
  });
});
