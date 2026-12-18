// "More like this": the closest drinks to one cocktail, by shared ingredients.
// Server component; used on comparison and recipe pages.
import Link from "next/link";
import { CANON_BY_ID } from "@/lib/ingredients";
import { getAllDrinks, getDrinkVectors, getVersions } from "@/lib/recipes";
import { recommend } from "@/lib/similar";

export default function MoreLikeThis({ drinkKey, className = "" }: { drinkKey: string; className?: string }) {
  const recs = recommend(getDrinkVectors(), [drinkKey], 5);
  if (!recs.length) return null;
  const drinks = new Map(getAllDrinks().map((d) => [d.key, d]));
  const label = (id: string) => CANON_BY_ID.get(id)?.label ?? id;

  return (
    <section className={`row ${className}`}>
      <div>
        <h2 className="label m-0">More like this</h2>
        <Link href={`/recommend?like=${drinkKey}`} className="mono mt-2 inline-block text-ink-60 hover:text-accent">
          <span className="roll">
            <span data-text="Build your list ↗">Build your list ↗</span>
          </span>
        </Link>
      </div>
      <ul className="m-0 list-none p-0">
        {recs.map((r) => {
          const d = drinks.get(r.key)!;
          const versions = getVersions(r.key);
          const href = versions.length > 1 ? `/compare/${r.key}` : `/recipes/${versions[0].slug}`;
          return (
            <li key={r.key}>
              <Link href={href} className="list-link flex-wrap !gap-y-0.5">
                <span className="name min-w-0 text-[17px]">{d.name}</span>
                <span className="mono shrink-0 text-accent">{Math.round(r.score * 100)}% match</span>
                <span className="mono basis-full text-ink-60">Shares {r.shared.slice(0, 3).map(label).join(", ")}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
