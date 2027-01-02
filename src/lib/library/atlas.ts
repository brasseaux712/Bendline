import type { CodeFamily } from "@/lib/domain/types";

export interface LibraryArticle {
  slug: string;
  topicSlug: string;
  title: string;
  summary: string;
  body: string[];
  examCue: string;
  families: CodeFamily[];
}

export interface TranslatorCard {
  id: string;
  concept: string;
  ipc: string;
  upc: string;
  studyNote: string;
}

export const LIBRARY_ARTICLES: LibraryArticle[] = [
  {
    slug: "admin-field-control",
    topicSlug: "admin-definitions",
    title: "Administration, permits, and protection of work",
    summary:
      "Licensing exams start with who may do the work, when inspection happens, and how piping is protected in the building.",
    body: [
      "Treat administration questions as job-control questions: permit timing, inspection sequence, and the difference between a listed product and an approved alternate.",
      "Piping through concrete, masonry, or dissimilar metals is a protection problem. Sleeve, wrap, or isolate the pipe so the building cannot cut, crush, or corrode it.",
      "Support spacing and expansion are installation questions. A correct answer usually keeps the pipe aligned, drained, and free to move without stressing joints.",
    ],
    examCue: "If two answers sound legal, pick the one that preserves inspection access and protects the piping.",
    families: ["IPC", "UPC"],
  },
  {
    slug: "fixture-clearance-support",
    topicSlug: "fixtures-fittings",
    title: "Fixtures, clearances, and structural support",
    summary:
      "Fixture questions mix occupant use, structural load, and the drain or supply connection behind the fixture.",
    body: [
      "Wall-hung fixtures need a carrier or blocking. Drywall anchors are not a drainage strategy.",
      "Clearances exist so a person can use the fixture and so service work does not require demolition.",
      "Accessible fixtures add reach, seat, and control rules. Read the stem for occupancy before you pick a dimension.",
    ],
    examCue: "Separate the fixture body from the piping: support the fixture, then protect the trap and supply.",
    families: ["IPC", "UPC"],
  },
  {
    slug: "water-heater-relief",
    topicSlug: "water-heaters",
    title: "Water heaters, relief, and discharge",
    summary:
      "Heater items usually fail on relief valves, discharge piping, pans, or combustion air rather than on tank volume.",
    body: [
      "A temperature-and-pressure relief valve protects the vessel. The discharge path must stay full-size, gravity-drained, and visible at the termination.",
      "Thermal expansion control appears when the building has a closed water system. The exam wants the expansion device on the cold side of the heater.",
      "A drain pan is about leak path, not about catching relief discharge. Do not mix those two jobs.",
    ],
    examCue: "Follow the relief discharge from the valve to a safe, visible termination before you look at tank size.",
    families: ["IPC", "UPC"],
  },
  {
    slug: "supply-wsfu-pressure",
    topicSlug: "water-supply-distribution",
    title: "Water supply loads and pressure",
    summary:
      "Supply questions ask you to total fixture demand, then respect pressure, velocity, and the sizing method in your book.",
    body: [
      "Start with fixture units from the table that matches your edition. Private and public occupancies are not interchangeable.",
      "IPC Appendix E converts demand through a curve. UPC supply sizing uses a different path: fixture units, then Table 610.4 pressure, developed length, and meter size. Bendline will not invent a UPC pipe size from WSFU alone.",
      "Hot and cold splits matter when the table prints them. A flushometer fixture may have no per-fixture WSFU at all.",
    ],
    examCue: "Write the occupancy and flush type before you add fixture units.",
    families: ["IPC", "UPC"],
  },
  {
    slug: "backflow-hazard",
    topicSlug: "backflow-cross-connection",
    title: "Backflow hazard and device selection",
    summary:
      "Backflow items are hazard-classification questions first and device-name questions second.",
    body: [
      "Ask whether the downstream water can return and whether that water is a health hazard. The device follows the hazard, not the other way around.",
      "Air gaps are assemblies of space, not fittings. A hose bibb vacuum breaker is not a substitute for a high-hazard continuous-pressure condition.",
      "Testable assemblies need access. If the stem hides the device, the installation is already wrong.",
    ],
    examCue: "Name the hazard, then name the device that is listed for that hazard and pressure condition.",
    families: ["IPC", "UPC"],
  },
  {
    slug: "dwv-slope-fittings",
    topicSlug: "sanitary-drainage-dwv",
    title: "Sanitary drainage, slope, and fittings",
    summary:
      "DWV scoring rewards directional fittings, correct slope, cleanouts, and a drain that can actually carry the fixture load.",
    body: [
      "Horizontal drainage wants fittings that keep flow moving downstream. A fitting that can dam solids is the usual trap answer.",
      "Slope is a fall-per-foot problem. Convert the run length, then check that the pipe size can carry the DFU at that slope.",
      "Cleanouts exist so the system can be rodded. A cleanout that cannot be reached is not a cleanout.",
    ],
    examCue: "Draw the flow arrow first. Fitting direction and slope both follow that arrow.",
    families: ["IPC", "UPC"],
  },
  {
    slug: "vent-paths",
    topicSlug: "vents-venting",
    title: "Venting paths and terminals",
    summary:
      "Vent questions fail when the trap can siphon, the vent is too small, or the terminal cannot breathe outdoors.",
    body: [
      "Every trap needs a vent path that protects the seal. Island, wet, circuit, and stack vents are different geometries for the same job.",
      "IPC vent sizing keys on the stack, DFU, and developed length. UPC vent sizing keys on DFU and length from the drainage table, then a minimum diameter rule.",
      "A vent terminal has clearance rules from openings, intakes, and the roof. Height above the roof is not the only check.",
    ],
    examCue: "Trace air from the trap to outdoors. If the path drops below the trap weir without a legal wet vent, start over.",
    families: ["IPC", "UPC"],
  },
  {
    slug: "traps-interceptors",
    topicSlug: "traps-interceptors",
    title: "Traps, seals, and interceptors",
    summary:
      "Trap questions are seal-depth, prohibited trap types, and interceptor duty for grease, oil, or sand.",
    body: [
      "A trap seal is a water barrier. S-traps, crown vents, and drum traps are common prohibited patterns.",
      "The trap belongs close to the fixture outlet. A long trap arm without a vent becomes a siphon problem.",
      "Interceptors are sized and vented for the waste they collect. A kitchen grease interceptor is not a building drain substitute.",
    ],
    examCue: "If the seal can be lost by siphon, backpressure, or evaporation, the trap design is incomplete.",
    families: ["IPC", "UPC"],
  },
  {
    slug: "storm-leaders",
    topicSlug: "storm-drainage",
    title: "Storm drainage and roof drains",
    summary:
      "Storm items convert rainfall and roof area into leader and drain sizes, then add overflow protection.",
    body: [
      "Primary roof drains carry the design storm. Secondary or overflow drains keep water from ponding if the primary inlet clogs.",
      "Horizontal storm piping and vertical leaders use different capacity tables. Do not size a leader from a horizontal drain row.",
      "Storm and sanitary systems stay separate unless the adopted code and local rules expressly allow a combined path.",
    ],
    examCue: "Find the rainfall rate and whether the pipe is a leader or a horizontal drain before you size it.",
    families: ["IPC", "UPC"],
  },
  {
    slug: "isometric-math",
    topicSlug: "isometric-math-special",
    title: "Isometric reading and plumbing math",
    summary:
      "Drawing and math items test whether you can see the pipe in three dimensions and compute offsets, grade, and pressure.",
    body: [
      "An isometric drawing keeps the three axes readable. Vertical is vertical; the other two axes sit at 30 degrees.",
      "A 45-degree offset uses the constant 1.414. A rolling offset first finds the true offset, then applies that constant.",
      "Grade is rise or fall over run. Water pressure uses 0.433 psi per foot of head. Keep units consistent before you multiply.",
    ],
    examCue: "Write the known numbers with units, then convert once. Most math misses are unit misses.",
    families: ["IPC", "UPC"],
  },
];

