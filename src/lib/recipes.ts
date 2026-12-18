import fs from "node:fs";
import path from "node:path";
import { load as parseYaml } from "js-yaml";
import type { Drink, Recipe } from "./types";
import { buildDrinkVectors, type DrinkVector } from "./similar";

// One file per drink: content/drinks/<compare_key>.yaml, holding every version.
const DRINKS_DIR = path.join(process.cwd(), "content", "drinks");

let drinkCache: Drink[] | null = null;
let recipeCache: Recipe[] | null = null;

/** Load every drink file at build time. */
export function getAllDrinks(): Drink[] {
  if (drinkCache) return drinkCache;
  if (!fs.existsSync(DRINKS_DIR)) return (drinkCache = []);

  drinkCache = fs
    .readdirSync(DRINKS_DIR)
    .filter((f) => /\.ya?ml$/.test(f))
    .map((file) => {
      const raw = parseYaml(fs.readFileSync(path.join(DRINKS_DIR, file), "utf8")) as Omit<Drink, "key">;
      return { ...raw, key: file.replace(/\.ya?ml$/, "") };
    })
    .sort((a, b) => a.name.localeCompare(b.name));
  return drinkCache;
}

/** Every version of every drink, flattened into standalone recipes (one per URL). */
export function getAllRecipes(): Recipe[] {
  if (recipeCache) return recipeCache;
  recipeCache = getAllDrinks()
    .flatMap((drink) =>
      drink.versions.map(
        ({ name, ...version }): Recipe => ({
          ...version,
          name: name ?? drink.name,
          compare_key: drink.key,
          tags: drink.tags,
          related: drink.related,
        }),
      ),
    )
    .sort((a, b) => a.name.localeCompare(b.name));
  return recipeCache;
}

export function getRecipe(slug: string): Recipe | undefined {
  return getAllRecipes().find((r) => r.slug === slug);
}

/** Group versions of the same drink across sources for the comparison feature. */
/** Versions keep the order they have in their drink file. */
export function getCompareGroups(): Map<string, Recipe[]> {
  const bySlug = new Map(getAllRecipes().map((r) => [r.slug, r]));
  const groups = new Map<string, Recipe[]>();
  for (const d of getAllDrinks()) {
    groups.set(
      d.key,
      d.versions.map((v) => bySlug.get(v.slug)!).filter(Boolean),
    );
  }
  return groups;
}

export function getVersions(compareKey: string): Recipe[] {
  return getCompareGroups().get(compareKey) ?? [];
}

/**
 * The fields safe to send to the browser. Private tasting notes (`personal`),
 * source wording (`reference_steps`) and import bookkeeping stay on the server.
 */
export function publicRecipe(r: Recipe): Recipe {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { personal, reference_steps, imported_from, review_notes, ...rest } = r;
  return rest;
}

/** One summary per drink for index pages; the lead version is the first in the file. */
export function getDrinkSummaries() {
  return getAllDrinks().map((d) => {
    const versions = getVersions(d.key);
    const lead = versions[0];
    return { key: d.key, name: d.name, count: d.versions.length, tags: d.tags ?? [], lead: publicRecipe(lead) };
  });
}

let vectorCache: DrinkVector[] | null = null;

/** Ingredient vectors for every drink, for "If you like…" recommendations. */
export function getDrinkVectors(): DrinkVector[] {
  if (vectorCache) return vectorCache;
  vectorCache = buildDrinkVectors(
    getAllDrinks().map((d) => ({ key: d.key, name: d.name, related: d.related, versions: getVersions(d.key) })),
  );
  return vectorCache;
}
