"use client";

import { useState } from "react";
import type { Recipe } from "@/lib/types";
import { amountText, volumeText } from "@/lib/format";
import { cap, glassLabel } from "@/lib/labels";
import { GLASS_PRESETS, isScalable, scaleRecipe } from "@/lib/scale";
import { DILUTION, defaultCapacity, iceMl, shapeFor } from "./GlassDrawing";
import Split from "./Split";
import StageGlass from "./StageGlass";
import { SpecControls, useUnit, type GlassChoice } from "./SpecControls";

export default function RecipeView({
  recipe,
  header,
  children,
}: {
  recipe: Recipe;
  header: React.ReactNode;
  children?: React.ReactNode;
}) {
  const [unit, setUnit] = useUnit();
  const [glass, setGlass] = useState<GlassChoice>("as");
  const scalable = isScalable(recipe.served);
  const preset = scalable ? GLASS_PRESETS.find((p) => p.key === glass) : undefined;
  const scale = preset ? scaleRecipe(recipe, preset.ml) : null;
  const items = recipe.ingredients.map((ing, i) => ({
    ...ing,
    scaledMl: scale?.ingredients[i]?.scaledMl,
    scaledDashes: scale?.ingredients[i]?.scaledDashes,
  }));

  const drawnGlass = preset ? preset.glass : recipe.glass;
  const capacity = preset ? preset.ml : (recipe.designed_for.glass_capacity_ml ?? defaultCapacity(recipe.glass));
  const specMl = items.reduce((a, i) => a + (i.scaling === "linear" ? (i.scaledMl ?? i.ml ?? 0) : 0), 0);
  const dil = DILUTION[recipe.method] ?? 0.3;
  const water = specMl * dil;
  const room = capacity - iceMl(shapeFor(drawnGlass), recipe.served, capacity);
  const fill = (specMl + water) / room;

  let fit: { label: string; cls: string };
  if (fill > 0.95) fit = { label: "Too full", cls: "bg-accent text-[#fff9f7]" };
  else if (fill < 0.7) fit = { label: "Looks stingy", cls: "border border-ink" };
  else fit = { label: "Good fit", cls: "bg-ink text-panel" };

  const fitLine = scalable ? (
    <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1.5">
      <span className={`mono rounded-full px-2.5 py-1 ${fit.cls}`}>{fit.label}</span>
      <span className="mono text-ink-60">
        Fills ~{Math.round(Math.min(fill, 1.2) * 100)}% · target 85% · {volumeText(specMl, unit)} + {volumeText(water, unit)} melt
        {scale ? ` · × ${scale.factor.toFixed(2)}` : ""}
      </span>
    </div>
  ) : (
    <p className="mono m-0 mt-2.5 text-ink-60">
      {cap(recipe.served.replace("-", " "))}: ice{recipe.ingredients.some((i) => i.scaling === "topper") ? " and topper" : ""} take up the glass size
    </p>
  );

  return (
    <Split
      stage={
        <StageGlass
          recipe={recipe}
          ingredients={items}
          glass={drawnGlass}
          capacityMl={capacity}
          labels
          unit={unit}
          title={preset ? preset.label : `${glassLabel(recipe.glass)}${recipe.designed_for.glass_capacity_ml ? "" : ` · ~${Math.round(capacity)} ml`}`}
        >
          {fitLine}
        </StageGlass>
      }
      stageFooter={recipe.source.site}
    >
      {header}

      <div className="mt-14 sm:mt-20">
        <SpecControls unit={unit} onUnit={setUnit} glass={glass} onGlass={setGlass} showGlass={scalable} />

        <section className="row">
          <h2 className="label m-0">Ingredients</h2>
          <ul className="m-0 list-none p-0">
            {items.map((ing, i) => (
              <li key={i} className="flex items-baseline justify-between gap-4 border-b border-line py-2 text-[17px] last:border-b-0">
                <span className="min-w-0">
                  {ing.name}
                  {ing.note && <span className="ml-2 text-[13px] text-ink-60">{ing.note}</span>}
                </span>
                <span className="shrink-0 tabular-nums">{amountText(ing, unit, { ml: ing.scaledMl, dashes: ing.scaledDashes })}</span>
              </li>
            ))}
          </ul>
        </section>

        {children}
      </div>
    </Split>
  );
}
