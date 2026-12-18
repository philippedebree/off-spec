// The stage's main picture: one drink's glass, large, with a caption underneath.
import type { Recipe } from "@/lib/types";
import type { Unit } from "@/lib/format";
import GlassDrawing from "./GlassDrawing";

export default function StageGlass({
  recipe,
  ingredients,
  glass,
  capacityMl,
  labels = false,
  unit,
  title,
  meta,
  children,
}: {
  recipe: Recipe;
  ingredients?: GlassDrawingIngredients;
  glass?: string;
  capacityMl?: number;
  labels?: boolean;
  unit?: Unit;
  title?: string;
  meta?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="flex h-[320px] flex-col px-5 pt-5 sm:h-[400px] sm:px-6 lg:h-full lg:pt-6">
      <div key={recipe.slug} className="stage-in min-h-0 flex-1 text-ink">
        <GlassDrawing
          ingredients={ingredients ?? recipe.ingredients}
          glass={glass ?? recipe.glass}
          method={recipe.method}
          served={recipe.served}
          garnish={recipe.garnish}
          capacityMl={capacityMl ?? recipe.designed_for.glass_capacity_ml}
          labels={labels}
          unit={unit}
          name={title ?? recipe.name}
        />
      </div>
      {(title || meta || children) && (
        <div className="mt-3 border-t border-line pt-3">
          {title && <p className="display m-0 truncate text-[26px] sm:text-[30px]">{title}</p>}
          {meta && <p className="mono m-0 mt-1.5 text-ink-60">{meta}</p>}
          {children}
        </div>
      )}
    </div>
  );
}

type GlassDrawingIngredients = React.ComponentProps<typeof GlassDrawing>["ingredients"];
