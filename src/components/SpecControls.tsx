"use client";

import { useSyncExternalStore } from "react";
import type { Unit } from "@/lib/format";
import { GLASS_PRESETS, type GlassPresetKey } from "@/lib/scale";

const UNIT_KEY = "offspec.unit";
const listeners = new Set<() => void>();
let memoryUnit: Unit = "oz"; // used when browser storage is unavailable

function subscribe(cb: () => void) {
  listeners.add(cb);
  window.addEventListener("storage", cb);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", cb);
  };
}

function readUnit(): Unit {
  try {
    const saved = window.localStorage.getItem(UNIT_KEY);
    return saved === "ml" || saved === "oz" ? saved : memoryUnit;
  } catch {
    return memoryUnit;
  }
}

/** Unit choice, remembered across pages in this browser. */
export function useUnit(): [Unit, (u: Unit) => void] {
  const unit = useSyncExternalStore(subscribe, readUnit, () => "oz" as Unit);
  const update = (u: Unit) => {
    memoryUnit = u;
    try {
      window.localStorage.setItem(UNIT_KEY, u);
    } catch {
      /* storage unavailable: memoryUnit keeps the choice for this page */
    }
    listeners.forEach((l) => l());
  };
  return [unit, update];
}

export type GlassChoice = "as" | GlassPresetKey;

export function SpecControls({
  unit,
  onUnit,
  glass,
  onGlass,
  showGlass = true,
  highlight,
  onHighlight,
}: {
  unit: Unit;
  onUnit: (u: Unit) => void;
  glass: GlassChoice;
  onGlass: (g: GlassChoice) => void;
  showGlass?: boolean;
  highlight?: boolean;
  onHighlight?: (on: boolean) => void;
}) {
  return (
    <div className="row">
      <p className="label m-0 pt-2">Pour</p>
      <div className="flex flex-col gap-3">
        <div role="group" aria-label="Units" className="flex flex-wrap items-center gap-1.5">
          <span className="label mr-2 w-12">Units</span>
          {(["oz", "ml"] as const).map((u) => (
            <button key={u} type="button" className="toggle" aria-pressed={unit === u} onClick={() => onUnit(u)}>
              {u}
            </button>
          ))}
        </div>
        {showGlass && (
          <div role="group" aria-label="Glass" className="flex flex-wrap items-center gap-1.5">
            <span className="label mr-2 w-12">Glass</span>
            <button type="button" className="toggle" aria-pressed={glass === "as"} onClick={() => onGlass("as")}>
              As written
            </button>
            {GLASS_PRESETS.map((g) => (
              <button key={g.key} type="button" className="toggle" aria-pressed={glass === g.key} onClick={() => onGlass(g.key)}>
                {g.label}
              </button>
            ))}
          </div>
        )}
        {onHighlight && (
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="label mr-2 w-12">Diff</span>
            <button type="button" className="toggle" aria-pressed={!!highlight} onClick={() => onHighlight(!highlight)}>
              Highlight differences
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
