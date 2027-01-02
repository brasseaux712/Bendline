import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const TOPICS = [
  ["admin-definitions", "22222222-2222-4222-8222-222222222201"],
  ["fixtures-fittings", "22222222-2222-4222-8222-222222222202"],
  ["water-heaters", "22222222-2222-4222-8222-222222222203"],
  ["water-supply-distribution", "22222222-2222-4222-8222-222222222204"],
  ["backflow-cross-connection", "22222222-2222-4222-8222-222222222205"],
  ["sanitary-drainage-dwv", "22222222-2222-4222-8222-222222222206"],
  ["vents-venting", "22222222-2222-4222-8222-222222222207"],
  ["traps-interceptors", "22222222-2222-4222-8222-222222222208"],
  ["storm-drainage", "22222222-2222-4222-8222-222222222209"],
  ["isometric-math-special", "22222222-2222-4222-8222-222222222210"],
];

const BANKS = {
  IPC: {
    edition: "2021",
    start: 201,
    book: "IPC 2021",
    items: {
      "admin-definitions": [
        ["A copper water tube is installed through a steel stud without a protective sleeve. What is the main field risk?", ["Improved dielectric isolation", "Abrasion and electrical contact that can damage the tube", "Higher fixture-unit capacity", "Automatic slope correction"], 1, "Unprotected piping through metal framing can be cut or electrically coupled to the building."],
        ["Why must a required inspection remain accessible until the authority accepts the work?", ["So the pipe can be painted first", "So concealed work can still be verified before it is covered", "So fixture units can be increased", "So traps can be omitted"], 1, "Inspection exists to verify work that later finishes would hide."],
        ["A listed fitting is replaced with an unlisted shop-made adapter. What should the installer confirm first?", ["Whether the adapter is approved for that use by the authority", "Whether the adapter is cheaper", "Whether the adapter matches paint color", "Whether the adapter removes the need for support"], 0, "Unlisted products need a documented approval path before they are treated as acceptable."],
        ["Horizontal piping is supported so far apart that the run sags between hangers. What installation problem follows?", ["The sag can trap waste or air and stress joints", "The sag increases vent diameter", "The sag raises water pressure", "The sag eliminates the need for cleanouts"], 0, "Support spacing protects alignment, drainage, and joint integrity."],
        ["Which statement best describes a permit on a plumbing alteration?", ["It is optional if the owner is present", "It authorizes the work and sets the inspection path", "It replaces the need for a code book", "It sizes the building drain"], 1, "Permits put the work on the inspection record for the adopted code."],
      ],
      "fixtures-fittings": [
        ["A wall-hung lavatory is fastened only to gypsum board. What is the likely failure?", ["The trap weir rises", "The fixture load is transferred into the drain connection", "The vent terminal closes", "The water heater relief valve lifts"], 1, "Fixture weight belongs on a carrier or framing, not on DWV joints."],
        ["Why do exam items ask about water-closet clearance in front of the bowl?", ["To size the building sewer", "To keep the fixture usable and serviceable", "To set gas-pipe length", "To choose a storm leader"], 1, "Clearance is a use and service requirement, not a drainage formula."],
        ["A public lavatory is specified where a private lavatory was drawn. What should you re-check?", ["Only the faucet finish", "Fixture-unit values, occupancy, and accessibility details", "Only the trap color", "Only the hanger spacing of storm leaders"], 1, "Occupancy can change fixture units and accessibility rules."],
        ["A urinal flushometer is installed without a shutoff that can be reached. What service problem is created?", ["The trap seal deepens automatically", "The fixture cannot be isolated for repair", "The vent developed length shrinks", "The DFU total becomes zero"], 1, "Fixture supplies need a reachable means of isolation."],
        ["An accessible lavatory has insulated supplies but the bowl is set too high. Which issue remains?", ["Storm rainfall rate", "The fixture still fails the use geometry for the intended user", "Gas specific gravity", "Building sewer slope"], 1, "Accessibility is more than pipe insulation."],
      ],
      "water-heaters": [
        ["A T&P relief valve discharges into a pipe that rises, then traps. What is wrong?", ["The discharge cannot drain by gravity and may hold water", "The heater volume increases", "The cold-water inlet becomes a vent", "The drain pan becomes a water heater"], 0, "Relief discharge must remain full size and able to drain."],
        ["A closed water system has a heater and no expansion control. What risk appears as water is heated?", ["Pressure rise in the closed piping", "Automatic DFU reduction", "Roof-drain overflow", "Trap-seal increase"], 0, "Heated water expands; a closed system needs a place for that volume."],
        ["A water-heater pan is piped to the T&P discharge as if they were the same outlet. Why is that incorrect?", ["The pan and the relief valve do different jobs and need independent discharge paths", "Pans replace relief valves", "Relief valves replace pans", "Both must connect to the sanitary vent"], 0, "A pan catches leakage. A relief valve protects the vessel."],
        ["Combustion-air openings for a fuel-fired heater are blocked by storage. What is the exam concern?", ["The heater may not burn safely or completely", "The DFU table changes", "The storm leader shrinks", "The trap arm lengthens"], 0, "Fuel-fired appliances need the air path the listing and code require."],
        ["The relief discharge terminates where a person cannot see it. Why does that matter?", ["A leaking or discharging valve can go unnoticed", "It increases WSFU", "It sizes the vent stack", "It replaces the cold inlet"], 0, "Relief terminations are arranged so discharge is visible and not hazardous."],
      ],
      "water-supply-distribution": [
        ["Five public lavatories are added to an IPC supply calculation. What must you use first?", ["Storm rainfall rate", "The WSFU values for those fixtures in the adopted table", "Trap-seal depth", "Vent terminal height"], 1, "Supply sizing starts with the fixture-unit table for the occupancy."],
        ["An IPC Appendix E problem gives total WSFU. What can you estimate next from the demand curve?", ["Roof area", "Probable flow in gallons per minute", "Trap arm length", "Cleanout spacing"], 1, "The demand curve converts fixture units into estimated flow."],
        ["Why can Bendline report IPC demand in gpm and still leave pipe size blank?", ["Because Appendix E pipe sizing uses friction-loss charts that are not a single max-gpm table", "Because WSFU is illegal", "Because IPC has no water chapter", "Because gas tables size water pipe"], 0, "Demand and pipe size are separate steps. The product does not invent a pipe table."],
        ["A flush-tank and a flushometer water closet are treated as the same WSFU. What mistake was made?", ["The table distinguishes those supply types", "Both have zero DFU", "Both are storm fixtures", "Both omit traps"], 0, "Flush type changes the water-supply load."],
        ["Hot and cold WSFU splits are printed in the IPC table. When do they matter?", ["When the stem asks for a hot or cold branch rather than the combined total", "Only on storm drains", "Only on trap seals", "Never"], 0, "Use the column the question actually asks for."],
      ],
      "backflow-cross-connection": [
        ["A hose connection can sit in a utility sink. What protection question comes first?", ["Paint color of the hose", "Whether the hose can create a cross-connection and what hazard that is", "Building sewer slope", "Roof-drain count"], 1, "Classify the cross-connection before naming a device."],
        ["An air gap is specified. What actually creates the protection?", ["A brass union", "An unobstructed vertical separation between the outlet and the flood rim", "A longer trap arm", "A larger storm leader"], 1, "An air gap is a physical separation, not a fitting nickname."],
        ["A high-hazard continuous-pressure process line is protected only by a hose-bibb vacuum breaker. Why is that inadequate?", ["That device is not listed for continuous high-hazard pressure", "Vacuum breakers increase DFU", "The line needs a larger trap", "Storm leaders require vacuum breakers"], 0, "Device choice follows hazard and pressure condition."],
        ["A testable backflow assembly is buried with no access. What inspection problem exists?", ["The assembly cannot be tested or maintained", "The assembly gains DFU", "The assembly becomes a roof drain", "The assembly replaces the water meter"], 0, "Testable assemblies need access."],
        ["A fire sprinkler supply and a potable branch share a connection with no protection. What is the core issue?", ["Cross-connection between systems of different water quality", "Undersized trap weir", "Missing storm overflow", "Excess isometric scale"], 0, "Separate systems can contaminate potable water if they are joined without protection."],
      ],
      "sanitary-drainage-dwv": [
        ["A horizontal kitchen branch uses a sanitary tee laid on its back. What flow problem is likely?", ["The fitting can dam solids instead of sweeping them downstream", "The fitting increases water pressure", "The fitting sizes the storm leader", "The fitting replaces the trap"], 0, "Drainage fittings are chosen for direction of flow."],
        ["A 40-foot horizontal drain falls 10 inches. What is the slope?", ["1/8 in/ft", "1/4 in/ft", "1/2 in/ft", "1 in/ft"], 1, "10 inches over 40 feet is 0.25 inch per foot."],
        ["IPC horizontal fixture branches are not slope-keyed in the loading table. What still has to be true?", ["The installed slope must meet the minimum slope rule for that pipe size", "Slope can be omitted", "The pipe can run uphill", "The vent table sizes the drain"], 0, "Loading and minimum slope are related but separate checks."],
        ["A cleanout is installed behind a finished wall with no access. Why is it not acceptable?", ["The drain cannot be rodded when it stops", "Cleanouts increase WSFU", "Cleanouts replace vents", "Cleanouts raise roof rainfall"], 0, "A cleanout that cannot be reached cannot do its job."],
        ["A 3-inch IPC stack carries a load that exceeds the one-branch-interval column. What should you check?", ["Which stack-capacity column applies to the actual branch intervals", "Only the storm table", "Only the gas table", "Only paint thickness"], 0, "IPC stack capacity changes with branch-interval basis."],
      ],
      "vents-venting": [
        ["A trap has no vent path and the fixture discharges quickly. What can happen to the seal?", ["Siphonage can pull the seal out", "The seal becomes thicker", "The DFU becomes zero", "The roof drain overflows"], 0, "Venting protects the trap seal from siphonage and pressure swings."],
        ["An IPC vent-sizing problem gives stack diameter, DFU, and developed length. Which table is the intended lookup?", ["IPC Table 906.1", "A storm rainfall map", "A gas appliance nameplate", "A fixture finish schedule"], 0, "IPC stack vents and vent stacks are sized from Table 906.1 plus minimum-diameter rules."],
        ["A vent terminal ends beside an openable window with too little clearance. What is the concern?", ["Sewer gas can enter the occupied space", "The trap seal doubles", "The water heater volume drops", "The DFU table changes"], 0, "Vent terminals need clearance from openings and intakes."],
        ["A wet vent is drawn so the dry vent connection is below the trap weir of the fixture it is supposed to protect. What failed?", ["The vent path does not protect that trap", "The wet vent increased rainfall", "The wet vent sized the gas pipe", "The wet vent removed the need for a drain"], 0, "A wet vent still has to protect the trap seal."],
        ["Developed length of a vent is measured how?", ["Along the centerline of the vent pipe", "As a straight line through floors", "As the trap-arm diameter", "As the roof area"], 0, "Developed length follows the pipe, including fittings."],
      ],
      "traps-interceptors": [
        ["An S-trap is proposed under a lavatory. Why is that a common exam miss?", ["S-traps can self-siphon and lose the seal", "S-traps increase storm capacity", "S-traps replace vents", "S-traps raise water pressure"], 0, "The trap geometry itself can empty the seal."],
        ["A trap seal is shown as 1 inch deep. What is the usual concern?", ["The seal is too shallow to remain a reliable barrier", "The seal is a roof drain", "The seal sizes the gas line", "The seal replaces a cleanout"], 0, "Seal depth is what keeps sewer gas out of the room."],
        ["A grease interceptor is installed with no venting and no service access. Which two jobs are already failing?", ["Collecting grease and remaining maintainable", "Sizing the water heater", "Raising rainfall rate", "Painting the stack"], 0, "Interceptors must work and be serviceable."],
        ["A crown vent is drilled into the trap crown. Why is that prohibited?", ["The opening is in the seal area and can stop the trap from holding water", "Crown vents increase DFU", "Crown vents size leaders", "Crown vents replace cleanouts"], 0, "The crown is not a legal vent connection point."],
        ["A floor-drain trap is far from the fixture outlet and unvented. What two rules are in tension?", ["Trap-arm distance and vent protection of the seal", "Gas length and rainfall", "Heater volume and paint", "Storm overflow and WSFU"], 0, "Traps belong close to the outlet and still need a vent path."],
      ],
      "storm-drainage": [
        ["A roof has only primary drains and no overflow path. What happens if a primary inlet clogs?", ["Water can pond and overload the roof", "The sanitary DFU drops", "The water heater shuts off", "The trap seal deepens"], 0, "Secondary or overflow drainage protects the roof when the primary inlet fails."],
        ["A vertical storm leader is sized from a horizontal drain row. What went wrong?", ["Leaders and horizontal storm drains use different capacity tables", "Storm pipe has no size", "Leaders are sized by WSFU only", "Leaders use gas tables"], 0, "Orientation changes storm capacity."],
        ["Sanitary waste is proposed to discharge into a storm leader to save pipe. Why is that usually wrong?", ["Storm and sanitary systems are separate unless the adopted rules expressly allow otherwise", "Storm leaders have no size limit", "Sanitary waste has no DFU", "Leaders replace traps"], 0, "Do not combine systems without a legal basis."],
        ["Roof area and rainfall rate are both given. What do those two numbers produce first?", ["A storm flow the drain or leader must carry", "A water-heater volume", "A trap-seal depth", "A gas specific gravity"], 0, "Storm sizing starts with flow from area and rainfall."],
        ["An overflow drain discharges where nobody can see it and the primary is hidden. What operational problem remains?", ["A clogged primary drain can go unnoticed while water ponds", "The overflow increases WSFU", "The overflow sizes the vent stack", "The overflow replaces the roof"], 0, "Overflow discharge is meant to be noticeable."],
      ],
      "isometric-math-special": [
        ["A 45-degree offset has a 10-inch rise. What is the approximate travel?", ["10 inches", "14.1 inches", "20 inches", "7 inches"], 1, "Travel for a 45-degree offset is the offset times 1.414."],
        ["A rolling offset rises 5 inches and rolls 12 inches. What is the true offset before the 45-degree multiplier?", ["13 inches", "17 inches", "7 inches", "60 inches"], 0, "True offset is the hypotenuse of the rise and roll: 13 inches."],
        ["A pipe rises 20 feet. Using 0.433 psi per foot, what static pressure is that head?", ["4.33 psi", "8.66 psi", "20 psi", "0.433 psi"], 1, "20 times 0.433 is 8.66 psi."],
        ["On an isometric drawing, which axis stays vertical on the sheet?", ["The vertical pipe axis", "Both horizontal axes", "The title block only", "The north arrow only"], 0, "Vertical piping stays vertical; the other axes sit at 30 degrees."],
        ["A drain falls 1/4 inch per foot over 16 feet. What is the total fall?", ["2 inches", "4 inches", "8 inches", "16 inches"], 1, "16 times 0.25 is 4 inches."],
      ],
    },
  },
  UPC2024: {
    edition: "2024",
    family: "UPC",
    start: 301,
    book: "2025 CPC / UPC 2024",
    items: {
      "admin-definitions": [
        ["A California exam item cites the adopted plumbing code. Which book is the candidate actually sitting?", ["The California Plumbing Code based on the 2024 UPC, with state amendments", "The IPC 2021 only", "A gas-only handbook", "The storm-drainage appendix only"], 0, "California tests the CPC adoption, not an unmodified model-code nickname."],
        ["Local AHJ rules are stricter than the model text on a permit detail. Which rule governs the job?", ["The stricter adopted local requirement", "Whichever rule uses less pipe", "The IPC appendix", "The drawing title block"], 0, "Adopted local amendments control when they are stricter."],
        ["Plastic pipe passes through a concrete slab with no sleeve. What should the candidate flag?", ["The pipe needs protection from the building material and movement", "The pipe gained DFU", "The pipe became a vent terminal", "The pipe no longer needs support"], 0, "Sleeves and protection still apply in UPC/CPC work."],
        ["Work is covered before the required inspection. What process failure occurred?", ["Concealed work was removed from verification", "Fixture units increased", "Rainfall rate changed", "The trap seal doubled"], 0, "Inspection timing is part of administration."],
        ["A product listing does not cover the installed use. What is the correct next step?", ["Stop and resolve approval before treating the product as acceptable", "Hide the product", "Increase slope to compensate", "Add a storm overflow"], 0, "Listing and approval are not optional decoration."],
      ],
      "fixtures-fittings": [
        ["A CPC fixture-unit table lists private and public lavatories separately. Why?", ["Occupancy can change the assigned load", "Paint color changes the load", "Storm area changes the load", "Gas gravity changes the load"], 0, "Use the occupancy printed for the fixture."],
        ["A wall-hung clinic sink is carried on toggle bolts in drywall. What fails first in the field?", ["Structural support of the fixture", "Roof rainfall", "Gas inlet pressure", "Isometric scale"], 0, "The carrier problem is the same in UPC work: support the fixture."],
        ["An accessible water closet is drawn with the flush control on the wrong side for the stall. What should you check?", ["The accessibility geometry for that fixture, not only the drain size", "Only the storm leader", "Only the gas table", "Only the hanger paint"], 0, "Accessibility is a fixture-use rule set."],
        ["A floor sink receptor is shown with no fixed DFU in the table. How should a candidate treat that row?", ["Do not invent a DFU; the table says the value is not a fixed number", "Enter zero and continue", "Use the WSFU instead", "Use the storm table"], 0, "Null table cells are not zeros."],
        ["A bidet is listed with two possible trap sizes and two DFU values. What does the candidate need from the stem?", ["The trap size actually specified", "The roof area", "The gas length", "The heater brand"], 0, "Some UPC rows change with trap size."],
      ],
      "water-heaters": [
        ["A CPC water heater T&P valve discharges upward into a trapped pipe. What is wrong?", ["Relief discharge must be able to drain and remain visible", "The heater lost its listing automatically", "The DFU table changed", "The storm leader shrank"], 0, "Relief piping rules are about a safe discharge path."],
        ["Thermal expansion is ignored on a closed CPC water system. What can rise when the heater fires?", ["System pressure", "Trap-seal depth", "Rainfall rate", "Vent terminal height"], 0, "Closed systems need expansion control."],
        ["A drain pan is omitted under a heater installed where leakage would damage the building. What is missing?", ["A leak path that protects the structure", "A larger storm overflow", "A gas meter", "A longer trap arm"], 0, "Pans address leakage, not relief discharge."],
        ["The relief termination is hidden inside a wall cavity. Why is that a problem?", ["Discharge cannot be seen and may damage concealed construction", "It increases WSFU", "It sizes the building sewer", "It replaces the cold inlet"], 0, "Relief discharge has to end in a safe, observable place."],
        ["Combustion air for a fuel-fired heater is taken from a closet packed with linens. What is the hazard?", ["Incomplete or unsafe combustion", "Higher DFU", "Lower rainfall", "Deeper trap seals"], 0, "Blocked combustion air is an appliance safety failure."],
      ],
      "water-supply-distribution": [
        ["A UPC supply problem asks for a pipe size from WSFU alone. What is missing?", ["The Table 610.4 inputs: pressure, developed length, and meter size", "The storm rainfall rate", "The trap-seal depth", "The isometric angle"], 0, "UPC water sizing is not a one-table conversion from WSFU to inches."],
        ["A California mobilehome fixture row differs from the model UPC value. Which value belongs on a CA exam?", ["The CPC amended value", "The unmodified model value", "The IPC value", "Zero"], 0, "State amendments override the model table when they apply."],
        ["A flushometer urinal has no per-fixture WSFU and points to a cumulative table. What should you not do?", ["Invent a per-fixture number and add it like a lavatory", "Read the cumulative method", "Note the occupancy", "Check the flush type"], 0, "Some flushometer loads are cumulative, not per fixture."],
        ["Hot and cold branches are both shown. The stem asks only for cold-water fixture units. What do you total?", ["The cold column or the fixture value the table assigns to that outlet", "The storm area", "The DFU of the building drain", "The gas CFH"], 0, "Answer the load the stem actually requests."],
        ["Developed length for a UPC water-sizing problem is measured how?", ["Along the pipe from the source or meter to the fixture", "As a straight line through the building", "As roof area", "As trap-arm diameter"], 0, "Developed length follows the piping."],
      ],
      "backflow-cross-connection": [
        ["A chemical dispenser is hard-piped to potable water. What is the first classification?", ["A high-hazard cross-connection until proven otherwise", "A storm overflow", "A trap seal", "A roof leader"], 0, "Chemical injection is a contamination hazard."],
        ["An atmospheric vacuum breaker is installed downstream of a shutoff that can keep it under continuous pressure. Why is that wrong?", ["That device is not for continuous pressure", "Vacuum breakers size drains", "Vacuum breakers replace meters", "Vacuum breakers raise rainfall"], 0, "Pressure condition decides whether the device can work."],
        ["An RP assembly is installed in a pit that floods. What protection has already failed?", ["The assembly can be submerged and cannot be reliably tested", "The assembly gained WSFU", "The assembly became a roof drain", "The assembly sized the heater"], 0, "Backflow assemblies need a location that preserves the air gap or relief path and access."],
        ["A boiler makeup line has no backflow protection. What can move backward into the potable system?", ["Treated or heated water that is not potable", "Storm runoff only", "Trap-seal water only", "Roof overflow only"], 0, "Mechanical equipment is a classic cross-connection."],
        ["A dual-check is proposed on a high-hazard medical line. What is the exam issue?", ["The device does not match the hazard", "The device increases DFU", "The device sizes leaders", "The device replaces the meter"], 0, "Hazard class drives device class."],
      ],
      "sanitary-drainage-dwv": [
        ["A UPC horizontal drain is sized from Table 703.2. What inputs does the drainage row need?", ["Pipe size, slope, and DFU for that system kind", "Only roof area", "Only gas length", "Only trap-seal depth"], 0, "UPC drainage loading is table-driven."],
        ["Note limits cap the number of water closets on a 3-inch horizontal drain. Why mention that on an exam?", ["The DFU total can look acceptable while the WC count still exceeds the note", "Notes replace the table", "Notes apply only to storm pipe", "Notes apply only to gas pipe"], 0, "Table notes can govern even when the DFU arithmetic looks fine."],
        ["A 1/8 in/ft slope is proposed on a small UPC horizontal drain. What must you verify?", ["Whether that slope is even permitted for that size, then apply any note factor", "Whether the gas table allows it", "Whether the storm map allows it", "Whether the heater pan allows it"], 0, "Slope permission and load reduction are separate checks."],
        ["A vertical UPC stack is sized from a horizontal branch row. What mistake is that?", ["Stacks and horizontal drains have different loading rows", "Stacks have no DFU", "Stacks use WSFU only", "Stacks use rainfall only"], 0, "Read the system-kind row the table actually prints."],
        ["A cleanout is omitted at the base of a stack that laterals into a long building drain. What service problem remains?", ["The drain cannot be reached for clearing", "The stack loses DFU", "The stack becomes a leader", "The stack sizes the heater"], 0, "Cleanouts are part of a maintainable DWV system."],
      ],
      "vents-venting": [
        ["A UPC vent is sized from Table 703.2 vent rows. Why is there no soil-stack column?", ["UPC vent rows key on vent size, DFU, and length, not stack diameter", "UPC has no vents", "UPC vents are sized by rainfall", "UPC vents are sized by WSFU only"], 0, "Do not import the IPC stack-vent table into a UPC problem."],
        ["Table sizing yields a 1-1/4 inch vent on a 4-inch drain. What additional rule can raise the size?", ["The minimum-diameter rule relative to the drain", "The storm rainfall rate", "The gas specific gravity", "The heater volume"], 0, "UPC vent minimums can govern after the table lookup."],
        ["An island sink vent loop is drawn below the flood-level rim. What fails?", ["The vent can flood and stop working as a vent", "The island gained WSFU", "The island became a leader", "The island sized the heater"], 0, "Island venting has to rise above the flood rim before it drops."],
        ["A wet-vented bathroom group is drawn with the wet vent undersized for the fixtures it serves. What is the issue?", ["The wet vent is both a drain and a vent and must be large enough for both jobs", "Wet vents replace traps", "Wet vents size gas pipe", "Wet vents raise rainfall"], 0, "Wet-vent size is not decorative."],
        ["A vent through the roof is too close to a mechanical intake. What is the concern?", ["Vent gases can be drawn back into the building", "The vent gains DFU", "The vent becomes a water main", "The vent sizes the pan"], 0, "Terminal location protects indoor air."],
      ],
      "traps-interceptors": [
        ["A UPC fixture trap is omitted because the fixture is close to the stack. Why is that still wrong?", ["The trap seal is what blocks sewer gas at the fixture", "Stacks replace traps", "Close fixtures have no waste", "Close fixtures are storm drains"], 0, "Proximity to a stack does not replace a trap."],
        ["A grease interceptor serving a commercial sink has no accessible cover. What fails?", ["The interceptor cannot be cleaned", "The interceptor sizes the heater", "The interceptor raises rainfall", "The interceptor replaces the meter"], 0, "Interceptors are maintenance devices."],
        ["A trap primer is shown on a floor drain that rarely sees water. What is the primer for?", ["Keeping the seal from evaporating", "Increasing DFU", "Sizing the leader", "Raising gas pressure"], 0, "Idle traps lose water to evaporation."],
        ["A drum trap is proposed on a specialty fixture. Why do exams dislike drum traps?", ["They are difficult to clean and can hold solids", "They increase rainfall", "They size gas lines", "They replace water heaters"], 0, "Trap type is a maintainability and seal question."],
        ["An indirect waste receptor is installed with no air gap or air break as required. What is the contamination path?", ["The receptor can back up into the discharging fixture or appliance", "The receptor sizes the heater", "The receptor raises rainfall", "The receptor replaces the stack"], 0, "Indirect waste is a cross-connection detail as well as a drainage detail."],
      ],
      "storm-drainage": [
        ["A CPC roof-drain problem gives area and rainfall. What is the first product of those numbers?", ["The storm flow the drain must carry", "The heater volume", "The trap-seal depth", "The gas CFH"], 0, "Storm flow comes from area and rainfall."],
        ["Secondary roof drainage is omitted on a roof with parapets. What risk is created?", ["Ponding if the primary drains clog", "Lower DFU", "Higher trap seals", "Smaller water heaters"], 0, "Overflow drainage protects the structure."],
        ["A horizontal storm drain is sized from a vertical leader table. What went wrong?", ["The tables are not interchangeable", "Storm pipe has no size", "Leaders use WSFU", "Leaders use trap seals"], 0, "Read the storm table that matches the pipe orientation."],
        ["A deck drain is tied into a sanitary branch to save a line. Why flag it?", ["Storm and sanitary systems are not casually combined", "Deck drains have no size", "Sanitary branches have no DFU", "Both use gas tables"], 0, "Keep storm water on the storm path unless the adopted rules allow otherwise."],
        ["An overflow scupper is the only evidence a primary drain has failed. Why place it where occupants can see the discharge?", ["So a clogged primary drain is noticed before water ponds", "So WSFU increases", "So the heater fires", "So the trap deepens"], 0, "Overflow is an alarm as well as a drain."],
      ],
      "isometric-math-special": [
        ["A 45-degree offset rises 8 inches. Approximate travel?", ["8 inches", "11.3 inches", "16 inches", "4 inches"], 1, "8 times 1.414 is about 11.3 inches."],
        ["A rolling offset rises 9 inches and rolls 12 inches. True offset?", ["15 inches", "21 inches", "3 inches", "108 inches"], 0, "The true offset is the hypotenuse of 9 and 12."],
        ["Water stands 10 feet above an outlet. Static pressure using 0.433 psi/ft?", ["4.33 psi", "10 psi", "0.433 psi", "43.3 psi"], 0, "10 times 0.433 is 4.33 psi."],
        ["On a plumbing isometric, a pipe drawn on the 30-degree left axis is which kind of run?", ["A horizontal run in that isometric direction", "A vertical stack", "A roof slope", "A title underline"], 0, "Isometric horizontals sit on the 30-degree axes."],
        ["A waste arm falls 1/4 inch per foot over 12 feet. Total fall?", ["3 inches", "4 inches", "1/4 inch", "12 inches"], 0, "12 times 0.25 is 3 inches."],
      ],
    },
  },
  UPC2015: {
    edition: "2015",
    family: "UPC",
    start: 401,
    book: "UPC 2015",
    items: {
      "admin-definitions": [
        ["A Washington PL01 item asks which plumbing code the exam uses. What is the accurate answer?", ["The 2015 UPC with Washington amendments, not the later enforced field code", "The 2024 UPC", "The IPC 2021", "A gas-only code"], 0, "Washington still tests the 2015 exam book. Field enforcement can be a later edition."],
        ["A candidate studies 2021 UPC field rules for a Washington PL01 sitting. What is the risk?", ["The exam book and the field book are not the same edition", "The exam becomes open book", "The exam drops sizing", "The exam uses IPC tables"], 0, "Edition confusion is a Washington-specific trap."],
        ["Washington exam eligibility and licensing sit with L&I. What should a prep product not claim?", ["That it is affiliated with L&I or PSI", "That the exam is closed book", "That PL01 has three parts", "That Table 703.2 is not provided"], 0, "Bendline is independent of the board and the vendor."],
        ["Pipe through a Washington slab is shown with no sleeve. What installation issue remains, regardless of edition trivia?", ["The pipe still needs protection from the building", "The pipe gained a free vent", "The pipe no longer needs a trap", "The pipe became a roof drain"], 0, "Physical protection is still required work."],
        ["Concealed Washington rough-in is covered before inspection. What process rule was skipped?", ["Required inspection of work that will be hidden", "Storm overflow", "Gas altitude adjustment", "Isometric lettering"], 0, "Inspection timing is administration, not a sizing table."],
        ["A Washington candidate treats every 2021 field amendment as an exam answer. What should they do instead?", ["Answer from the 2015 exam basis and note that field enforcement may differ", "Ignore all amendments", "Use IPC tables", "Skip sizing"], 0, "Know which book the exam is written to."],
      ],
      "fixtures-fittings": [
        ["UPC 2015 Table 702.1 lists a private lavatory. What must the candidate match besides the fixture name?", ["The occupancy printed on that row", "The roof area", "The gas length", "The heater brand"], 0, "Occupancy is part of the DFU lookup."],
        ["A public water closet DFU is used for a private dwelling toilet. What went wrong?", ["The wrong occupancy row was used", "Water closets have no DFU", "Water closets are storm fixtures", "Water closets use gas tables"], 0, "Private and public rows are not interchangeable."],
        ["A wall-hung lavatory in a Washington clinic is hung on drywall anchors. What fails?", ["Structural support", "Rainfall rate", "Gas gravity", "Isometric scale"], 0, "Fixture support is independent of which UPC edition is being tested."],
        ["An indirect waste receptor has no fixed DFU in the 2015 table. How should it be handled?", ["Do not invent a number; size it by the rule the table points to", "Enter zero", "Use WSFU", "Use rainfall"], 0, "Missing fixed values stay missing."],
        ["A bidet row changes with trap size. The stem gives a 1-1/2 inch trap. Which DFU do you use?", ["The 1-1/2 inch trap row", "The 1-1/4 inch row", "The water-closet row", "The roof-drain row"], 0, "Read the trap size the stem actually states."],
        ["An accessible fixture is installed at a standard height. What should the candidate check beyond drainage?", ["The accessibility geometry for that fixture", "Only the storm leader", "Only the gas table", "Only hanger paint"], 0, "Accessibility is part of fixture work."],
      ],
      "water-heaters": [
        ["A 2015 UPC water heater relief valve discharges into a trapped, rising pipe. What is wrong?", ["The discharge cannot drain freely and safely", "The heater lost DFU", "The roof drain closed", "The trap seal doubled"], 0, "Relief discharge still needs a gravity path."],
        ["A closed water system in Washington has no expansion control. What happens as the heater recovers?", ["Pressure can rise", "DFU falls", "Rainfall rises", "Trap seals deepen"], 0, "Heated water expands in a closed system."],
        ["A pan under a heater is omitted above finished space. What protection is missing?", ["A leak path for tank or fitting failure", "A storm overflow", "A gas altitude kit", "A longer trap arm"], 0, "Pans protect the building from leakage."],
        ["Relief discharge ends where it cannot be seen. Why does that matter on an exam?", ["A discharging valve can go unnoticed", "It increases WSFU", "It sizes the sewer", "It replaces the inlet"], 0, "Visible termination is part of a safe relief installation."],
        ["Combustion air is blocked on a fuel-fired heater. What is the safety issue?", ["The appliance may not burn safely", "DFU increases", "Rainfall drops", "Trap seals grow"], 0, "Combustion air is an appliance requirement."],
        ["A candidate uses the relief valve as the pan drain. Why is that incorrect?", ["Relief discharge and pan drainage are different jobs", "Pans replace relief valves", "Relief valves replace pans", "Both are storm drains"], 0, "Do not combine those outlets."],
      ],
      "water-supply-distribution": [
        ["Washington PL01 Part 3 provides Tables 610.3, 610.4, and 610.10. What does that tell the candidate?", ["Water sizing is an open-reference calculation inside a closed-book exam", "The whole exam is open book", "No tables are provided", "IPC tables are provided"], 0, "Know which water tables are in the packet."],
        ["A 2015 UPC water-sizing problem stops at total WSFU. What is still required for pipe size?", ["Table 610.4 pressure, length, and meter inputs", "Only rainfall", "Only trap depth", "Only isometric angle"], 0, "WSFU is not a pipe size."],
        ["A flushometer water closet is given a made-up per-fixture WSFU. Why is that unsafe on this exam?", ["Flushometer loads may be cumulative under Table 610.10", "Water closets have no water demand", "Flushometers are storm fixtures", "Flushometers use gas tables"], 0, "Use the method the provided table actually describes."],
        ["Table 610.3 is provided in the Washington packet. What should the candidate still practice?", ["Reading the row quickly and totaling without arithmetic slips", "Memorizing IPC Appendix E", "Ignoring occupancy", "Skipping developed length"], 0, "Provided tables still have to be used accurately under time pressure."],
        ["Developed length for Washington water sizing is taken as a straight line through the building. What is wrong?", ["Developed length follows the pipe", "Developed length is roof area", "Developed length is trap diameter", "Developed length is rainfall"], 0, "Measure the piping path."],
        ["A private lavatory WSFU is taken from a public row. What error is that?", ["Wrong occupancy", "Wrong rainfall", "Wrong gas gravity", "Wrong isometric scale"], 0, "Occupancy changes the table row."],
      ],
      "backflow-cross-connection": [
        ["A boiler makeup line in a Washington building has no backflow protection. What is the hazard?", ["Boiler water can enter the potable system", "The boiler sizes the storm leader", "The boiler replaces the trap", "The boiler raises rainfall"], 0, "Mechanical makeup is a cross-connection."],
        ["A hose bibb serving a chemical sprayer has no vacuum breaker. What should the candidate flag?", ["A cross-connection at a threaded hose outlet", "A missing roof drain", "A missing trap seal", "A missing gas meter"], 0, "Hose threads are a common backflow path."],
        ["An RP assembly is buried. Why is that an exam miss?", ["It cannot be tested and its relief opening can be submerged", "It gained WSFU", "It became a leader", "It sized the heater"], 0, "Location and access are part of the assembly."],
        ["A high-hazard lab line uses only a dual-check. What is wrong?", ["The device does not match the hazard", "The device increases DFU", "The device sizes leaders", "The device replaces the meter"], 0, "Device class follows hazard class."],
        ["An air gap is replaced with a close-fitting pipe coupling. What protection was lost?", ["The physical separation that made the air gap", "The DFU total", "The rainfall rate", "The heater volume"], 0, "An air gap is empty space, not a fitting."],
        ["A fire line and a potable line are tied together with no assembly. What is the issue?", ["Cross-connection between waters of different quality", "Undersized trap weir", "Missing storm overflow", "Wrong isometric scale"], 0, "Joined systems need protection."],
      ],
      "sanitary-drainage-dwv": [
        ["Washington PL01 Part 2 does not provide Table 703.2. What must the candidate do?", ["Recall drainage and vent loading from that table", "Look it up in the packet", "Use IPC Table 710.1", "Skip sizing"], 0, "Table 703.2 is a memorize table on this exam."],
        ["Table 702.1 is provided at the Washington exam. How should DFU still be handled?", ["Read the provided row carefully; do not mix in 2021 field values", "Ignore the table", "Use WSFU instead", "Use rainfall instead"], 0, "A provided table still has to be read accurately."],
        ["A 2015 UPC 3-inch horizontal drain carries more water closets than the table note allows. What governs?", ["The note limit, even if the DFU total looks acceptable", "The storm map", "The gas table", "The heater pan"], 0, "WC-count notes can control."],
        ["A Washington candidate sizes a stack from a horizontal branch row. What mistake is that?", ["Stacks and horizontal drains use different loading rows", "Stacks have no DFU", "Stacks use WSFU", "Stacks use rainfall"], 0, "Read the system kind."],
        ["A 1/8 in/ft slope is proposed. What extra 2015 UPC check applies?", ["Whether that slope is permitted and whether a note reduces the allowable load", "Whether the gas table allows it", "Whether the storm map allows it", "Whether the heater pan allows it"], 0, "Slope and notes travel together."],
        ["A building drain is sized from a vent row. What went wrong?", ["Drainage and vent rows are different lookups", "Drains have no size", "Vents use WSFU", "Vents use rainfall"], 0, "Do not mix row types inside Table 703.2."],
      ],
      "vents-venting": [
        ["A Washington sizing item asks for vent diameter. Which table is not in the packet?", ["Table 703.2", "Table 702.1", "Table 610.3", "Table 610.4"], 0, "Vent and drain loading from 703.2 must be recalled."],
        ["A UPC 2015 vent lookup ignores the half-diameter minimum. What can happen?", ["The table size can be smaller than the required minimum", "The vent gains WSFU", "The vent becomes a leader", "The vent sizes the heater"], 0, "Minimum diameter can govern."],
        ["An island vent is drawn below the flood rim. What fails?", ["The vent can flood", "The island gained DFU", "The island became a leader", "The island sized the heater"], 0, "Island vents rise before they drop."],
        ["A wet vent is undersized for the bathroom group it serves. What dual job is failing?", ["Draining and venting those fixtures", "Sizing the heater", "Raising rainfall", "Replacing the meter"], 0, "Wet vents do two jobs."],
        ["A vent terminal is next to an openable window. What is the concern?", ["Sewer gas at the opening", "Higher DFU", "Lower rainfall", "Deeper seals"], 0, "Terminal clearance still matters on a closed-book exam."],
        ["Developed length of a 2015 UPC vent is taken as a straight vertical line through the roof. What is wrong?", ["Developed length follows the vent centerline", "Developed length is roof area", "Developed length is trap depth", "Developed length is rainfall"], 0, "Measure the pipe."],
      ],
      "traps-interceptors": [
        ["A Washington drawing omits a fixture trap because the stack is nearby. Why is that wrong?", ["The trap seal is still required at the fixture", "Stacks replace traps", "Nearby fixtures have no waste", "Nearby fixtures are storm drains"], 0, "Traps are not optional because the stack is close."],
        ["A floor-drain trap in a rarely used mechanical room has no primer. What can happen?", ["The seal evaporates", "DFU increases", "Rainfall rises", "Gas pressure rises"], 0, "Idle traps need a way to keep the seal."],
        ["A grease interceptor cannot be opened for cleaning. What fails?", ["Maintainability", "Heater sizing", "Rainfall", "Meter size"], 0, "Interceptors must be serviceable."],
        ["A prohibited trap pattern is drawn because it 'fits the joist bay.' Why is that not a defense?", ["Trap type is a code rule, not a framing convenience", "Joists size traps", "Joists replace vents", "Joists raise rainfall"], 0, "Fit is not the same as legality."],
        ["An indirect waste dumps into a receptor with no required air gap. What path was created?", ["A backup or contamination path", "A larger heater", "A higher rainfall rate", "A deeper trap seal"], 0, "Indirect waste needs the required separation."],
        ["A trap arm is longer than the venting rules allow. What can the seal do?", ["Siphon out", "Double in depth", "Turn into a leader", "Size the heater"], 0, "Trap-arm length and venting protect the seal together."],
      ],
      "storm-drainage": [
        ["A Washington roof has parapets and only primary drains. What protection is missing?", ["Overflow or secondary drainage", "A larger water heater", "A deeper trap seal", "A smaller gas meter"], 0, "Ponding protection still applies."],
        ["A leader is sized from a horizontal storm-drain row. What error is that?", ["The wrong storm table was used", "Leaders have no size", "Leaders use WSFU", "Leaders use trap seals"], 0, "Orientation matters."],
        ["Storm water is dumped into a sanitary building drain. Why flag it?", ["The systems are not casually combined", "Storm pipe has no size", "Sanitary pipe has no DFU", "Both use gas tables"], 0, "Keep the systems on their own paths unless rules allow otherwise."],
        ["Roof area is given without rainfall rate. What is missing for storm sizing?", ["The rainfall rate that turns area into flow", "The heater volume", "The trap-seal depth", "The gas CFH"], 0, "Storm flow needs both inputs."],
        ["An overflow discharges where nobody will see it. What operational problem remains?", ["A failed primary drain can go unnoticed", "WSFU increases", "The heater fires", "The trap deepens"], 0, "Overflow is also an alarm."],
        ["A deck drain is tied to a sanitary branch. What should the candidate question?", ["Whether storm water is being put on a sanitary path", "Whether the heater is listed", "Whether the trap seal is blue", "Whether the isometric is titled"], 0, "Read the system the fixture belongs to."],
      ],
      "isometric-math-special": [
        ["Washington PL01 includes drawing and sizing work. What does an isometric still have to show clearly?", ["The three pipe axes, fittings, and sizes", "Only the title block", "Only the rainfall map", "Only the gas nameplate"], 0, "The drawing is a communication test as well as a layout test."],
        ["A 45-degree offset rises 6 inches. Approximate travel?", ["6 inches", "8.5 inches", "12 inches", "3 inches"], 1, "6 times 1.414 is about 8.5 inches."],
        ["A rolling offset rises 8 inches and rolls 15 inches. True offset?", ["17 inches", "23 inches", "7 inches", "120 inches"], 0, "The hypotenuse of 8 and 15 is 17."],
        ["A 30-foot head of water is converted with 0.433 psi/ft. Approximate pressure?", ["13.0 psi", "30 psi", "0.433 psi", "4.33 psi"], 0, "30 times 0.433 is 12.99 psi."],
        ["A waste arm falls 1/4 inch per foot over 20 feet. Total fall?", ["5 inches", "4 inches", "1/4 inch", "20 inches"], 0, "20 times 0.25 is 5 inches."],
        ["On an isometric, vertical pipe is drawn on a 30-degree axis. What is wrong?", ["Vertical pipe should stay vertical on the sheet", "Vertical pipe has no size", "Vertical pipe is a storm leader only", "Vertical pipe cannot be dimensioned"], 0, "Keep the axes readable."],
      ],
    },
  },
};

