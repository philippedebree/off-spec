// Which amounts make a spec stand out from the other versions of the same drink.
import type { Recipe } from "./types";

const norm = (name: string) => name.toLowerCase().replace(/[^a-z]/g, "");

const GENERIC = /juice|syrup|\brum\b|whisk|\bgin\b|vermouth|bitters|liqueur|wine|water|cream|tequila|mezcal|brandy|sugar|curaçao|milk|soda|beer|egg|mint|salt|saline/i;
/** "Lime juice" -> "lime juice" mid-sentence; brand names ("Campari") keep their capital. */
const inSentence = (name: string) => (GENERIC.test(name) ? name[0].toLowerCase() + name.slice(1) : name);

function median(xs: number[]) {
  const s = [...xs].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

export interface SpecDiff {
  /** Ingredient indexes to highlight in this version. */
  highlight: Set<number>;
  /** Short descriptors for the card footer, e.g. "Adds Campari", "More lime juice". */
  chips: string[];
}

/**
 * For each version: an ingredient stands out if fewer than half the other versions use it,
 * or if its amount is at least 25% off the median of the versions that do.
 */
export function specDifferences(versions: Recipe[]): SpecDiff[] {
  if (versions.length < 2) return versions.map(() => ({ highlight: new Set(), chips: [] }));
  const uses = new Map<string, number[]>();
  for (const v of versions) {
    const seen = new Set<string>();
    for (const ing of v.ingredients) {
      const k = norm(ing.name);
      if (seen.has(k)) continue;
      seen.add(k);
      const list = uses.get(k) ?? [];
      if (ing.ml != null) list.push(ing.ml);
      else list.push(NaN);
      uses.set(k, list);
    }
  }
  const others = versions.length - 1;
  return versions.map((v) => {
    const highlight = new Set<number>();
    const chips: string[] = [];
    v.ingredients.forEach((ing, i) => {
      const list = uses.get(norm(ing.name)) ?? [];
      // Used by fewer than half of the *other* versions -> it's this spec's addition.
      if (list.length - 1 < others / 2) {
        highlight.add(i);
        if (chips.length < 3) chips.push(`Adds ${inSentence(ing.name)}`);
        return;
      }
      if (ing.ml == null || ing.scaling !== "linear") return;
      const measured = list.filter((x) => !Number.isNaN(x));
      if (measured.length < 2) return;
      const m = median(measured);
      if (m > 0 && Math.abs(ing.ml - m) / m >= 0.25) {
        highlight.add(i);
        if (chips.length < 3) chips.push(`${ing.ml > m ? "More" : "Less"} ${inSentence(ing.name)}`);
      }
    });
    return { highlight, chips };
  });
}
