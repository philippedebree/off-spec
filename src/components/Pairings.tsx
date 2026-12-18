"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { PairEdge, PairNode, PairSpec } from "@/lib/pairings";
import RingMap from "./RingMap";
import Split from "./Split";
import Venn from "./Venn";

const MAX = 3;
const fold = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const join = (xs: string[]) => (xs.length > 1 ? `${xs.slice(0, -1).join(", ")} and ${xs.at(-1)}` : (xs[0] ?? ""));

export default function Pairings({
  specs,
  nodes,
  edges,
  mapEdges,
}: {
  specs: PairSpec[];
  nodes: PairNode[];
  edges: PairEdge[];
  mapEdges: PairEdge[];
}) {
  const [sel, setSel] = useState<string[]>([]);
  const [hover, setHover] = useState<string | null>(null);
  const [region, setRegion] = useState<number | null>(null);
  const [q, setQ] = useState("");

  const byId = useMemo(() => new Map(nodes.map((n) => [n.id, n])), [nodes]);
  const label = (id: string) => byId.get(id)?.label ?? id;
  const focus = hover ?? sel.at(-1) ?? null;

  const toggle = (id: string) => {
    setRegion(null);
    setSel((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id].slice(-MAX)));
  };

  // Specs per Venn region (bitmask over the picked ingredients).
  const regions = useMemo(() => {
    const m = new Map<number, PairSpec[]>();
    if (!sel.length) return m;
    for (const s of specs) {
      const mask = sel.reduce((acc, id, i) => (s.ids.includes(id) ? acc | (1 << i) : acc), 0);
      if (mask) m.set(mask, [...(m.get(mask) ?? []), s]);
    }
    return m;
  }, [specs, sel]);
  const counts = new Map([...regions].map(([k, v]) => [k, v.length]));
  const all = (1 << sel.length) - 1;
  const shownRegion = region ?? (sel.length ? all : null);
  const regionSpecs = shownRegion ? (regions.get(shownRegion) ?? []) : [];
  const inside = sel.filter((_, i) => shownRegion && shownRegion & (1 << i)).map(label);
  const outside = sel.filter((_, i) => shownRegion && !(shownRegion & (1 << i))).map(label);

  // Partners of the focused ingredient, strongest first.
  const partners = focus
    ? edges
        .filter((e) => e.a === focus || e.b === focus)
        .map((e) => ({ id: e.a === focus ? e.b : e.a, count: e.count, lift: e.lift }))
        .sort((a, b) => b.count - a.count || b.lift - a.lift)
        .slice(0, 12)
    : [];
  const focusCount = focus ? (byId.get(focus)?.count ?? 1) : 1;

  const topPairs = [...edges].sort((a, b) => b.count - a.count || b.lift - a.lift).slice(0, 12);
  const surprising = [...edges].filter((e) => e.count >= 3).sort((a, b) => b.lift - a.lift).slice(0, 8);

  const needle = fold(q.trim());
  const searchHits = needle ? nodes.filter((n) => fold(n.label).includes(needle)).slice(0, 12) : [];
  const popular = [...nodes].sort((a, b) => b.count - a.count).slice(0, 14);

  return (
    <Split
      stage={
        <div className="flex h-[380px] items-center justify-center p-2 sm:h-[520px] lg:h-full lg:p-4">
          <RingMap nodes={nodes} mapEdges={mapEdges} edges={edges} focus={focus} selected={sel} onHover={setHover} onToggle={toggle} />
        </div>
      }
      stageFooter={
        focus
          ? `${label(focus)} · ${focusCount} specs · ${edges.filter((e) => e.a === focus || e.b === focus).length} partners`
          : "Tap up to 3 to compare"
      }
    >
      <h1 className="display m-0 text-[44px] sm:text-[64px] lg:text-[72px]">Pairings</h1>
      <p className="mt-6 mb-0 max-w-[52ch] text-ink-70">
        Which ingredients turn up together, and how often. Pick up to three on the ring or below to see how their
        specs overlap.
      </p>

      <div className="mt-14 sm:mt-20">
        <section className="row">
          <h2 className="label m-0 pt-2">Compare</h2>
          <div>
            <div className="flex min-h-8 flex-wrap items-center gap-1.5">
              {sel.length === 0 && <span className="text-ink-60">Nothing picked yet.</span>}
              {sel.map((id, i) => (
                <button key={id} type="button" className="toggle font-sans text-[14px] normal-case" aria-pressed="true" onClick={() => toggle(id)} aria-label={`Remove ${label(id)}`}>
                  <span className="mono opacity-60">{"ABC"[i]}</span> {label(id)} ×
                </button>
              ))}
              {sel.length > 0 && (
                <button type="button" className="mono ml-1 min-h-8 px-1 text-ink-60 underline underline-offset-4 hover:text-accent" onClick={() => (setSel([]), setRegion(null))}>
                  Clear
                </button>
              )}
            </div>
            <label htmlFor="pair-search" className="sr-only">
              Find an ingredient
            </label>
            <input id="pair-search" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Find an ingredient" className="field mt-4" />
            <div className="mt-3 flex flex-wrap gap-1.5">
              {(needle ? searchHits : popular).map((n) => (
                <button key={n.id} type="button" className="toggle font-sans text-[14px] normal-case" aria-pressed={sel.includes(n.id)} onClick={() => toggle(n.id)}>
                  {n.label} <span className="mono opacity-60">{n.count}</span>
                </button>
              ))}
              {needle && searchHits.length === 0 && <span className="text-ink-60">No ingredient matches “{q}”.</span>}
            </div>
          </div>
        </section>

        {sel.length > 0 && (
          <section className="row">
            <h2 className="label m-0">Overlap</h2>
            <div>
              <Venn sets={sel.map((id) => ({ id, label: label(id) }))} counts={counts} active={shownRegion} onPick={setRegion} />
              <p className="mono m-0 mt-2 text-ink-60">Numbers are specs · click a region to list them</p>

              <h3 className="m-0 mt-8 text-[17px] font-medium">
                <span className="text-accent">{regionSpecs.length}</span> {regionSpecs.length === 1 ? "spec" : "specs"} with {join(inside)}
                {outside.length > 0 && <span className="text-ink-60">, without {join(outside)}</span>}
              </h3>
              <ul className="m-0 mt-2 list-none p-0">
                {regionSpecs.map((s) => (
                  <li key={s.slug}>
                    <Link href={`/recipes/${s.slug}`} className="list-link">
                      <span className="name min-w-0">{s.name}</span>
                      <span className="mono shrink-0 text-ink-60">{s.source}</span>
                    </Link>
                  </li>
                ))}
              </ul>
              {regionSpecs.length === 0 && <p className="m-0 mt-2 text-ink-60">No spec uses that combination yet.</p>}
            </div>
          </section>
        )}

        {focus ? (
          <section className="row">
            <h2 className="label m-0">Goes with {label(focus)}</h2>
            <div>
              <ul className="m-0 list-none p-0">
                {partners.map((p) => (
                  <li key={p.id} className="border-b border-line">
                    <button type="button" onClick={() => toggle(p.id)} className="group grid w-full cursor-pointer grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 py-2 text-left">
                      <span className={`truncate transition-colors group-hover:text-accent ${sel.includes(p.id) ? "text-accent" : ""}`}>{label(p.id)}</span>
                      <span className="mono text-ink-60">
                        {p.count} / {focusCount} · {p.lift >= 1 ? `${p.lift}× usual` : "less than usual"}
                      </span>
                      <span className="col-span-2 block h-1 overflow-hidden rounded-full bg-line">
                        <span className="block h-full rounded-full bg-accent" style={{ width: `${Math.max(3, (p.count / focusCount) * 100)}%` }} />
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
              <p className="mono m-0 mt-3 text-ink-60">
                Bar = share of {label(focus)} specs that also use it · “× usual” compares with how common it is overall
              </p>
            </div>
          </section>
        ) : (
          <>
            <section className="row">
              <h2 className="label m-0">Most common pairs</h2>
              <PairList pairs={topPairs} label={label} onPick={(a, b) => (setRegion(null), setSel([a, b]))} />
            </section>
            <section className="row">
              <h2 className="label m-0">Unusually close</h2>
              <div>
                <PairList pairs={surprising} label={label} onPick={(a, b) => (setRegion(null), setSel([a, b]))} lift />
                <p className="mono m-0 mt-3 text-ink-60">Pairs in 3+ specs that show up together far more than their popularity predicts</p>
              </div>
            </section>
          </>
        )}
      </div>
    </Split>
  );
}

function PairList({
  pairs,
  label,
  onPick,
  lift = false,
}: {
  pairs: PairEdge[];
  label: (id: string) => string;
  onPick: (a: string, b: string) => void;
  lift?: boolean;
}) {
  return (
    <ul className="m-0 list-none p-0">
      {pairs.map((e) => (
        <li key={`${e.a}|${e.b}`}>
          <button type="button" onClick={() => onPick(e.a, e.b)} className="list-link w-full cursor-pointer text-left">
            <span className="name min-w-0">
              {label(e.a)} <span className="text-ink-40">+</span> {label(e.b)}
            </span>
            <span className="mono shrink-0 text-ink-60">{lift ? `${e.lift}× usual · ${e.count}` : `${e.count} specs`}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}
