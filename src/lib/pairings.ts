// Ingredient pairings: which pickable ingredients appear together across specs.
// Runs at build time; the page receives plain data plus a fixed map layout.
import { CANON_BY_ID, GROUPS, canonIds, type Group } from "./ingredients";
import type { Recipe } from "./types";

export interface PairSpec {
  slug: string;
  name: string;
  source: string;
  ids: string[]; // every pickable id in the spec
}

export interface PairNode {
  id: string;
  label: string;
  group: Group;
  color: string;
  count: number; // specs using it
  x: number; // -1 when the ingredient is too rare for the map
  y: number;
  angle: number; // degrees, for outward-pointing labels
}

export interface PairEdge {
  a: string;
  b: string;
  count: number; // specs using both
  lift: number; // how much more often than chance
}

const MIN_SPECS = 3; // ingredients in fewer specs are left off the map

/**
 * Co-occurrence across specs. Two ids only count as a pair when they come from
 * different recipe ingredients, so "Dark Jamaican rum" doesn't pair Rum with
 * Jamaican rum.
 */
export function buildPairings(recipes: Recipe[]) {
  const specs: PairSpec[] = [];
  const nodeCount = new Map<string, number>();
  const pairCount = new Map<string, number>();
  const key = (a: string, b: string) => (a < b ? `${a}|${b}` : `${b}|${a}`);

  for (const r of recipes) {
    const groups = r.ingredients.map((i) => canonIds(i.name)).filter((g) => g.length);
    const ids = [...new Set(groups.flat())];
    if (!ids.length) continue;
    specs.push({ slug: r.slug, name: r.name, source: r.source.site, ids });
    for (const id of ids) nodeCount.set(id, (nodeCount.get(id) ?? 0) + 1);
    const seen = new Set<string>();
    for (let i = 0; i < groups.length; i++)
      for (let j = i + 1; j < groups.length; j++)
        for (const a of groups[i])
          for (const b of groups[j]) {
            if (a === b) continue;
            const k = key(a, b);
            if (seen.has(k)) continue;
            seen.add(k);
            pairCount.set(k, (pairCount.get(k) ?? 0) + 1);
          }
  }

  const n = specs.length;
  const edges: PairEdge[] = [...pairCount].map(([k, count]) => {
    const [a, b] = k.split("|");
    const lift = (count * n) / ((nodeCount.get(a) ?? 1) * (nodeCount.get(b) ?? 1));
    return { a, b, count, lift: Math.round(lift * 10) / 10 };
  });

  const mapIds = [...nodeCount].filter(([, c]) => c >= MIN_SPECS).map(([id]) => id);
  const onMap = new Set(mapIds);
  const mapEdges = pickMapEdges(edges.filter((e) => onMap.has(e.a) && onMap.has(e.b)));
  const pos = layout(mapIds, mapEdges, nodeCount);

  const nodes: PairNode[] = [...nodeCount].map(([id, count]) => {
    const k = CANON_BY_ID.get(id)!;
    const p = pos.get(id);
    return { id, label: k.label, group: k.group, color: k.color, count, x: p?.x ?? -1, y: p?.y ?? -1, angle: p?.angle ?? 0 };
  });

  return { specs, nodes, edges, mapEdges };
}

/** Keep the map readable: every node's 3 strongest links, plus any link seen in 4+ specs. */
function pickMapEdges(edges: PairEdge[]) {
  const keep = new Set<PairEdge>(edges.filter((e) => e.count >= 4));
  const byNode = new Map<string, PairEdge[]>();
  for (const e of edges) {
    byNode.set(e.a, [...(byNode.get(e.a) ?? []), e]);
    byNode.set(e.b, [...(byNode.get(e.b) ?? []), e]);
  }
  for (const list of byNode.values()) {
    list.sort((x, y) => y.count - x.count || y.lift - x.lift);
    // top 3 links seen in 2+ specs; a node with none keeps its single best link
    const strong = list.filter((e) => e.count >= 2).slice(0, 3);
    (strong.length ? strong : list.slice(0, 1)).forEach((e) => keep.add(e));
  }
  return [...keep];
}

/**
 * Ring layout in a 1000×1000 box: ingredients around a circle, grouped by type
 * (spirits, liqueurs, citrus…) with a small gap between groups, most-used first.
 * Each node also gets its angle so labels can point outward.
 */
function layout(ids: string[], _edges: PairEdge[], counts: Map<string, number>) {
  const C = 500;
  const R = 280;
  const order = [...ids].sort((a, b) => {
    const ga = GROUPS.indexOf(CANON_BY_ID.get(a)!.group);
    const gb = GROUPS.indexOf(CANON_BY_ID.get(b)!.group);
    return ga - gb || (counts.get(b) ?? 0) - (counts.get(a) ?? 0) || a.localeCompare(b);
  });
  const groupsUsed = new Set(order.map((id) => CANON_BY_ID.get(id)!.group)).size;
  const GAP = 1.6; // a group gap is worth this many node slots
  const slots = order.length + groupsUsed * GAP;
  const out = new Map<string, { x: number; y: number; angle: number }>();
  let pos = GAP / 2;
  let prev: Group | null = null;
  for (const id of order) {
    const g = CANON_BY_ID.get(id)!.group;
    if (prev && g !== prev) pos += GAP;
    prev = g;
    const t = (pos / slots) * Math.PI * 2 - Math.PI / 2;
    out.set(id, { x: Math.round(C + Math.cos(t) * R), y: Math.round(C + Math.sin(t) * R), angle: Math.round((t * 180) / Math.PI) });
    pos += 1;
  }
  return out;
}
