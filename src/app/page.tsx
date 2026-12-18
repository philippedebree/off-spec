import Link from "next/link";
import Kinetic from "@/components/Kinetic";
import Split from "@/components/Split";
import { getAllRecipes, getDrinkSummaries } from "@/lib/recipes";

export default function Home() {
  const drinks = getDrinkSummaries();
  const recipes = getAllRecipes();
  const compared = drinks.filter((d) => d.count > 1).sort((a, b) => b.count - a.count);
  const sources = [...recipes.reduce((m, r) => m.set(r.source.site, (m.get(r.source.site) ?? 0) + 1), new Map<string, number>())]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8);

  return (
    <Split
      stage={
        <div className="flex h-[300px] items-center justify-center overflow-hidden lg:h-full">
          <Kinetic text="Every version, side by side" className="max-w-[90%]" />
        </div>
      }
      stageFooter={`${recipes.length} specs · ${drinks.length} cocktails`}
    >
      <h1 className="display m-0 max-w-[12ch] text-[44px] sm:text-[64px] lg:text-[72px]">Every version of the drink</h1>

      <div className="mt-14 sm:mt-20">
        <section className="row">
          <h2 className="label m-0">Info</h2>
          <div className="max-w-[46ch] space-y-3 text-[15px]">
            <p className="m-0">
              Off-Spec collects how bartenders, books and bars build the same cocktail, lines the specs up, and shows
              where they <span className="text-accent">differ</span>.
            </p>
            <p className="m-0 text-ink-70">
              Scale any spec to the glass you own, or start from the bottles on your shelf and see what you can make.
            </p>
          </div>
        </section>

        <section className="row">
          <h2 className="label m-0">Start here</h2>
          <ul className="m-0 grid list-none gap-0 p-0">
            {[
              ["/compare", "Browse cocktails", `${drinks.length} drinks`],
              ["/discover", "Find by ingredient", "Pick what you have"],
              ["/pairings", "Ingredient pairings", "What goes with what"],
              ["/recommend", "If you like…", "Suggestions from your favourites"],
              ["/recipes", "All specs", `${recipes.length} versions`],
            ].map(([href, label, meta]) => (
              <li key={href}>
                <Link href={href} className="list-link">
                  <span className="name text-[17px]">{label} ↗</span>
                  <span className="mono text-ink-60">{meta}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        {compared.length > 0 && (
          <section className="row">
            <h2 className="label m-0">Most compared</h2>
            <ul className="m-0 list-none p-0">
              {compared.map((d) => (
                <li key={d.key}>
                  <Link href={`/compare/${d.key}`} className="list-link">
                    <span className="name text-[17px]">{d.name}</span>
                    <span className="mono text-ink-60">{d.count} specs</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section className="row">
          <h2 className="label m-0">Sources</h2>
          <ul className="m-0 grid list-none grid-cols-1 gap-x-8 gap-y-1.5 p-0 text-[14px] sm:grid-cols-2">
            {sources.map(([site, n]) => (
              <li key={site} className="flex justify-between gap-3">
                <span className="truncate">{site}</span>
                <span className="mono text-ink-60">{n}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </Split>
  );
}
