import Link from "next/link";
import { notFound } from "next/navigation";
import RecipeView from "@/components/RecipeView";
import MoreLikeThis from "@/components/MoreLikeThis";
import { getAllDrinks, getAllRecipes, getRecipe, getVersions, publicRecipe } from "@/lib/recipes";
import { cap, glassLabel } from "@/lib/labels";

export function generateStaticParams() {
  return getAllRecipes().map((r) => ({ slug: r.slug }));
}

export async function generateMetadata({ params }: PageProps<"/recipes/[slug]">) {
  const { slug } = await params;
  const r = getRecipe(slug);
  return { title: r ? `${r.name} (${r.source.site})` : "Not found" };
}

export default async function RecipePage({ params }: PageProps<"/recipes/[slug]">) {
  const { slug } = await params;
  const recipe = getRecipe(slug);
  if (!recipe) notFound();

  const drink = getAllDrinks().find((d) => d.key === recipe.compare_key);
  const others = getVersions(recipe.compare_key).length - 1;

  const versions = getVersions(recipe.compare_key);

  const header = (
    <>
      <p className="mono m-0 mb-5 text-ink-60">
        <Link href="/compare" className="hover:text-ink">
          Cocktails
        </Link>{" "}
        /{" "}
        {others > 0 && drink ? (
          <>
            <Link href={`/compare/${drink.key}`} className="hover:text-ink">
              {drink.name}
            </Link>{" "}
            / {recipe.source.site}
          </>
        ) : (
          recipe.name
        )}
      </p>
      <h1 className="display m-0 text-[44px] sm:text-[64px] lg:text-[72px]">{recipe.name}</h1>
      <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-3">
        <p className="mono m-0 text-ink-60">
          {cap(recipe.method)} · {glassLabel(recipe.glass)} · {recipe.source.site}
        </p>
        {recipe.needs_review && <span className="mono text-accent">● Needs review</span>}
        {others > 0 && (
          <Link href={`/compare/${recipe.compare_key}`} className="cta">
            Compare {others + 1} specs ↗
          </Link>
        )}
      </div>
    </>
  );

  return (
    <RecipeView recipe={publicRecipe(recipe)} header={header}>
      {recipe.garnish && (
        <section className="row">
          <h2 className="label m-0">Garnish</h2>
          <p className="m-0">{recipe.garnish}</p>
        </section>
      )}

      {/* Only our own rewritten steps are rendered; reference_steps never are. */}
      {recipe.steps && recipe.steps.length > 0 && (
        <section className="row">
          <h2 className="label m-0">Method</h2>
          <ol className="m-0 list-none space-y-2 p-0">
            {recipe.steps.map((s, i) => (
              <li key={s} className="flex gap-4">
                <span className="mono w-5 shrink-0 pt-0.5 text-accent">{String(i + 1).padStart(2, "0")}</span>
                <span>{s}</span>
              </li>
            ))}
          </ol>
        </section>
      )}

      <section className="row">
        <h2 className="label m-0">Source</h2>
        <p className="m-0">
          {recipe.source.url ? (
            <a href={recipe.source.url} className="underline decoration-line underline-offset-4 hover:text-accent" rel="noopener">
              {recipe.source.site} ↗
            </a>
          ) : (
            recipe.source.site
          )}
          {recipe.credit && <span className="text-ink-60"> · {recipe.credit}</span>}
          {recipe.source.sponsored && <span className="text-ink-60"> · sponsored content</span>}
        </p>
      </section>

      {others > 0 && (
        <section className="row">
          <h2 className="label m-0">Other versions</h2>
          <ul className="m-0 list-none p-0">
            {versions
              .filter((v) => v.slug !== recipe.slug)
              .map((v) => (
                <li key={v.slug}>
                  <Link href={`/recipes/${v.slug}`} className="list-link">
                    <span className="name text-[17px]">{v.name}</span>
                    <span className="mono text-ink-60">{v.source.site}</span>
                  </Link>
                </li>
              ))}
          </ul>
        </section>
      )}

      <MoreLikeThis drinkKey={recipe.compare_key} />
    </RecipeView>
  );
}
