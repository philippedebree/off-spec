import Discover, { type DiscoverDrink } from "@/components/Discover";
import { canonIds } from "@/lib/ingredients";
import { getAllDrinks, getVersions, publicRecipe } from "@/lib/recipes";

export const metadata = { title: "Discover" };

export default function DiscoverPage() {
  const drinks: DiscoverDrink[] = getAllDrinks().map((d) => ({
    key: d.key,
    name: d.name,
    href: `/compare/${d.key}`,
    versions: getVersions(d.key).map((r) => ({
      recipe: publicRecipe(r),
      groups: r.ingredients.map((i) => canonIds(i.name)).filter((g) => g.length > 0),
    })),
  }));
  return <Discover drinks={drinks} />;
}
