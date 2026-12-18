// "If you like this, try that": drink-to-drink similarity from shared ingredients.
//
// Each drink becomes a weighted ingredient vector:
//   weight = (share of the drink's versions that use it) × idf
// idf = log(1 + drinks / drinks using it), so a shared Green Chartreuse says much more
// than a shared lime or simple syrup. Matches are cosine similarity between a candidate
// and the combined vector of the drinks you like, plus a small bonus for drinks marked
// `related` (riffs on the same drink).
//
// buildDrinkVectors runs at build time (it reads recipes); recommend() is pure, so the
// browser can call it on precomputed vectors.
import { canonIds } from "./ingredients";
import type { Recipe } from "./types";

export interface DrinkVector {
  key: string;
  name: string;
  /** ingredient id -> weight (already idf-scaled) */
  w: Record<string, number>;
  related: string[];
}

export interface Recommendation {
  key: string;
  score: number; // 0..1
  /** Shared ingredient ids, strongest contribution first. */
  shared: string[];
  /** Ingredients this drink adds that your picks don't have, most distinctive first. */
  fresh: string[];
  /** Which liked drink it's closest to. */
  closest?: string;
}

const RELATED_BONUS = 0.08;

export function buildDrinkVectors(
  drinks: { key: string; name: string; related?: string[]; versions: Recipe[] }[],
): DrinkVector[] {
  // share of versions using each id, per drink
  const shares = drinks.map((d) => {
    const counts = new Map<string, number>();
    for (const v of d.versions) {
      const ids = new Set(v.ingredients.flatMap((i) => canonIds(i.name)));
      for (const id of ids) counts.set(id, (counts.get(id) ?? 0) + 1);
    }
    const n = Math.max(d.versions.length, 1);
    return new Map([...counts].map(([id, c]) => [id, c / n]));
  });
  const df = new Map<string, number>();
  for (const s of shares) for (const id of s.keys()) df.set(id, (df.get(id) ?? 0) + 1);
  const N = drinks.length;
  const idf = (id: string) => Math.log(1 + N / (df.get(id) ?? 1));

  return drinks.map((d, i) => ({
    key: d.key,
    name: d.name,
    related: d.related ?? [],
    w: Object.fromEntries([...shares[i]].map(([id, s]) => [id, Math.round(s * idf(id) * 1000) / 1000])),
  }));
}

const norm = (w: Record<string, number>) => Math.sqrt(Object.values(w).reduce((a, x) => a + x * x, 0)) || 1;

function cosine(a: Record<string, number>, b: Record<string, number>) {
  let dot = 0;
  for (const [id, x] of Object.entries(a)) if (b[id]) dot += x * b[id];
  return dot / (norm(a) * norm(b));
}

/** Combined taste: each liked drink's vector normalised, then summed, so one long spec can't dominate. */
export function tasteProfile(vectors: DrinkVector[], liked: string[]) {
  const out: Record<string, number> = {};
  for (const v of vectors) {
    if (!liked.includes(v.key)) continue;
    const n = norm(v.w);
    for (const [id, x] of Object.entries(v.w)) out[id] = (out[id] ?? 0) + x / n;
  }
  return out;
}

export function recommend(vectors: DrinkVector[], liked: string[], limit = 12): Recommendation[] {
  if (!liked.length) return [];
  const profile = tasteProfile(vectors, liked);
  const likedVecs = vectors.filter((v) => liked.includes(v.key));
  const relatedToLiked = new Set(likedVecs.flatMap((v) => [...v.related]));

  const scored = vectors
    .filter((v) => !liked.includes(v.key))
    .map((v) => {
      let score = cosine(v.w, profile);
      if (relatedToLiked.has(v.key) || v.related.some((r) => liked.includes(r))) score += RELATED_BONUS;
      const shared = Object.keys(v.w)
        .filter((id) => profile[id])
        .sort((a, b) => v.w[b] * profile[b] - v.w[a] * profile[a]);
      const fresh = Object.keys(v.w)
        .filter((id) => !profile[id])
        .sort((a, b) => v.w[b] - v.w[a]);
      let closest: string | undefined;
      let best = 0;
      for (const l of likedVecs) {
        const c = cosine(v.w, l.w);
        if (c > best) {
          best = c;
          closest = l.key;
        }
      }
      return { key: v.key, score: Math.min(score, 1), shared, fresh, closest };
    })
    .filter((r) => r.score > 0.05 && r.shared.length > 0)
    .sort((a, b) => b.score - a.score || a.key.localeCompare(b.key));
  return diversify(scored, liked.length, limit);
}

/**
 * With several liked drinks, don't let one family fill the list: each pick lowers the
 * rank of further picks that are closest to the same liked drink.
 */
function diversify(sorted: Recommendation[], likedCount: number, limit: number) {
  if (likedCount < 2) return sorted.slice(0, limit);
  const out: Recommendation[] = [];
  const used = new Map<string, number>();
  const pool = [...sorted];
  while (out.length < limit && pool.length) {
    let bestI = 0;
    let bestV = -Infinity;
    pool.forEach((r, i) => {
      const v = r.score - 0.06 * (used.get(r.closest ?? "") ?? 0);
      if (v > bestV) {
        bestV = v;
        bestI = i;
      }
    });
    const [pick] = pool.splice(bestI, 1);
    out.push(pick);
    used.set(pick.closest ?? "", (used.get(pick.closest ?? "") ?? 0) + 1);
  }
  return out;
}
