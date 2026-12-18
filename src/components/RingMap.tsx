// Ingredient ring: every common ingredient around a circle, grouped by type, with
// curves for the pairings. Focusing an ingredient shows all of its partners.
import type { PairEdge, PairNode } from "@/lib/pairings";

const C = 500;

function curve(a: PairNode, b: PairNode) {
  // bend toward the centre; closer neighbours on the ring bend less
  const cx = C + ((a.x + b.x) / 2 - C) * 0.25;
  const cy = C + ((a.y + b.y) / 2 - C) * 0.25;
  return `M${a.x} ${a.y} Q${cx} ${cy} ${b.x} ${b.y}`;
}

export default function RingMap({
  nodes,
  mapEdges,
  edges,
  focus,
  selected,
  onHover,
  onToggle,
}: {
  nodes: PairNode[];
  mapEdges: PairEdge[];
  edges: PairEdge[];
  focus: string | null;
  selected: string[];
  onHover: (id: string | null) => void;
  onToggle: (id: string) => void;
}) {
  const onMap = nodes.filter((n) => n.x >= 0);
  const N = new Map(onMap.map((n) => [n.id, n]));
  const focusEdges = focus ? edges.filter((e) => (e.a === focus || e.b === focus) && N.has(e.a) && N.has(e.b)) : [];
  const partners = new Set(focusEdges.flatMap((e) => [e.a, e.b]));
  const maxFocus = Math.max(1, ...focusEdges.map((e) => e.count));
  const maxAll = Math.max(1, ...mapEdges.map((e) => e.count));

  return (
    <svg viewBox="-40 -40 1080 1080" className="block h-full w-full text-ink" role="group" aria-label="Ingredient pairing map">
      <g fill="none" stroke="currentColor">
        {!focus &&
          mapEdges.map((e) => (
            <path key={`${e.a}|${e.b}`} d={curve(N.get(e.a)!, N.get(e.b)!)} strokeOpacity={0.06 + (0.42 * e.count) / maxAll} strokeWidth={0.6 + e.count / 9} />
          ))}
        {focus &&
          focusEdges
            .sort((x, y) => x.count - y.count)
            .map((e) => (
              <path
                key={`${e.a}|${e.b}`}
                d={curve(N.get(e.a)!, N.get(e.b)!)}
                className="stroke-accent"
                strokeOpacity={0.25 + (0.75 * e.count) / maxFocus}
                strokeWidth={1 + (5 * e.count) / maxFocus}
              />
            ))}
      </g>

      {onMap.map((n) => {
        const sel = selected.includes(n.id);
        const dim = focus && n.id !== focus && !partners.has(n.id) && !sel;
        const flip = n.angle > 90 || n.angle < -90;
        const r = 9; // every ingredient the same size; usage shows in the edges and counts
        return (
          <g
            key={n.id}
            role="button"
            tabIndex={0}
            aria-pressed={sel}
            aria-label={`${n.label}, ${n.count} specs`}
            className="cursor-pointer outline-none [&:focus-visible_circle]:stroke-accent"
            style={{ opacity: dim ? 0.22 : 1, transition: "opacity 0.2s" }}
            onMouseEnter={() => onHover(n.id)}
            onMouseLeave={() => onHover(null)}
            onFocus={() => onHover(n.id)}
            onBlur={() => onHover(null)}
            onClick={() => onToggle(n.id)}
            onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), onToggle(n.id))}
          >
            <circle cx={n.x} cy={n.y} r={r + 14} fill="transparent" />
            <circle cx={n.x} cy={n.y} r={r} fill={n.color} stroke="currentColor" strokeWidth={sel ? 0 : 1.5} />
            {sel && <circle cx={n.x} cy={n.y} r={r + 6} fill="none" className="stroke-accent" strokeWidth="3" />}
            <text
              transform={`translate(${n.x} ${n.y}) rotate(${flip ? n.angle + 180 : n.angle})`}
              x={flip ? -(r + 12) : r + 12}
              dy="6"
              textAnchor={flip ? "end" : "start"}
              fontSize="19"
              className={`font-mono uppercase ${sel || n.id === focus ? "fill-accent" : "fill-current"}`}
            >
              {n.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
