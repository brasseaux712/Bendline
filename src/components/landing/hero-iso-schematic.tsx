const MONO = "var(--font-mono), ui-monospace, monospace";
const DRAIN = "rgb(var(--primary))";
const VENT = "rgb(var(--accent))";
const HAIR = "rgb(var(--ink) / 0.48)";
const CARD = "rgb(var(--card))";

function Callout({
  x,
  y,
  children,
  anchor = "start",
  fill = "rgb(var(--ink))",
}: {
  x: number;
  y: number;
  children: string;
  anchor?: "start" | "middle" | "end";
  fill?: string;
}) {
  return (
    <text
      x={x}
      y={y}
      textAnchor={anchor}
      fill={fill}
      fontSize="11.5"
      fontWeight="600"
      fontFamily={MONO}
      className="diagram-callout"
      letterSpacing="0.03em"
    >
      {children}
    </text>
  );
}

function Hub({
  x,
  y,
  stroke,
  r = 3.3,
}: {
  x: number;
  y: number;
  stroke: string;
  r?: number;
}) {
  return (
    <circle
      cx={x}
      cy={y}
      r={r}
      fill={CARD}
      stroke={stroke}
      strokeWidth="1.65"
    />
  );
}

export function HeroIsoSchematic() {
  return (
    <svg
      viewBox="0 0 460 320"
      className="relative mt-3 block h-auto w-full"
      role="img"
      aria-labelledby="hero-iso-title"
      aria-describedby="hero-iso-desc"
    >
      <title id="hero-iso-title">
        Isometric bathroom-group wet-vent riser DWV-01
      </title>
      <desc id="hero-iso-desc">
        Single bathroom group flowing downhill from upper left to lower right. A
        1-1/2 inch lavatory stub and P-trap enter a 2 inch sanitary tee. Above
        the tee, a 2 inch dry vent increases to a 3 inch vent through roof. Below
        the tee, a 2 inch wet vent drops through a long-sweep 90 and joins a
        continuous 3 inch building drain with a wye. A 3 inch cleanout sits at
        the head of the drain. A 3 inch water closet with an internal trap and
        closet flange joins downstream through a wye. The building drain runs at
        1/4 inch per foot, the UPC minimum for 3 inch pipe and IPC-compliant.
      </desc>
      <defs>
        <pattern
          id="iso-dots"
          width="24"
          height="24"
          patternUnits="userSpaceOnUse"
        >
          <circle cx="2" cy="2" r="1.1" fill="rgb(var(--ink) / 0.18)" />
        </pattern>
      </defs>

      <rect width="460" height="320" fill="url(#iso-dots)" rx="12" />

      <path
        d="M 168 36 H 252"
        stroke="rgb(var(--ink) / 0.28)"
        strokeWidth="1.15"
        strokeDasharray="4 4"
        fill="none"
      />

      {/* 3" VTR */}
      <path
        d="M 208 22 V 40"
        stroke={VENT}
        strokeWidth="4.7"
        strokeLinecap="butt"
        fill="none"
      />
      <Hub x={208} y={22} stroke={VENT} r={4.1} />

      {/* 2" × 3" increaser */}
      <path
        d="M 201.2 40 L 204.6 50 H 211.4 L 214.8 40 Z"
        fill={CARD}
        stroke={VENT}
        strokeWidth="1.7"
        strokeLinejoin="round"
      />

      {/* 2" dry vent */}
      <path
        d="M 208 50 V 124"
        stroke={VENT}
        strokeWidth="3.75"
        strokeLinecap="butt"
        fill="none"
      />
      <Hub x={208} y={50} stroke={VENT} r={3.2} />

      {/* LAV 1-1/2" fixture stub on 30° axis */}
      <path
        d="M 92 58 L 122 75.3"
        stroke={DRAIN}
        strokeWidth="3.35"
        strokeLinecap="round"
        fill="none"
      />
      <Hub x={92} y={58} stroke={DRAIN} r={3} />

      {/* P-trap: drop, U-bend, weir rise */}
      <path
        d="M 122 75.3 V 90 Q 122 108 138 108 Q 154 108 154 90 V 84"
        stroke={DRAIN}
        strokeWidth="3.35"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      <path d="M 133 108 H 143" stroke={DRAIN} strokeWidth="1.55" fill="none" />
      <path d="M 118 86 H 126" stroke={DRAIN} strokeWidth="1.45" fill="none" />

      {/* 1-1/2" trap arm into sanitary tee, 30° axis */}
      <path
        d="M 154 84 L 208 115.2"
        stroke={DRAIN}
        strokeWidth="3.35"
        strokeLinecap="round"
        fill="none"
      />

      {/* Sanitary tee */}
      <path
        d="M 208 108 V 138"
        stroke={DRAIN}
        strokeWidth="3.9"
        strokeLinecap="butt"
        fill="none"
      />
      <Hub x={208} y={124} stroke={DRAIN} r={3.7} />
      <Hub x={208} y={108} stroke={VENT} r={3.15} />
      <Hub x={208} y={138} stroke={DRAIN} r={3.15} />

      {/* 2" wet vent with dual-duty tracer */}
      <path
        d="M 208 138 V 210"
        stroke={DRAIN}
        strokeWidth="3.75"
        strokeLinecap="butt"
        fill="none"
      />
      <path
        d="M 212.6 140 V 208"
        stroke={VENT}
        strokeWidth="1.15"
        strokeDasharray="3.4 3.4"
        fill="none"
      />

      {/* Long-sweep 90 onto the 30° drain at the wye */}
      <path
        d="M 208 210 Q 208 228 216 232.6"
        stroke={DRAIN}
        strokeWidth="3.75"
        strokeLinecap="round"
        fill="none"
      />
      <Hub x={208} y={210} stroke={DRAIN} r={3.15} />

      {/* Head cleanout on the 30° axis */}
      <path
        d="M 90 159.8 L 118 176"
        stroke={DRAIN}
        strokeWidth="4.25"
        strokeLinecap="butt"
        fill="none"
      />
      <rect
        x="76"
        y="149.5"
        width="13"
        height="13"
        rx="1.1"
        transform="rotate(30 82.5 156)"
        fill={CARD}
        stroke={DRAIN}
        strokeWidth="1.8"
      />
      <Hub x={118} y={176} stroke={DRAIN} r={3.3} />

      {/* Continuous 3" building drain, strict 30° */}
      <path
        d="M 118 176 L 348 308.8"
        stroke={DRAIN}
        strokeWidth="4.25"
        strokeLinecap="round"
        fill="none"
      />

      {/* Wet-vent wye / combo oriented downstream */}
      <path
        d="M 208 228 L 222 236.1"
        stroke={DRAIN}
        strokeWidth="3.6"
        strokeLinecap="round"
        fill="none"
      />
      <Hub x={208} y={228} stroke={DRAIN} r={3.45} />
      <Hub x={222} y={236.1} stroke={DRAIN} r={3.15} />

      {/* WC closet flange, drop, closet bend, 30° branch — internal trap only */}
      <ellipse
        cx="318"
        cy="198"
        rx="13.5"
        ry="6.4"
        fill={CARD}
        stroke={DRAIN}
        strokeWidth="1.8"
      />
      <ellipse
        cx="318"
        cy="198"
        rx="5.4"
        ry="2.5"
        fill="none"
        stroke={DRAIN}
        strokeWidth="1.3"
      />
      <path
        d="M 318 204.4 V 226"
        stroke={DRAIN}
        strokeWidth="4.15"
        strokeLinecap="butt"
        fill="none"
      />
      <path
        d="M 318 226 Q 318 238.5 306 240.7 L 268 262.6"
        stroke={DRAIN}
        strokeWidth="4.15"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      <Hub x={318} y={204.4} stroke={DRAIN} r={3.15} />

      {/* WC wye / combo oriented downstream */}
      <Hub x={268} y={262.6} stroke={DRAIN} r={3.5} />
      <Hub x={280} y={269.5} stroke={DRAIN} r={3.1} />

      {/* Inline downstream flow arrow */}
      <path
        d="M 302 282.2 L 324 294.9"
        stroke="rgb(var(--bg))"
        strokeWidth="2.2"
        fill="none"
      />
      <path
        d="M 318 289.2 L 332.4 297.6 L 316.6 298.8 Z"
        fill={DRAIN}
        stroke={DRAIN}
        strokeWidth="0.6"
        strokeLinejoin="round"
      />

      <path d="M 214 26 H 230" stroke={HAIR} strokeWidth="1" fill="none" />
      <path d="M 216 45 H 230" stroke={HAIR} strokeWidth="1" fill="none" />
      <path d="M 92 52 V 44" stroke={HAIR} strokeWidth="1" fill="none" />
      <path d="M 214 176 H 230" stroke={HAIR} strokeWidth="1" fill="none" />
      <path d="M 82 148 V 140" stroke={HAIR} strokeWidth="1" fill="none" />
      <path d="M 138 116 V 124" stroke={HAIR} strokeWidth="1" fill="none" />
      <path d="M 332 194 H 346" stroke={HAIR} strokeWidth="1" fill="none" />
      <path d="M 214 292 V 236" stroke={HAIR} strokeWidth="1" fill="none" />
      <path d="M 318 286 H 332" stroke={HAIR} strokeWidth="1" fill="none" />

      <Callout x={234} y={30} fill={VENT}>
        VTR 3&quot;
      </Callout>
      <Callout x={234} y={49}>
        2&quot; × 3&quot;
      </Callout>
      <Callout x={92} y={40} anchor="middle">
        LAV 1-1/2&quot;
      </Callout>
      <Callout x={138} y={128} anchor="middle">
        P-TRAP
      </Callout>
      <Callout x={234} y={180}>
        2&quot; WET VENT
      </Callout>
      <Callout x={82} y={136} anchor="middle">
        CO 3&quot;
      </Callout>
      <Callout x={350} y={198}>
        WC 3&quot;
      </Callout>
      <Callout x={168} y={304} fill={DRAIN}>
        BLDG DRAIN 3&quot;
      </Callout>
      <Callout x={336} y={286}>
        1/4 in/ft grade
      </Callout>

      <g transform="translate(16 292)">
        <rect x="0" y="0" width="10" height="3.2" rx="0.6" fill={DRAIN} />
        <text
          x="14"
          y="4"
          fill="rgb(var(--ink) / 0.72)"
          fontSize="9"
          fontFamily={MONO}
          className="diagram-callout"
        >
          Drain / wet vent
        </text>
        <rect x="0" y="12" width="10" height="3.2" rx="0.6" fill={VENT} />
        <text
          x="14"
          y="16"
          fill="rgb(var(--ink) / 0.72)"
          fontSize="9"
          fontFamily={MONO}
          className="diagram-callout"
        >
          Dry vent
        </text>
      </g>
    </svg>
  );
}
