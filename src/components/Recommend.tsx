"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import type { Recipe } from "@/lib/types";
import { recommend, tasteProfile, type DrinkVector } from "@/lib/similar";
import { cap, glassLabel } from "@/lib/labels";
import GlassDrawing from "./GlassDrawing";
import Kinetic from "./Kinetic";
import Split from "./Split";
import StageGlass from "./StageGlass";
import { useUnit } from "./SpecControls";

export interface RecDrink {
  key: string;
  name: string;
  href: string;
  count: number;
  lead: Recipe;
}

// Liked drinks are remembered in this browser.
const KEY = "offspec.liked";
const listeners = new Set<() => void>();
let memory = "[]";
function subscribe(cb: () => void) {
  listeners.add(cb);
  window.addEventListener("storage", cb);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", cb);
  };
}
function read() {
  try {
    return window.localStorage.getItem(KEY) ?? memory;
  } catch {
    return memory;
  }
}
function write(keys: string[]) {
  memory = JSON.stringify(keys);
  try {
    window.localStorage.setItem(KEY, memory);
  } catch {
    /* storage unavailable: memory keeps it for this page */
  }
  listeners.forEach((l) => l());
}

const fold = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const join = (xs: string[]) => (xs.length > 1 ? `${xs.slice(0, -1).join(", ")} and ${xs.at(-1)}` : (xs[0] ?? ""));

