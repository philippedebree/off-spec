import IndexView, { type IndexItem } from "@/components/IndexView";
import { getAllRecipes, getCompareGroups, publicRecipe } from "@/lib/recipes";

export const metadata = { title: "All specs" };

export default function RecipesPage() {
  const groups = getCompareGroups();
  const items: IndexItem[] = getAllRecipes().map((r) => {
    const n = groups.get(r.compare_key)?.length ?? 1;
    return {
      key: r.slug,
      href: `/recipes/${r.slug}`,
      name: r.name,
      meta: r.source.site,
      search: `${r.source.site} ${r.credit ?? ""} ${r.ingredients.map((i) => i.name).join(" ")}`,
      recipe: publicRecipe(r),
      badge: n > 1 ? `${n} versions` : undefined,
    };
  });
  return (
    <IndexView
      title="All specs"
      intro={<p className="m-0">Every version of every drink, by name. Search a source to see all of its specs.</p>}
      items={items}
      placeholder="Name, source or ingredient"
    />
  );
}
