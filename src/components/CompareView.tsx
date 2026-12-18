"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { Recipe } from "@/lib/types";
import { amountText } from "@/lib/format";
import { specDifferences } from "@/lib/differences";
import { cap, glassLabel } from "@/lib/labels";
import { GLASS_PRESETS, isScalable, scaleRecipe } from "@/lib/scale";
import Split from "./Split";
import StageGlass from "./StageGlass";
import { SpecControls, useUnit, type GlassChoice } from "./SpecControls";

export default function CompareView({
  versions,
  header,
  footer,
}: {
  versions: Recipe[];
  header: React.ReactNode;
  footer?: React.ReactNode;
}) {
  const [unit, setUnit] = useUnit();
  const [glass, setGlass] = useState<GlassChoice>("as");
  const [hl, setHl] = useState(true);
  const [active, setActive] = useState(0);
  const diffs = useMemo(() => specDifferences(versions), [versions]);
  const multi = versions.length > 1;
  const anyScalable = versions.some((v) => isScalable(v.served));
  const preset = GLASS_PRESETS.find((p) => p.key === glass);

  const rows = versions.map((v) => {
    const scale = preset && isScalable(v.served) ? scaleRecipe(v, preset.ml) : null;
    const items = v.ingredients.map((ing, i) => ({
      ...ing,
      scaledMl: scale?.ingredients[i]?.scaledMl,
      scaledDashes: scale?.ingredients[i]?.scaledDashes,
    }));
    return { v, scale, items };
  });
  const cur = rows[active] ?? rows[0];

  return (
    <Split
      stage={
        <StageGlass
          recipe={cur.v}
          ingredients={cur.items}
          glass={cur.scale && preset ? preset.glass : cur.v.glass}
          capacityMl={cur.scale && preset ? preset.ml : cur.v.designed_for.glass_capacity_ml}
          labels
          unit={unit}
          title={cur.v.source.site}
          meta={`${String(active + 1).padStart(2, "0")} / ${String(versions.length).padStart(2, "0")} · ${cap(cur.v.method)} · ${
            cur.scale && preset ? preset.label : glassLabel(cur.v.glass)
          }`}
        />
      }
      stageFooter="Select a spec to pour it"
    >
      {header}

      <div className="mt-14 sm:mt-20">
        <SpecControls
          unit={unit}
          onUnit={setUnit}
          glass={glass}
          onGlass={setGlass}
          showGlass={anyScalable}
          highlight={hl}
          onHighlight={multi ? setHl : undefined}
        />

        {rows.map(({ v, scale, items }, vi) => {
          const d = diffs[vi];
          const on = vi === active;
          return (
            <section
              key={v.slug}
              className="row group"
              onMouseEnter={() => setActive(vi)}
              onFocus={() => setActive(vi)}
              onClick={() => setActive(vi)}
            >
              <div>
                <p className={`mono m-0 ${on ? "text-accent" : "text-ink-60"}`}>{String(vi + 1).padStart(2, "0")}</p>
                <p className="m-0 mt-1 text-[14px] leading-snug">{v.source.site}</p>
                {v.credit && <p className="m-0 mt-0.5 text-[13px] leading-snug text-ink-60">{v.credit}</p>}
                {d.chips.length > 0 && hl && (
                  <p className="mono m-0 mt-3 space-y-1 text-accent">
                    {d.chips.map((c) => (
                      <span key={c} className="block">
                        {c}
                      </span>
                    ))}
                  </p>
                )}
              </div>
              <div>
                <div className="flex items-baseline justify-between gap-4">
                  <h2 className="display m-0 text-[24px] sm:text-[28px]">{v.name}</h2>
                  <Link href={`/recipes/${v.slug}`} className="mono shrink-0 text-ink-60 hover:text-accent">
                    <span className="roll">
                      <span data-text="Open ↗">Open ↗</span>
                    </span>
                  </Link>
                </div>
                <p className="mono m-0 mt-1.5 text-ink-60">
                  {cap(v.method)} · {scale && preset ? preset.label : glassLabel(v.glass)}
                  {v.garnish ? ` · ${v.garnish}` : ""}
                </p>
                <ul className="m-0 mt-4 list-none p-0">
                  {items.map((ing, i) => {
                    const stand = hl && multi && d.highlight.has(i);
                    return (
                      <li key={i} className="flex items-baseline justify-between gap-4 border-b border-line py-1.5 text-[15px] last:border-b-0">
                        <span className="min-w-0">
                          {ing.name}
                          {ing.note && <span className="ml-2 text-[13px] text-ink-60">{ing.note}</span>}
                        </span>
                        <span className={`shrink-0 tabular-nums ${stand ? "hl" : ""}`}>
                          {amountText(ing, unit, { ml: ing.scaledMl, dashes: ing.scaledDashes })}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </section>
          );
        })}

        {multi && hl && (
          <p className="mono mt-2 text-ink-60">
            <span className="text-accent">Orange</span> = stands out from the other specs
          </p>
        )}
        {preset && versions.some((v) => !isScalable(v.served)) && (
          <p className="mt-2 text-[13px] text-ink-60">Drinks served over ice keep their spec; the ice and any topper take up the difference.</p>
        )}
        {footer}
      </div>
    </Split>
  );
}