export default function Recommend({
  drinks,
  vectors,
  labels,
}: {
  drinks: RecDrink[];
  vectors: DrinkVector[];
  labels: Record<string, string>;
}) {
  const raw = useSyncExternalStore(subscribe, read, () => "[]");
  const byKey = useMemo(() => new Map(drinks.map((d) => [d.key, d])), [drinks]);
  const liked = useMemo(() => {
    try {
      return (JSON.parse(raw) as string[]).filter((k) => byKey.has(k));
    } catch {
      return [];
    }
  }, [raw, byKey]);
  const [q, setQ] = useState("");
  const [hover, setHover] = useState<string | null>(null);
  const [unit] = useUnit();

  // "Popular": most versions first, then drinks other drinks point to as related.
  const popular = useMemo(() => {
    const cited = new Map<string, number>();
    for (const v of vectors) for (const r of v.related) cited.set(r, (cited.get(r) ?? 0) + 1);
    return [...drinks].sort(
      (a, b) => b.count - a.count || (cited.get(b.key) ?? 0) - (cited.get(a.key) ?? 0) || a.name.localeCompare(b.name),
    );
  }, [drinks, vectors]);

  // /recommend?like=mai-tai (from "More like this" links) adds that drink once.
  useEffect(() => {
    const k = new URLSearchParams(window.location.search).get("like");
    if (k && byKey.has(k)) {
      const cur = JSON.parse(read()) as string[];
      if (!cur.includes(k)) write([...cur, k]);
      window.history.replaceState(null, "", window.location.pathname);
    }
  }, [byKey]);

  const toggle = (k: string) => write(liked.includes(k) ? liked.filter((x) => x !== k) : [...liked, k]);
  const label = (id: string) => labels[id] ?? id;

  const recs = useMemo(() => recommend(vectors, liked, 12), [vectors, liked]);
  const profile = useMemo(() => {
    const p = tasteProfile(vectors, liked);
    const max = Math.max(1e-9, ...Object.values(p));
    return Object.entries(p)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([id, w]) => ({ id, share: w / max }));
  }, [vectors, liked]);

  const needle = fold(q.trim());
  const suggestions = needle
    ? drinks.filter((d) => fold(d.name).includes(needle)).slice(0, 16)
    : popular.filter((d) => !liked.includes(d.key)).slice(0, 14);

  const hovered = hover ? recs.find((r) => r.key === hover) : undefined;
  const hoveredDrink = hovered ? byKey.get(hovered.key) : undefined;

  const stage = hoveredDrink && hovered ? (
    <StageGlass
      recipe={hoveredDrink.lead}
      labels
      unit={unit}
      title={hoveredDrink.name}
      meta={`${Math.round(hovered.score * 100)}% match · shares ${hovered.shared.slice(0, 3).map(label).join(", ")}`}
    />
  ) : liked.length ? (
    <div className="flex h-full flex-col px-5 pt-6 sm:px-6">
      <p className="label m-0">Your shelf</p>
      <div className={`mt-4 grid min-h-0 flex-1 content-center gap-x-4 gap-y-6 ${liked.length > 4 ? "grid-cols-3" : "grid-cols-2"}`}>
        {liked.slice(0, 9).map((k) => {
          const d = byKey.get(k)!;
          return (
            <figure key={k} className="stage-in m-0 flex flex-col items-center">
              <div className="h-[120px] w-full text-ink sm:h-[150px]">
                <GlassDrawing
                  ingredients={d.lead.ingredients}
                  glass={d.lead.glass}
                  method={d.lead.method}
                  served={d.lead.served}
                  garnish={d.lead.garnish}
                  capacityMl={d.lead.designed_for.glass_capacity_ml}
                  name={d.name}
                />
              </div>
              <figcaption className="mono mt-2 max-w-full truncate text-center">{d.name}</figcaption>
            </figure>
          );
        })}
      </div>
      {liked.length > 9 && <p className="mono m-0 mt-3 text-ink-60">+ {liked.length - 9} more</p>}
    </div>
  ) : (
    <div className="flex h-[260px] items-center justify-center overflow-hidden lg:h-full">
      <Kinetic text="Tell us what you like" className="max-w-[90%]" />
    </div>
  );

  return (
    <Split stage={stage} stageFooter={liked.length ? `${liked.length} liked · saved in this browser` : "Pick drinks you like"}>
      <h1 className="display m-0 text-[44px] sm:text-[64px] lg:text-[72px]">If you like…</h1>
      <p className="mt-6 mb-0 max-w-[52ch] text-ink-70">
        Pick a few cocktails you already love. Off-Spec finds the ingredients they share and suggests drinks built the
        same way. A shared Chartreuse counts for more than a shared squeeze of lime.
      </p>

      <div className="mt-14 sm:mt-20">
        <section className="row">
          <h2 className="label m-0 pt-2">You like</h2>
          <div>
            <div className="flex min-h-8 flex-wrap items-center gap-1.5">
              {liked.length === 0 && <span className="text-ink-60">Nothing yet. Pick from the list below.</span>}
              {liked.map((k) => (
                <button key={k} type="button" className="toggle font-sans text-[14px] normal-case" aria-pressed="true" aria-label={`Remove ${byKey.get(k)!.name}`} onClick={() => toggle(k)}>
                  {byKey.get(k)!.name} ×
                </button>
              ))}
              {liked.length > 0 && (
                <button type="button" className="mono ml-1 min-h-8 px-1 text-ink-60 underline underline-offset-4 hover:text-accent" onClick={() => write([])}>
                  Clear
                </button>
              )}
            </div>
            <label htmlFor="like-search" className="sr-only">
              Find a cocktail
            </label>
            <input id="like-search" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Find a cocktail you like" className="field mt-4" />
            {!needle && <p className="label m-0 mt-4">Popular</p>}
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {suggestions.map((d) => (
                <button key={d.key} type="button" className="toggle font-sans text-[14px] normal-case" aria-pressed={liked.includes(d.key)} onClick={() => toggle(d.key)}>
                  {liked.includes(d.key) ? "✓" : "+"} {d.name}
                </button>
              ))}
              {needle && suggestions.length === 0 && <span className="text-ink-60">No cocktail matches “{q}”.</span>}
            </div>
          </div>
        </section>

        {liked.length > 0 && (
          <section className="row">
            <h2 className="label m-0">Your taste</h2>
            <div>
              <ul className="m-0 grid list-none grid-cols-1 gap-x-8 gap-y-2.5 p-0 sm:grid-cols-2">
                {profile.map((p) => (
                  <li key={p.id}>
                    <span className="flex justify-between gap-3 text-[15px]">
                      <span className="truncate">{label(p.id)}</span>
                    </span>
                    <span className="mt-1 block h-1 overflow-hidden rounded-full bg-line">
                      <span className="block h-full rounded-full bg-accent" style={{ width: `${Math.max(4, p.share * 100)}%` }} />
                    </span>
                  </li>
                ))}
              </ul>
              <p className="mono m-0 mt-4 text-ink-60">What your picks have in common · rarer ingredients weigh more</p>
            </div>
          </section>
        )}

        <section className="row">
          <h2 className="label m-0">Try next</h2>
          <div>
            {liked.length === 0 && <p className="m-0 text-ink-60">Pick a drink or two and suggestions appear here.</p>}
            <ol className="m-0 list-none p-0">
              {recs.map((r, i) => {
                const d = byKey.get(r.key)!;
                return (
                  <li key={r.key} className="border-b border-line last:border-b-0">
                    <Link
                      href={d.href}
                      onMouseEnter={() => setHover(r.key)}
                      onMouseLeave={() => setHover(null)}
                      onFocus={() => setHover(r.key)}
                      onBlur={() => setHover(null)}
                      className="group flex items-center gap-4 py-3"
                    >
                      <span className="mono w-5 shrink-0 self-start pt-2 text-ink-60">{String(i + 1).padStart(2, "0")}</span>
                      <span className="block h-[72px] w-[56px] shrink-0 text-ink">
                        <GlassDrawing
                          ingredients={d.lead.ingredients}
                          glass={d.lead.glass}
                          method={d.lead.method}
                          served={d.lead.served}
                          garnish={d.lead.garnish}
                          capacityMl={d.lead.designed_for.glass_capacity_ml}
                          name={d.name}
                        />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex flex-wrap items-baseline justify-between gap-x-4">
                          <span className="display text-[22px] transition-colors group-hover:text-accent sm:text-[24px]">{d.name}</span>
                          <span className="mono text-accent">{Math.round(r.score * 100)}% match</span>
                        </span>
                        <span className="mt-1 block text-[14px] text-ink-70">
                          Shares {join(r.shared.slice(0, 3).map(label).map((s) => s.toLowerCase()))}
                          {liked.length > 1 && r.closest && <span className="text-ink-60"> · closest to {byKey.get(r.closest)?.name}</span>}
                        </span>
                        <span className="mono mt-1 block text-ink-60">
                          {cap(d.lead.method)} · {glassLabel(d.lead.glass)}
                          {r.fresh.length > 0 && <> · new to you: {r.fresh.slice(0, 2).map(label).join(", ")}</>}
                        </span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ol>
            {liked.length > 0 && recs.length === 0 && <p className="m-0 text-ink-60">Nothing close yet. Try liking another drink.</p>}
          </div>
        </section>
      </div>
    </Split>
  );
}
