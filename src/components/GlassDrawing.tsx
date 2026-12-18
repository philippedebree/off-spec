// Graphic glass, layered by ingredient — same visual language as the pairings ring:
// crisp outlines, flat colour bands, hairline separators, mono labels on dot leaders.
// Each band is one ingredient at its share of the finished drink (dilution spread
// proportionally); clear ingredients get a fine diagonal hatch. Pure SVG, no client state.
import { useId } from "react";
import type { Ingredient, Method, Served } from "@/lib/types";
import { ozText, mlText, type Unit } from "@/lib/format";

export type Shape = "coupe" | "nn" | "mart" | "rocks" | "high";

const SHAPE_OF: Record<string, Shape> = {
  coupe: "coupe",
  "nick-and-nora": "nn",
  glencairn: "nn",
  snifter: "nn",
  martini: "mart",
  "old-fashioned": "rocks",
  collins: "high",
  highball: "high",
  hurricane: "high",
  pilsner: "high",
  "pearl-diver": "high",
  "tiki-mug": "high",
  flute: "high",
};

const CAPACITY: Record<Shape, number> = { coupe: 180, nn: 135, mart: 210, rocks: 300, high: 350 };

export function shapeFor(glass: string): Shape {
  return SHAPE_OF[glass] ?? "coupe";
}

export function defaultCapacity(glass: string): number {
  return CAPACITY[shapeFor(glass)];
}

export const DILUTION: Record<Method, number> = {
  shaken: 0.35,
  stirred: 0.25,
  thrown: 0.25,
  built: 0.2,
  swizzled: 0.35,
  blended: 0.4,
};

/** Ice space in the glass, so the liquid line sits where it would over ice. */
export function iceMl(shape: Shape, served: Served, capacity: number): number {
  if (served === "crushed-ice") return capacity * 0.35;
  if (served === "rocks" || served === "tall") return shape === "high" ? capacity * 0.43 : capacity * 0.37;
  return 0;
}

