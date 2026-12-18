import IndexView, { type IndexItem } from "@/components/IndexView";
import { getDrinkSummaries } from "@/lib/recipes";

export const metadata = { title: "Cocktails" };

export default function CocktailsPage() {
  const items: IndexItem[] = getDrinkSummaries().map((d) => ({
    key: d.key,
    href: d.count > 1 ? `/compare/${d.key}` : `/recipes/${d.lead.slug}`,
    name: d.name,
    meta: d.count > 1 ? `${d.count} specs` : d.lead.source.site,
    search: `${d.tags.join(" ")} ${d.lead.ingredients.map((i) => i.name).join(" ")}`,
    recipe: d.lead,
    badge: d.count > 1 ? "Compare" : undefined,
  }));
  return (
    <IndexView
      title="Cocktails"
      intro={<p className="m-0">Every drink in the repository. The ones marked compare have more than one spec to put side by side.</p>}
      items={items}
      placeholder="Name, spirit or ingredient"
    />
  );
}
