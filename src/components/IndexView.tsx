"use client";

import Link from "next/link";
import { useState } from "react";
import type { Recipe } from "@/lib/types";
import { cap, glassLabel } from "@/lib/labels";
import Split from "./Split";
import StageGlass from "./StageGlass";

export interface IndexItem {
  key: string;
  href: string;
  name: string;
  /** Right-hand mono detail, e.g. "11 specs" or "Punch". */
  meta: string;
  /** Searchable extra text (ingredients, source). */
  search: string;
  /** Drawn on the stage when the row is hovered. */
  recipe: Recipe;
  badge?: string;
}

const fold = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

export default function IndexView({
  title,
  intro,
  items,
  placeholder,
}: {
  title: string;
  intro: React.ReactNode;
  items: IndexItem[];
  placeholder: string;
}) {
  const [q, setQ] = useState("");
  const [activeKey, setActiveKey] = useState(items[0]?.key);
  const needle = fold(q.trim());
  const shown = needle ? items.filter((i) => fold(`${i.name} ${i.search}`).includes(needle)) : items;
  const active = items.find((i) => i.key === activeKey) ?? items[0];

  const byLetter = new Map<string, IndexItem[]>();
  for (const it of shown) {
    const k = /[a-z]/i.test(it.name[0]) ? fold(it.name[0]).toUpperCase() : "#";
    byLetter.set(k, [...(byLetter.get(k) ?? []), it]);
  }

  return (
    <Split
      stageOnMobile="hidden"
      stage={
        active && (
          <StageGlass
            recipe={active.recipe}
            title={active.name}
            meta={`${cap(active.recipe.method)} · ${glassLabel(active.recipe.glass)} · ${active.meta}`}
          />
        )
      }
      stageFooter={`${shown.length} of ${items.length}`}
    >
      <h1 className="display m-0 text-[44px] sm:text-[64px] lg:text-[72px]">{title}</h1>
      <div className="mt-6 max-w-[52ch] text-ink-70">{intro}</div>

      <div className="mt-12">
        <label htmlFor="index-search" className="label">
          Search
        </label>
        <input
          id="index-search"
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={placeholder}
          className="field mt-1"
        />
      </div>

      <div className="mt-8">
        {[...byLetter].map(([letter, list]) => (
          <section key={letter} className="row">
            <h2 className="label m-0">{letter}</h2>
            <ul className="m-0 list-none p-0">
              {list.map((it) => (
                <li key={it.key}>
                  <Link
                    href={it.href}
                    className="list-link"
                    data-active={it.key === active?.key}
                    onMouseEnter={() => setActiveKey(it.key)}
                    onFocus={() => setActiveKey(it.key)}
                  >
                    <span className="name min-w-0 text-[17px]">
                      {it.name}
                      {it.badge && <span className="mono ml-2 align-middle text-accent">{it.badge}</span>}
                    </span>
                    <span className="mono shrink-0 text-right text-ink-60">{it.meta}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
        {shown.length === 0 && <p className="mt-6 text-ink-60">Nothing matches “{q}”.</p>}
      </div>
    </Split>
  );
}
