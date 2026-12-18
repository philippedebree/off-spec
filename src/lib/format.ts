// Amount formatting shared by the spec views.
import type { Ingredient } from "./types";

export type Unit = "oz" | "ml";

const FRACTIONS: [number, string][] = [
  [0, ""],
  [1 / 8, "⅛"],
  [1 / 4, "¼"],
  [1 / 3, "⅓"],
  [3 / 8, "⅜"],
  [1 / 2, "½"],
  [5 / 8, "⅝"],
  [2 / 3, "⅔"],
  [3 / 4, "¾"],
  [7 / 8, "⅞"],
  [1, ""],
];

/** 22.5 ml -> "¾ oz", 37.5 -> "1 ¼ oz", 10 -> "⅓ oz". */
export function ozText(ml: number): string {
  const oz = ml / 30;
  let whole = Math.floor(oz);
  const rest = oz - whole;
  let best = FRACTIONS[0];
  for (const f of FRACTIONS) if (Math.abs(rest - f[0]) < Math.abs(rest - best[0])) best = f;
  if (best[0] === 1) whole += 1;
  const frac = best[0] === 1 ? "" : best[1];
  if (!whole && !frac) return "dash";
  return `${whole ? whole : ""}${whole && frac ? " " : ""}${frac} oz`;
}

export function mlText(ml: number): string {
  const r = ml < 10 ? Math.round(ml * 4) / 4 : Math.round(ml * 2) / 2;
  return `${r} ml`;
}

export function volumeText(ml: number, unit: Unit): string {
  return unit === "ml" ? mlText(ml) : ozText(ml);
}

/** What to show in the amount column for one ingredient. */
export function amountText(
  ing: Ingredient,
  unit: Unit,
  scaled?: { ml?: number; dashes?: number },
): string {
  if (ing.dashes != null) {
    const d = scaled?.dashes ?? ing.dashes;
    return `${d} dash${d === 1 ? "" : "es"}`;
  }
  if (ing.ml != null) {
    // Small spoon measures read better as written ("1 tsp", "1 barspoon") until rescaled.
    if (ing.amount && scaled?.ml == null && ing.ml < 7.5) return ing.amount;
    if (ing.scaling === "topper" && ing.ml == null) return ing.amount ?? "top";
    return volumeText(scaled?.ml ?? ing.ml, unit);
  }
  return ing.amount ?? "";
}
