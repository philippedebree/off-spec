import Link from "next/link";
import { notFound } from "next/navigation";
import CompareView from "@/components/CompareView";
import MoreLikeThis from "@/components/MoreLikeThis";
import { getAllDrinks, getCompareGroups, getVersions, publicRecipe } from "@/lib/recipes";
import { cap } from "@/lib/labels";

export function generateStaticParams() {
  return [...getCompareGroups().keys()].map((key) => ({ key }));
}

export async function generateMetadata({ params }: PageProps<"/compare/[key]">) {
  const { key } = await params;
  const drink = getAllDrinks().find((d) => d.key === key);
  return { title: drink ? `Compare: ${drink.name}` : "Not found" };
}

export default async function CompareDrink({ params }: PageProps<"/compare/[key]">) {
  const { key } = await params;
  const drink = getAllDrinks().find((d) => d.key === key);
  const versions = getVersions(key);
  if (!drink || !versions.length) notFound();

  const methods = [...new Set(versions.map((v) => cap(v.method)))];
  const tags = (drink.tags ?? []).filter((t) => t !== key).map((t) => cap(t.replace(/-/g, " ")));
  const related = (drink.related ?? [])
    .map((r) => getAllDrinks().find((d) => d.key === r))
    .filter((d): d is NonNullable<typeof d> => !!d);

  const header = (
    <>
      <p className="mono m-0 mb-5 text-ink-60">
        <Link href="/compare" className="hover:text-ink">
          Cocktails
        </Link>{" "}
        / {drink.name}
      </p>
      <h1 className="display m-0 text-[44px] sm:text-[64px] lg:text-[72px]">{drink.name}</h1>
      <p className="mono m-0 mt-5 text-ink-60">
        {[...tags.slice(0, 2), ...methods, `${versions.length} ${versions.length === 1 ? "spec" : "specs"}`].join(" · ")}
      </p>
    </>
  );

  const footer = (
    <>
      {related.length > 0 && (
        <section className="row mt-10">
          <h2 className="label m-0">Related</h2>
          <ul className="m-0 list-none p-0">
            {related.map((r) => (
              <li key={r.key}>
                <Link href={`/compare/${r.key}`} className="list-link">
                  <span className="name text-[17px]">{r.name}</span>
                  <span className="mono text-ink-60">
                    {r.versions.length} {r.versions.length === 1 ? "spec" : "specs"}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
      <MoreLikeThis drinkKey={key} className={related.length ? "" : "mt-10"} />
    </>
  );

  return <CompareView versions={versions.map(publicRecipe)} header={header} footer={footer} />;
}