export const TRANSLATOR_CARDS: TranslatorCard[] = [
  {
    id: "building-drain",
    concept: "Lowest horizontal drain leaving the building",
    ipc: "IPC language: building drain, then building sewer after the connection outside.",
    upc: "UPC language: building drain, then building sewer, with UPC loading tables for each segment.",
    studyNote: "The geometry is similar. The loading table and slope notes are not.",
  },
  {
    id: "fixture-units",
    concept: "Drainage load from a fixture",
    ipc: "IPC Table 709.1 assigns DFU and, for some fixtures, a minimum trap size.",
    upc: "UPC Table 702.1 assigns DFU by fixture and occupancy. California uses the CPC adoption of that table.",
    studyNote: "Never carry an IPC DFU into a UPC problem, even when the fixture name matches.",
  },
  {
    id: "vent-table",
    concept: "How a vent is sized",
    ipc: "IPC Table 906.1 sizes stack vents and vent stacks from stack diameter, DFU, and developed length.",
    upc: "UPC sizes vents from Table 703.2 vent rows plus the Section 904 minimum-diameter rule. There is no soil-stack column.",
    studyNote: "If a Washington item asks for vent size, remember Table 703.2 is not in the exam packet.",
  },
  {
    id: "water-sizing",
    concept: "From fixture demand to pipe size",
    ipc: "IPC Appendix E totals WSFU and estimates demand. Pipe size then follows friction-loss charts, not a single max-gpm table.",
    upc: "UPC Table 610.3 totals WSFU. Pipe size uses Table 610.4 with pressure, developed length, and meter size.",
    studyNote: "A WSFU total is not a pipe size in either book. Finish the method your state actually tests.",
  },
  {
    id: "wet-vent",
    concept: "A drain that also vents another fixture",
    ipc: "IPC wet venting has its own fixture, size, and length limits.",
    upc: "UPC wet venting uses UPC geometry and size limits. Island fixture venting is a separate pattern.",
    studyNote: "Do not import an IPC wet-vent layout into a UPC drawing, or the reverse.",
  },
];

export function articlesForFamily(family: CodeFamily): LibraryArticle[] {
  return LIBRARY_ARTICLES.filter((article) => article.families.includes(family));
}
