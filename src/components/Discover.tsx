"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import type { Recipe } from "@/lib/types";
import { CANON_BY_ID, GROUPS, type Group } from "@/lib/ingredients";
import BarTop, { type BarItem } from "./BarTop";
import Split from "./Split";
import GlassDrawing from "./GlassDrawing";

export interface DiscoverVersion {
  recipe: Recipe;
  /** Pickable ids per recipe ingredient, e.g. [["rum", "jamaican-rum"], ["lime"]]. */
  groups: string[][];
}
export interface DiscoverDrink {
  key: string;
  name: string;
  href: string;
  versions: DiscoverVersion[];
}

type Sort = "match" | "az" | "specs";
const SORTS: [Sort, string][] = [
  ["match", "Closest match"],
  ["az", "A–Z"],
  ["specs", "Most specs"],
];
const PER_GROUP = 8;

const fold = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

export default function Discover({ drinks }: { drinks: DiscoverDrink[] }) {
  const [sel, setSel] = useState<string[]>([]);
  const [bar, setBar] = useState<BarItem[]>([]);
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<Sort>("match");
  const [expanded, setExpanded] = useState<Set<Group>>(new Set());
  const [pickerOpen, setPickerOpen] = useState(false);

  // Version id sets, built once.
  const index = useMemo(
    () => drinks.map((d) => ({ ...d, sets: d.versions.map((v) => new Set(v.groups.flat())) })),
    [drinks],
  );

  // How many drinks use each ingredient at all (orders the pills).
  const totals = useMemo(() => {
    const t = new Map<string, number>();
    for (const d of index) {
      const all = new Set(d.sets.flatMap((s) => [...s]));
      for (const id of all) t.set(id, (t.get(id) ?? 0) + 1);
    }
    return t;
  }, [index]);

  // Drinks with at least one version containing every picked ingredient.
  const matches = useMemo(() => {
    const out = [];
    for (const d of index) {
      let best = -1;
      let bestExtra = Infinity;
      d.sets.forEach((s, i) => {
        if (sel.every((id) => s.has(id))) {
          // Recipe ingredients not covered by any pick ("Dark Jamaican rum" is covered by Rum).
          const extra = d.versions[i].groups.filter((g) => !g.some((id) => sel.includes(id))).length;
          if (extra < bestExtra) {
            best = i;
            bestExtra = extra;
          }
        }
      });
      if (best >= 0) out.push({ d, vi: best, extra: bestExtra, matching: d.sets.filter((s) => sel.every((id) => s.has(id))) });
    }
    out.sort((a, b) => {
      if (sort === "az") return a.d.name.localeCompare(b.d.name);
      if (sort === "specs") return b.d.versions.length - a.d.versions.length || a.d.name.localeCompare(b.d.name);
      // Nothing picked yet: "closest match" means nothing, so lead with the most-compared drinks.
      if (sel.length === 0) return b.d.versions.length - a.d.versions.length || a.d.name.localeCompare(b.d.name);
      return a.extra - b.extra || b.d.versions.length - a.d.versions.length || a.d.name.localeCompare(b.d.name);
    });
    return out;
  }, [index, sel, sort]);

  // For each ingredient: how many of the current matches would remain if you picked it too.
  const counts = useMemo(() => {
    const c = new Map<string, number>();
    for (const m of matches) {
      const ids = new Set(m.matching.flatMap((s) => [...s]));
      for (const id of ids) c.set(id, (c.get(id) ?? 0) + 1);
    }
    return c;
  }, [matches]);

  useEffect(() => {
    if (!pickerOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setPickerOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [pickerOpen]);

  const toggle = (id: string) => {
    if (sel.includes(id)) {
      setSel(sel.filter((x) => x !== id));
      setBar((b) => b.map((x) => (x.id === id ? { ...x, out: true } : x)));
      setTimeout(() => setBar((b) => b.filter((x) => !(x.id === id && x.out))), 320);
    } else {
      const k = CANON_BY_ID.get(id)!;
      setSel([...sel, id]);
      setBar((b) => [...b.filter((x) => x.id !== id), { id, label: k.label, kind: k.bar, color: k.color, out: false }]);
    }
  };
  const clearAll = () => {
    setSel([]);
    setBar((b) => b.map((x) => ({ ...x, out: true })));
    setTimeout(() => setBar((b) => b.filter((x) => !x.out)), 320);
  };

  const needle = fold(q.trim());
  const groups = GROUPS.map((g) => {
    const all = [...totals.keys()]
      .map((id) => CANON_BY_ID.get(id)!)
      .filter((k) => k && k.group === g && (!needle || fold(k.label).includes(needle)))
      .sort((a, b) => (totals.get(b.id) ?? 0) - (totals.get(a.id) ?? 0) || a.label.localeCompare(b.label));
    const open = expanded.has(g) || !!needle;
    const shown = open ? all : all.filter((k, i) => i < PER_GROUP || sel.includes(k.id));
    return { name: g, all, shown, hidden: all.length - shown.length };
  }).filter((g) => g.all.length > 0);

  const names = sel.map((id) => CANON_BY_ID.get(id)!.label.toLowerCase());
  const withText = names.length === 0 ? "" : `with ${names.length > 1 ? names.slice(0, -1).join(", ") + " and " + names.at(-1) : names[0]}`;
  const countText = sel.length === 0 ? "All cocktails" : `${matches.length} ${matches.length === 1 ? "cocktail" : "cocktails"}`;

  const renderPicker = (where: "side" | "sheet") => (
    <div>
      <label htmlFor={`ing-search-${where}`} className="label">
        Search ingredients
      </label>
      <input
        id={`ing-search-${where}`}
        type="search"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="e.g. chartreuse"
        className="field mt-1"
      />
      {groups.map((g) => (
        <div key={g.name} role="group" aria-label={g.name} className="mt-6">
          <p className="label m-0 mb-2.5">{g.name}</p>
          <div className="flex flex-wrap gap-1.5">
            {g.shown.map((k) => {
              const on = sel.includes(k.id);
              const n = counts.get(k.id) ?? 0;
              const dead = !on && n === 0;
              return (
                <button
                  key={k.id}
                  type="button"
                  aria-pressed={on}
                  disabled={dead}
                  onClick={() => toggle(k.id)}
                  className="toggle font-sans text-[14px] normal-case"
                >
                  {k.label}
                  <span className="mono tabular-nums opacity-60">{on ? "✓" : n}</span>
                </button>
              );
            })}
            {g.hidden > 0 && (
              <button
                type="button"
                className="mono min-h-8 px-2 text-ink-60 underline underline-offset-4 hover:text-accent"
                onClick={() => setExpanded(new Set([...expanded, g.name]))}
              >
                +{g.hidden} more
              </button>
            )}
          </div>
        </div>
      ))}
      {needle && groups.length === 0 && <p className="mt-4 text-sm text-ink-60">No ingredient matches “{q}”.</p>}
    </div>
  );

  return (
    <Split
      stageOnMobile="hidden"
      scrollStage
      stage={<div className="px-5 pt-6 pb-8 sm:px-6">{renderPicker("side")}</div>}
      stageFooter={sel.length ? `${sel.length} picked` : "Pick what you have"}
    >
      <h1 className="display m-0 max-w-[14ch] text-[44px] sm:text-[64px] lg:text-[72px]">What are you in the mood for?</h1>

      {/* Phone: picked ingredients as removable chips */}
      {sel.length > 0 && (
        <div className="mt-6 flex flex-wrap gap-1.5 lg:hidden">
          {sel.map((id) => (
            <button
              key={id}
              type="button"
              className="toggle font-sans text-[14px] normal-case"
              aria-pressed="true"
              aria-label={`Remove ${CANON_BY_ID.get(id)!.label}`}
              onClick={() => toggle(id)}
            >
              {CANON_BY_ID.get(id)!.label} <span aria-hidden="true">×</span>
            </button>
          ))}
        </div>
      )}

      <div className="mt-10 hidden lg:block">
        <BarTop items={bar} />
      </div>

      <div className="row mt-8 items-center lg:mt-0">
        <p className="label m-0">Results</p>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="m-0 text-[17px]" aria-live="polite">
            <span className="text-accent">{countText}</span> {withText}
          </p>
          <div className="flex flex-wrap items-center gap-1.5">
            {SORTS.map(([k, label]) => (
              <button key={k} type="button" className="toggle" aria-pressed={sort === k} onClick={() => setSort(k)}>
                {label}
              </button>
            ))}
            {sel.length > 0 && (
              <button type="button" className="toggle hidden lg:inline-flex" onClick={clearAll}>
                Clear ×
              </button>
            )}
          </div>
        </div>
      </div>

      <ul className="m-0 list-none border-t border-line p-0">
        {matches.map(({ d, vi, extra }) => {
          const v = d.versions[vi];
          const exact = sel.length > 0 && extra === 0;
          const badge = sel.length === 0 ? (d.versions.length > 1 ? `${d.versions.length} specs` : v.recipe.source.site) : exact ? "Exact match" : `+ ${extra} more`;
          // One chip per ingredient: the picked id if any, else the most specific.
          const chips = [
            ...new Map(
              v.groups.map((g) => {
                const id = g.find((x) => sel.includes(x)) ?? g[g.length - 1];
                return [id, CANON_BY_ID.get(id)!] as const;
              }),
            ).values(),
          ];
          return (
            <li key={d.key} className="border-b border-line">
              <Link
                href={d.versions.length > 1 ? d.href : `/recipes/${v.recipe.slug}`}
                className="group flex items-center gap-4 py-3 sm:gap-5"
              >
                <span className="block h-[84px] w-[64px] flex-none text-ink">
                  <GlassDrawing
                    ingredients={v.recipe.ingredients}
                    glass={v.recipe.glass}
                    method={v.recipe.method}
                    served={v.recipe.served}
                    garnish={v.recipe.garnish}
                    capacityMl={v.recipe.designed_for.glass_capacity_ml}
                    name={d.name}
                  />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                    <span className="display text-[22px] transition-colors group-hover:text-accent sm:text-[26px]">{d.name}</span>
                    <span className={`mono ${exact ? "text-accent" : "text-ink-60"}`}>{badge}</span>
                  </span>
                  <span className="mt-2 flex flex-wrap gap-1.5">
                    {chips
                      .filter((k, i) => i < 7 || sel.includes(k.id))
                      .map((k) => {
                        const picked = sel.includes(k.id);
                        return (
                          <span key={k.id} className={`chip ${picked || sel.length === 0 ? "" : "chip-accent"}`}>
                            {k.label}
                          </span>
                        );
                      })}
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
      {matches.length === 0 && <p className="mt-6 text-ink-60">Nothing uses all of those. Remove an ingredient to widen the search.</p>}

      <div aria-hidden="true" className="h-20 lg:hidden" />

      {/* Phone: floating picker button + full-screen picker */}
      <div className="fixed inset-x-4 bottom-5 z-20 lg:hidden">
        <button type="button" onClick={() => setPickerOpen(true)} className="cta min-h-14 w-full justify-center text-[13px] shadow-[0_8px_24px_rgba(26,9,2,0.25)]">
          {sel.length === 0 ? "Pick ingredients" : `Ingredients (${sel.length}) · ${matches.length} cocktails`}
        </button>
      </div>
      {pickerOpen && (
        <div role="dialog" aria-modal="true" aria-label="Choose ingredients" className="fixed inset-1.5 z-30 flex flex-col rounded-lg bg-panel lg:hidden">
          <div className="mono flex items-center justify-between border-b border-line px-5 py-3">
            <button type="button" onClick={() => setPickerOpen(false)} className="min-h-11">
              Close ×
            </button>
            <span className="text-ink-60">Ingredients</span>
            <button type="button" onClick={clearAll} className="min-h-11 text-accent">
              Clear
            </button>
          </div>
          <div className="flex-1 overflow-y-auto px-5 pt-5 pb-28">{renderPicker("sheet")}</div>
          <div className="absolute inset-x-0 bottom-0 rounded-b-lg border-t border-line bg-panel px-5 pt-4 pb-5">
            <button type="button" onClick={() => setPickerOpen(false)} className="cta min-h-14 w-full justify-center text-[13px]">
              Show {matches.length} {matches.length === 1 ? "cocktail" : "cocktails"}
            </button>
          </div>
        </div>
      )}
    </Split>
  );
}
