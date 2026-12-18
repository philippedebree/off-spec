// Venn diagram for 1–3 ingredients. Each region is clickable and shows how many
// specs use exactly that combination of the picked ingredients.
import { useId, useRef, useState } from "react";

export interface VennSet {
  id: string;
  label: string;
}

const GEOM: Record<number, { c: [number, number][]; r: number; labels: Record<number, [number, number]>; names: [number, number, string][] }> = {
  1: { c: [[300, 210]], r: 150, labels: { 1: [300, 210] }, names: [[300, 40, "middle"]] },
  2: {
    c: [[230, 210], [370, 210]],
    r: 150,
    labels: { 1: [150, 210], 2: [450, 210], 3: [300, 210] },
    names: [[150, 40, "middle"], [450, 40, "middle"]],
  },
  3: {
    c: [[240, 165], [360, 165], [300, 270]],
    r: 130,
    labels: { 1: [180, 130], 2: [420, 130], 4: [300, 345], 3: [300, 112], 5: [222, 250], 6: [378, 250], 7: [300, 205] },
    names: [[120, 24, "middle"], [480, 24, "middle"], [300, 418, "middle"]],
  },
};

export default function Venn({
  sets,
  counts,
  active,
  onPick,
}: {
  sets: VennSet[];
  /** Specs per region, keyed by bitmask of which sets are present (1 = first set). */
  counts: Map<number, number>;
  active: number | null;
  onPick: (mask: number) => void;
}) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const svgRef = useRef<SVGSVGElement>(null);
  const [hover, setHover] = useState<number | null>(null);
  const n = sets.length;
  const g = GEOM[n];
  if (!g) return null;

  // Masks don't clip hit-testing, so work out the region from which circles contain the pointer.
  const regionAt = (e: React.MouseEvent) => {
    const svg = svgRef.current;
    if (!svg) return 0;
    const box = svg.getBoundingClientRect();
    const x = ((e.clientX - box.left) / box.width) * 600;
    const y = ((e.clientY - box.top) / box.height) * 430;
    return g.c.reduce((m, [cx, cy], i) => (Math.hypot(x - cx, y - cy) <= g.r ? m | (1 << i) : m), 0);
  };
  const masks = Array.from({ length: (1 << n) - 1 }, (_, i) => i + 1);

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 600 430"
      className={`block h-auto w-full max-w-[560px] ${hover ? "cursor-pointer" : ""}`}
      role="group"
      aria-label="Venn diagram of the picked ingredients"
      onMouseMove={(e) => setHover(regionAt(e) || null)}
      onMouseLeave={() => setHover(null)}
      onClick={(e) => {
        const m = regionAt(e);
        if (m) onPick(m);
      }}
    >
      <defs>
        {g.c.map(([x, y], i) => (
          <clipPath key={i} id={`c${uid}${i}`}>
            <circle cx={x} cy={y} r={g.r} />
          </clipPath>
        ))}
        {masks.map((m) => (
          <mask key={m} id={`m${uid}${m}`}>
            <rect width="600" height="430" fill="white" />
            {g.c.map(([x, y], i) => (m & (1 << i) ? null : <circle key={i} cx={x} cy={y} r={g.r} fill="black" />))}
          </mask>
        ))}
      </defs>

      {masks.map((m) => {
        const inside = g.c.map((_, i) => i).filter((i) => m & (1 << i));
        const count = counts.get(m) ?? 0;
        const on = active === m;
        // nest clip paths for the intersection, then mask out the other circles
        let shape: React.ReactNode = <rect width="600" height="430" />;
        for (const i of inside) shape = <g clipPath={`url(#c${uid}${i})`}>{shape}</g>;
        const names = inside.map((i) => sets[i].label);
        return (
          <g
            key={m}
            role="button"
            tabIndex={0}
            aria-pressed={on}
            aria-label={`${count} specs with ${names.join(" and ")}${inside.length < n ? " only" : ""}`}
            className="outline-none [&:focus-visible>g]:fill-accent [&:focus-visible>g]:opacity-20"
            pointerEvents="none"
            onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), onPick(m))}
          >
            <g mask={`url(#m${uid}${m})`} className={`transition-colors ${on ? "fill-accent opacity-25" : hover === m ? "fill-accent opacity-10" : "fill-transparent"}`}>
              {shape}
            </g>
          </g>
        );
      })}

      {g.c.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={g.r} fill="none" stroke="currentColor" strokeWidth="1.5" pointerEvents="none" />
      ))}

      {masks.map((m) => {
        const [x, y] = g.labels[m];
        const count = counts.get(m) ?? 0;
        return (
          <text
            key={m}
            x={x}
            y={y}
            textAnchor="middle"
            dominantBaseline="central"
            pointerEvents="none"
            className={`font-sans font-semibold ${active === m ? "fill-accent" : count ? "fill-current" : "fill-current opacity-30"}`}
            fontSize={m === (1 << n) - 1 ? 34 : 26}
          >
            {count}
          </text>
        );
      })}

      {g.names.map(([x, y, anchor], i) => (
        <text key={i} x={x} y={y} textAnchor={anchor as "middle"} className="fill-current font-mono uppercase" fontSize="14" pointerEvents="none">
          {sets[i].label}
        </text>
      ))}
    </svg>
  );
}
