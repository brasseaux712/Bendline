import type {
  BlueprintWeight,
  DrawingExerciseSummary,
  Jurisdiction,
  Topic,
} from "./types";

export const SEED_JURISDICTIONS: Jurisdiction[] = [
  {
    id: "11111111-1111-4111-8111-111111111101",
    state: "TX",
    name: "Texas Journeyman Plumber",
    license_level: "journeyman",
    code_family: "IPC",
    edition: "2021",
    amendments_note:
      "Verify Texas State Board of Plumbing Examiners (TSBPE) adopted code rules and municipal amendments prior to exam scheduling.",
    exam_vendor: "TSBPE",
    question_count: 100,
    time_limit_min: 180,
    pass_pct: 70,
    open_book: false,
    allowed_refs: [],
    bulletin_url: "https://tsbpe.texas.gov/",
    last_verified_at: "2026-11-15T00:00:00Z",
  },
  {
    id: "11111111-1111-4111-8111-111111111102",
    state: "CA",
    name: "California Journeyman Plumber",
    license_level: "journeyman",
    code_family: "UPC",
    edition: "2024",
    amendments_note:
      "Verify California Plumbing Code (CPC, UPC-derived) state amendments and local AHJ rules prior to exam scheduling.",
    exam_vendor: "PSI",
    question_count: 100,
    time_limit_min: 180,
    pass_pct: 70,
    open_book: false,
    allowed_refs: [],
    bulletin_url: "https://www.cslb.ca.gov/",
    last_verified_at: "2026-11-15T00:00:00Z",
  },
  {
    id: "11111111-1111-4111-8111-111111111103",
    state: "CO",
    name: "Colorado Journeyman Plumber",
    license_level: "journeyman",
    code_family: "IPC",
    edition: "2021",
    amendments_note:
      "Verify Colorado State Plumbing Board adopted edition and PSI open-book reference restrictions prior to exam scheduling.",
    exam_vendor: "PSI",
    question_count: 80,
    time_limit_min: 210,
    pass_pct: 70,
    open_book: true,
    allowed_refs: ["2021 International Plumbing Code (IPC)"],
    bulletin_url: "https://dpo.colorado.gov/Plumbing",
    last_verified_at: "2026-11-15T00:00:00Z",
  },
  {
    id: "11111111-1111-4111-8111-111111111104",
    state: "WA",
    name: "Washington Journey Level Plumber (PL01)",
    license_level: "journeyman",
    code_family: "UPC",
    edition: "2015",
    amendments_note:
      "WA exam: 2015 UPC + Washington amendments (enforced code is 2021 UPC — different). Closed book, 3 parts at 70% each: 100 code/trade, 25 waste/vent sizing (Ch. 7), 25 water sizing (Ch. 6). Tables 702.1/610.3/610.4/610.10 provided; Table 703.2 is NOT provided — memorize it. WA amendment-specific question coverage: COULD NOT CONFIRM / in progress; diagnostic draws on UPC-family questions, not verified WA amendments.",
    exam_vendor: "PSI",
    question_count: 150,
    time_limit_min: 270,
    pass_pct: 70,
    open_book: false,
    allowed_refs: [
      "UPC Table 702.1 (provided at exam)",
      "UPC Table 610.3 (provided at exam)",
      "UPC Table 610.4 (provided at exam)",
      "UPC Table 610.10 (provided at exam)",
    ],
    bulletin_url: "https://lni.wa.gov/licensing-permits/plumbing/plumber-examination",
    last_verified_at: "2027-01-01T00:00:00Z",
  },
];

export const SEED_TOPICS: Topic[] = [
  {
    id: "22222222-2222-4222-8222-222222222201",
    slug: "admin-definitions",
    title: "Administration, Definitions & General Regulations",
    description:
      "Permits, inspections, code terminology, piping protection, hangers, supports, and general installation requirements.",
    display_order: 1,
  },
  {
    id: "22222222-2222-4222-8222-222222222202",
    slug: "fixtures-fittings",
    title: "Fixtures, Faucets & Fixture Fittings",
    description:
      "Minimum fixture counts, clearances, accessibility, water closet and urinal requirements, and supply/drain fittings.",
    display_order: 2,
  },
  {
    id: "22222222-2222-4222-8222-222222222203",
    slug: "water-heaters",
    title: "Water Heaters & Safety Devices",
    description:
      "Temperature and pressure relief valves, thermal expansion control, drain pans, combustion air, and venting clearances.",
    display_order: 3,
  },
  {
    id: "22222222-2222-4222-8222-222222222204",
    slug: "water-supply-distribution",
    title: "Water Supply & Distribution Sizing",
    description:
      "WSFU load calculations, pressure loss, velocity limits, pipe materials, shutoff valves, and hot water circulation.",
    display_order: 4,
  },
  {
    id: "22222222-2222-4222-8222-222222222205",
    slug: "backflow-cross-connection",
    title: "Backflow Prevention & Cross-Connection Control",
    description:
      "Air gaps, RPZ assemblies, PVB/SVB devices, double check valves, hazard classification, and testing intervals.",
    display_order: 5,
  },
  {
    id: "22222222-2222-4222-8222-222222222206",
    slug: "sanitary-drainage-dwv",
    title: "Sanitary Drainage & DWV Systems",
    description:
      "DFU sizing, minimum pipe slopes, fitting direction rules, cleanout spacing, offsets, and building drains/sewers.",
    display_order: 6,
  },
  {
    id: "22222222-2222-4222-8222-222222222207",
    slug: "vents-venting",
    title: "Vents & Venting Systems",
    description:
      "Trap arm distances, wet venting, circuit venting, stack venting, island fixture vents, AAVs, and vent terminals.",
    display_order: 7,
  },
  {
    id: "22222222-2222-4222-8222-222222222208",
    slug: "traps-interceptors",
    title: "Traps, Interceptors & Separators",
    description:
      "Trap seal depth, crown venting prohibition, grease interceptors, oil/sand separators, and indirect waste receptors.",
    display_order: 8,
  },
  {
    id: "22222222-2222-4222-8222-222222222209",
    slug: "storm-drainage",
    title: "Storm Drainage & Roof Drains",
    description:
      "Rainfall rate sizing, horizontal and vertical leader sizing, secondary emergency roof drains, and subdrains.",
    display_order: 9,
  },
  {
    id: "22222222-2222-4222-8222-222222222210",
    slug: "isometric-math-special",
    title: "Isometric Drawing, Plumbing Math & Special Piping",
    description:
      "Isometric riser interpretation, 45-degree rolling offsets, grade fall calculations, medical/fuel gas basics, and testing.",
    display_order: 10,
  },
];