// [keyword, colour, clear (hatched)] — first match wins, so specific before generic.
const PALETTE: [RegExp, string, boolean][] = [
  [/campari|aperol|red bitter|bitter liqueur/i, "#C8243A", false],
  [/grenadine|cherry|cranberry|pomegranate|berry|mûre|raspberry/i, "#B0213A", false],
  [/sweet vermouth|lillet rouge|red wine|carpano|punsch/i, "#7E3524", false],
  [/green chartreuse|crème de menthe|creme de menthe|menthe/i, "#A9C25A", false],
  [/chartreuse|galliano|italicus|suze|génépy|genepy|strega|bénédictine|benedictine/i, "#E3D36A", false],
  [/coffee|espresso|kahl/i, "#3B2416", false],
  [/fernet|amaro|averna|cynar|ramazzotti|lucano|amer/i, "#4A2A1C", false],
  [/bitters/i, "#6B2416", false],
  [/lime/i, "#D6E094", false],
  [/lemon/i, "#EEDF8E", false],
  [/grapefruit/i, "#F2B6A0", false],
  [/orange juice|mango|passion|guava/i, "#F2A93B", false],
  [/pineapple/i, "#F2D57A", false],
  [/cream|milk|coconut|egg|aquafaba/i, "#F3EEE3", false],
  [/honey/i, "#E0AC44", false],
  [/maple|molasses|demerara syrup|cinnamon|rock candy|spice|don's/i, "#C99A55", false],
  [/orgeat|falernum|almond/i, "#EFE6D2", false],
  [/banana|apricot|peach|pear/i, "#EED27A", false],
  [/orange curaçao|dry curaçao|curaçao|grand marnier|shrubb|amaretto|licor 43/i, "#D9A05B", false],
  [/dark|black|blackstrap|coruba|151|navy|pusser/i, "#6E3B1E", false],
  [/bourbon|rye|whisk|scotch|cognac|brandy|applejack|aged|gold|amber|jamaica|demerara|reserve|añejo|reposado|st\. james|rhum st/i, "#C27A34", false],
  [/ginger beer|ginger/i, "#D8B56E", false],
  [/champagne|sparkling|prosecco/i, "#EFE3B0", false],
  [/lager|beer/i, "#E8C35A", false],
  [/soda|tonic|water/i, "#E4EEF0", true],
  [/dry vermouth|blanc|bianco|cocchi|lillet/i, "#EDE6C8", true],
  [/simple|cane|agave|syrup|sugar/i, "#F2DFB4", true],
  [/cointreau|triple sec|maraschino|elderflower|liqueur/i, "#F1ECDD", true],
  [/gin|vodka|rum|rhum|blanco|silver|tequila|mezcal|cachaça|absinthe|pernod|sake|pisco|agricole/i, "#ECE9DC", true],
];

function colourOf(name: string): [string, boolean] {
  for (const [re, c, clear] of PALETTE) if (re.test(name)) return [c, clear];
  return ["#D9CFBC", false];
}

type Garnish = "wheel" | "twist" | "cherry" | "mint" | "pineapple" | null;
function garnishOf(text?: string): Garnish {
  if (!text) return null;
  if (/cherr/i.test(text)) return "cherry";
  if (/mint/i.test(text)) return "mint";
  if (/pineapple/i.test(text)) return "pineapple";
  if (/twist|peel|zest/i.test(text)) return "twist";
  if (/lime|lemon|orange|grapefruit|wheel|wedge/i.test(text)) return "wheel";
  return null;
}

/** Rind and flesh colours for citrus wheels and twists. */
function citrusOf(text = ""): [string, string] {
  if (/orange/i.test(text)) return ["#F2A93B", "#FBE3B8"];
  if (/grapefruit/i.test(text)) return ["#F2867A", "#FAD5CC"];
  if (/lemon/i.test(text)) return ["#F0D64A", "#FBF1C0"];
  return ["#8CC63F", "#E7EEC0"];
}

// Fill fraction -> y, and interior half-width at y, per shape (approximated).
function yAt(shape: Shape, f: number): number {
  const fc = Math.max(0, Math.min(f, 1));
  if (shape === "coupe") return 112 - 52 * Math.sqrt(fc);
  if (shape === "nn") return 120 - 70 * Math.pow(fc, 0.6);
  if (shape === "mart") return 120 - 65 * Math.pow(fc, 1 / 3);
  if (shape === "rocks") return 196 - 96 * fc;
  return 196 - 156 * fc;
}
function edgeX(shape: Shape, y: number): number {
  let w: number;
  if (shape === "coupe") w = 60 * Math.sqrt(Math.max(0, (112 - y) / 52));
  else if (shape === "nn") w = 40 * Math.pow(Math.max(0, (120 - y) / 70), 0.6);
  else if (shape === "mart") w = 55 * Math.max(0, (120 - y) / 65);
  else if (shape === "rocks") w = 45;
  else w = 30;
  return 100 + w;
}

const RIM: Record<Shape, [number, number]> = { coupe: [156, 56], nn: [138, 46], mart: [150, 52], rocks: [140, 96], high: [126, 36] };
// Outlines, ice and labels follow the text colour, so the glass works in light and dark.
const INK = "currentColor";
// Line weights are in screen pixels (non-scaling), so thumbnails and the big stage glass match.
const LINE = { glass: 2, detail: 1, hair: 0.75 };
const ns = { vectorEffect: "non-scaling-stroke" as const };

// Crop each shape to its own height so short glasses (rocks) aren't drawn tiny.
const VIEWBOX: Record<Shape, (labels: boolean) => string> = {
  coupe: (l) => (l ? "0 10 300 210" : "10 15 180 205"),
  nn: (l) => (l ? "0 10 300 210" : "10 10 180 210"),
  mart: (l) => (l ? "0 10 300 210" : "10 15 180 205"),
  rocks: (l) => (l ? "0 60 300 160" : "15 70 170 150"),
  high: (l) => (l ? "0 10 300 210" : "10 10 180 210"),
};

// Glass geometry: the interior (clip) and the outline, drawn as clean vectors.
const BOWL: Record<Shape, string> = {
  coupe: "M40 60 C40 100 80 112 100 112 C120 112 160 100 160 60 Z",
  nn: "M60 50 C60 95 80 120 100 120 C120 120 140 95 140 50 Z",
  mart: "M45 55 L155 55 L100 120 Z",
  rocks: "M55 100 H145 V196 H55 Z",
  high: "M70 40 H130 V196 H70 Z",
};
const OUTLINE: Record<Shape, string> = {
  coupe: "M40 60 C40 100 80 112 100 112 C120 112 160 100 160 60 M100 112 V200 M72 200 H128",
  nn: "M60 50 C60 95 80 120 100 120 C120 120 140 95 140 50 M100 120 V200 M76 200 H124",
  mart: "M45 55 L100 120 L155 55 M100 120 V200 M72 200 H128",
  rocks: "M55 100 V206 H145 V100",
  high: "M70 40 V206 H130 V40",
};
// Thick glass base for tumblers.
const BASE: Partial<Record<Shape, [number, number, number]>> = { rocks: [55, 196, 90], high: [70, 196, 60] };

export interface GlassDrawingProps {
  ingredients: (Ingredient & { scaledMl?: number })[];
  glass: string;
  method: Method;
  served: Served;
  garnish?: string;
  /** Glass brim capacity in ml; defaults by glass shape. */
  capacityMl?: number;
  /** Override the drawn shape (e.g. when the reader picks another glass). */
  shape?: Shape;
  labels?: boolean;
  unit?: Unit;
  name?: string;
  className?: string;
}

export default function GlassDrawing({
  ingredients,
  glass,
  method,
  served,
  garnish,
  capacityMl,
  shape: shapeProp,
  labels = false,
  unit = "oz",
  name,
  className,
}: GlassDrawingProps) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const shape = shapeProp ?? shapeFor(glass);
  const cap = capacityMl ?? CAPACITY[shape];
  const room = cap - iceMl(shape, served, cap);
  const dil = DILUTION[method] ?? 0.3;

  // Only liquids with a volume become bands; toppers fill to ~85% if unmeasured.
  const liquids = ingredients
    .map((i) => ({ name: i.name, ml: i.scaledMl ?? i.ml ?? 0, topper: i.scaling === "topper" }))
    .filter((i) => i.ml > 0 || i.topper);
  const measured = liquids.reduce((a, i) => a + i.ml * (1 + dil), 0);
  const toppers = liquids.filter((l) => l.topper && l.ml === 0);
  const topUp = toppers.length ? Math.max(0, room * 0.85 - measured) / toppers.length : 0;

  type Layer = { y: number; h: number; mid: number; name: string; ml: number; color: string; clear: boolean; measured: boolean };
  const layers: Layer[] = [];
  let cum = 0;
  let prevY = yAt(shape, 0);
  for (const l of liquids.slice(0, 8)) {
    const ml = l.ml || topUp / (1 + dil);
    cum += ml * (1 + dil);
    const top = Math.min(yAt(shape, cum / room), prevY - 1.5);
    const [color, clear] = colourOf(l.name);
    layers.push({ y: top, h: prevY - top, mid: (top + prevY) / 2, name: l.name, ml, color, clear, measured: l.ml > 0 });
    prevY = top;
  }
  const topY = prevY;

  const labelSlots: { x1: number; y1: number; ty: number; name: string; amt: string }[] = [];
  if (labels) {
    let lastTy = 230;
    for (const L of layers) {
      const ty = Math.min(L.mid, lastTy - 13);
      lastTy = ty;
      const amt = L.measured ? (unit === "ml" ? mlText(L.ml) : ozText(L.ml)) : "top";
      const nm = L.name.length > 18 ? L.name.slice(0, 17) + "…" : L.name; // keep the amount visible
      labelSlots.push({ x1: edgeX(shape, L.mid) - 6, y1: L.mid, ty, name: nm, amt });
    }
  }

  const g = garnishOf(garnish);
  const [rind, flesh] = citrusOf(garnish);
  const [rx, ry] = RIM[shape];
  const hatch = `h${uid}`;
  const clip = `c${uid}`;
  const aria = `${name ?? "Drink"} in a ${glass.replace(/-/g, " ")}, layered by ingredient`;
  const iced = served !== "up" && (shape === "rocks" || shape === "high");
  const base = BASE[shape];

  return (
    <svg
      viewBox={VIEWBOX[shape](labels)}
      className={className}
      style={{ display: "block", width: "100%", height: "100%" }}
      role="img"
      aria-label={aria}
    >
      <defs>
        <pattern id={hatch} width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="4" stroke={INK} strokeWidth="0.6" opacity="0.28" />
        </pattern>
        <clipPath id={clip}>
          <path d={BOWL[shape]} />
        </clipPath>
      </defs>

      {/* liquid bands */}
      <g clipPath={`url(#${clip})`}>
        {layers.map((L, i) => (
          <g key={i}>
            <rect x="20" y={L.y} width="160" height={L.h + 0.4} fill={L.color} />
            {L.clear && <rect x="20" y={L.y} width="160" height={L.h + 0.4} fill={`url(#${hatch})`} />}
          </g>
        ))}
        {layers.slice(1).map((L, i) => (
          <line key={i} x1="20" x2="180" y1={L.y + L.h} y2={L.y + L.h} stroke={INK} strokeOpacity="0.45" strokeWidth={LINE.hair} {...ns} />
        ))}
        {layers.length > 0 && <line x1="20" x2="180" y1={topY} y2={topY} stroke={INK} strokeWidth={LINE.detail} {...ns} />}

        {/* ice: clean rounded squares */}
        {iced && shape === "rocks" && (
          <rect x="72" y={Math.max(topY - 8, 106)} width="52" height="52" rx="6" fill="#ffffff" fillOpacity="0.35" stroke={INK} strokeWidth={LINE.detail} transform="rotate(-8 98 150)" {...ns} />
        )}
        {iced &&
          shape === "high" &&
          [
            [80, 66, 8],
            [86, 106, -6],
            [78, 146, 4],
          ].map(([x, y, r]) => (
            <rect key={y} x={x} y={y} width="34" height="32" rx="4" fill="#ffffff" fillOpacity="0.35" stroke={INK} strokeWidth={LINE.detail} transform={`rotate(${r} ${x + 17} ${y + 16})`} {...ns} />
          ))}
      </g>

      {/* glass */}
      {base && <rect x={base[0]} y={base[1]} width={base[2]} height="10" fill={INK} fillOpacity="0.12" />}
      <path d={OUTLINE[shape]} fill="none" stroke={INK} strokeWidth={LINE.glass} strokeLinecap="round" strokeLinejoin="round" {...ns} />
      {(shape === "coupe" || shape === "nn" || shape === "mart") && (
        <line
          x1={shape === "coupe" ? 40 : shape === "nn" ? 60 : 45}
          x2={shape === "coupe" ? 160 : shape === "nn" ? 140 : 155}
          y1={shape === "coupe" ? 60 : shape === "nn" ? 50 : 55}
          y2={shape === "coupe" ? 60 : shape === "nn" ? 50 : 55}
          stroke={INK}
          strokeOpacity="0.35"
          strokeWidth={LINE.hair}
          {...ns}
        />
      )}

      {/* garnish: simple geometric marks */}
      {g && (
        <g transform={`translate(${rx} ${ry})`} stroke={INK} strokeWidth={LINE.detail} {...ns}>
          {g === "wheel" && (
            <>
              <circle r="13" fill={rind} {...ns} />
              <circle r="9.5" fill={flesh} strokeOpacity="0.6" {...ns} />
              <path d="M0 -9.5 V9.5 M-8.2 -4.75 L8.2 4.75 M-8.2 4.75 L8.2 -4.75" fill="none" strokeOpacity="0.6" {...ns} />
            </>
          )}
          {g === "twist" && <path d="M-6 -2 C2 -14 16 -8 10 2 C4 12 16 18 22 10" fill="none" stroke={/lemon/i.test(garnish ?? "") ? "#F0D64A" : "#E39A3B"} strokeWidth="3" strokeLinecap="round" {...ns} />}
          {g === "pineapple" && (
            <>
              {/* half a pineapple slice sitting on the rim, rind up, two leaves */}
              <path d="M-3 -15 L-8 -30 L2 -17 M3 -15 L8 -31 L6 -16" fill="#7CBF5A" strokeLinejoin="round" {...ns} />
              <path d="M-17 4 A17 17 0 0 1 17 4 Z" fill="#F2D57A" strokeLinejoin="round" {...ns} />
              <path d="M-14.5 -3 A17 17 0 0 1 14.5 -3" fill="none" stroke="#B9772E" strokeWidth="3" {...ns} />
              <path d="M0 4 V-8 M0 4 L-9 -4 M0 4 L9 -4" fill="none" strokeOpacity="0.45" {...ns} />
            </>
          )}
          {g === "cherry" && (
            <>
              <path d="M0 -4 L12 -24" fill="none" strokeLinecap="round" {...ns} />
              <circle cy="3" r="8" fill="#8A1C2E" {...ns} />
            </>
          )}
          {g === "mint" && (
            <>
              <path d="M0 10 V-18" fill="none" strokeLinecap="round" {...ns} />
              <ellipse cx="-7" cy="-10" rx="7" ry="4" fill="#7CBF5A" transform="rotate(-30 -7 -10)" {...ns} />
              <ellipse cx="7" cy="-2" rx="7" ry="4" fill="#7CBF5A" transform="rotate(30 7 -2)" {...ns} />
              <ellipse cx="0" cy="-22" rx="4" ry="6.5" fill="#7CBF5A" {...ns} />
            </>
          )}
        </g>
      )}

      {/* labels: dot on the band, straight leader, mono caps — like the pairings ring */}
      {labels && (
        <g fontFamily="JetBrains Mono, ui-monospace, monospace" fontSize="6.6" fill={INK} style={{ textTransform: "uppercase", letterSpacing: "0.02em" }}>
          {labelSlots.map((b, i) => (
            <g key={i}>
              <path d={`M${b.x1.toFixed(1)} ${b.y1.toFixed(1)} L172 ${b.ty.toFixed(1)} H178`} fill="none" stroke={INK} strokeOpacity="0.55" strokeWidth={LINE.hair} {...ns} />
              <circle cx={b.x1} cy={b.y1} r="1.7" fill={INK} />
              <text x="181" y={(b.ty + 2.3).toFixed(1)}>
                {b.name} <tspan className="fill-accent">{b.amt}</tspan>
              </text>
            </g>
          ))}
        </g>
      )}
    </svg>
  );
}
