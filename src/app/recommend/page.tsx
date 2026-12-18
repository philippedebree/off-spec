import Recommend, { type RecDrink } from "@/components/Recommend";
import { CANON } from "@/lib/ingredients";
import { getDrinkSummaries, getDrinkVectors } from "@/lib/recipes";

export const metadata = { title: "If you like…" };

export default function RecommendPage() {
  const drinks: RecDrink[] = getDrinkSummaries().map((d) => ({
    key: d.key,
    name: d.name,
    href: d.count > 1 ? `/compare/${d.key}` : `/recipes/${d.lead.slug}`,
    count: d.count,
    lead: d.lead,
  }));
  const labels = Object.fromEntries(CANON.map((c) => [c.id, c.label]));
  return <Recommend drinks={drinks} vectors={getDrinkVectors()} labels={labels} />;
}