const TOPIC_BLUEPRINT_WEIGHTS: Record<string, number> = {
  "22222222-2222-4222-8222-222222222201": 8,
  "22222222-2222-4222-8222-222222222202": 10,
  "22222222-2222-4222-8222-222222222203": 9,
  "22222222-2222-4222-8222-222222222204": 14,
  "22222222-2222-4222-8222-222222222205": 8,
  "22222222-2222-4222-8222-222222222206": 18,
  "22222222-2222-4222-8222-222222222207": 13,
  "22222222-2222-4222-8222-222222222208": 8,
  "22222222-2222-4222-8222-222222222209": 6,
  "22222222-2222-4222-8222-222222222210": 6,
};

export const SEED_BLUEPRINTS: BlueprintWeight[] = SEED_JURISDICTIONS.flatMap(
  (jur) =>
    SEED_TOPICS.map((topic) => ({
      jurisdiction_id: jur.id,
      topic_id: topic.id,
      weight_pct: TOPIC_BLUEPRINT_WEIGHTS[topic.id] ?? 10,
    }))
);

export const SEED_DRAWING_EXERCISES: DrawingExerciseSummary[] = [
  {
    id: "dddddddd-dddd-4ddd-8ddd-ddddddddddd1",
    jurisdiction_id: "11111111-1111-4111-8111-111111111101",
    title: "Single Bathroom Group Wet Vent Isometric",
    prompt_md:
      "Route the lavatory drain as a wet vent serving the bathtub and water closet before tying into the 3-inch building drain.",
    pipe_system: "dwv",
    code_family: "IPC",
    edition: "2021",
  },
  {
    id: "dddddddd-dddd-4ddd-8ddd-ddddddddddd2",
    jurisdiction_id: "11111111-1111-4111-8111-111111111102",
    title: "Island Sink Foot Vent & Relief Loop",
    prompt_md:
      "Build an isometric vent loop rising above the flood-level rim before dropping below the slab to tie into the vertical vent stack.",
    pipe_system: "vent",
    code_family: "UPC",
    edition: "2024",
  },
  {
    id: "dddddddd-dddd-4ddd-8ddd-ddddddddddd3",
    jurisdiction_id: "11111111-1111-4111-8111-111111111103",
    title: "Multi-Fixture Hot/Cold Trunk & Branch Riser",
    prompt_md:
      "Trace balanced hot and cold branches with isolation valves serving a water heater, lavatory, and shower riser.",
    pipe_system: "supply",
    code_family: "IPC",
    edition: "2021",
  },
  {
    id: "dddddddd-dddd-4ddd-8ddd-ddddddddddd4",
    jurisdiction_id: "11111111-1111-4111-8111-111111111104",
    title: "WA Waste & Vent Sizing Drawing (UPC Ch. 7 format)",
    prompt_md:
      "WA PL01 Part 2 format: size waste and vent piping for the building drawing. Closed book; Tables 702.1 provided, Table 703.2 not provided — recall it. 2015 UPC + WA amendments; amendment-specific sizing COULD NOT CONFIRM.",
    pipe_system: "dwv",
    code_family: "UPC",
    edition: "2015",
  },
  {
    id: "dddddddd-dddd-4ddd-8ddd-ddddddddddd5",
    jurisdiction_id: "11111111-1111-4111-8111-111111111104",
    title: "WA Water Sizing Drawing (UPC Ch. 6 format)",
    prompt_md:
      "WA PL01 Part 3 format: size water supply piping for the building drawing. Closed book; Tables 610.3/610.4/610.10 provided. 2015 UPC + WA amendments; amendment-specific sizing COULD NOT CONFIRM.",
    pipe_system: "supply",
    code_family: "UPC",
    edition: "2015",
  },
];