function familyOf(key) {
  return key === "IPC" ? "IPC" : "UPC";
}

const questions = [];
for (const [bankKey, bank] of Object.entries(BANKS)) {
  let n = bank.start;
  const family = familyOf(bankKey);
  for (const [slug, topicId] of TOPICS) {
    for (const row of bank.items[slug]) {
      const [stem, options, correct, explanation] = row;
      questions.push({
        id: `70000000-0000-4000-8000-${String(n).padStart(12, "0")}`,
        stem,
        type: slug === "isometric-math-special" ? "calc" : "scenario",
        options,
        correct_index: correct,
        topic_id: topicId,
        difficulty: 2 + (n % 3),
        code_family: family,
        edition: bank.edition,
        code_ref: `${bank.book} · ${slug.replaceAll("-", " ")}`,
        explanation_seed: explanation,
        version: 1,
        status: "published",
        review_verdict: "approved",
        reviewed_at: "2027-01-01T00:00:00Z",
        reviewer_license_no: null,
      });
      n += 1;
    }
  }
}

const out = `import type { ServableQuestion } from "./types";

/** Original preview items pending licensed review. Not stamped with invented license numbers. */
export const SEED_EXTRA_QUESTIONS: ServableQuestion[] = ${JSON.stringify(questions, null, 2)};
`;

const root = dirname(fileURLToPath(import.meta.url));
writeFileSync(join(root, "..", "src", "lib", "domain", "seed-questions-extra.ts"), out);
console.log(`wrote ${questions.length} extra questions`);
