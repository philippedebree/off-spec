import Pairings from "@/components/Pairings";
import { buildPairings } from "@/lib/pairings";
import { getAllRecipes } from "@/lib/recipes";

export const metadata = { title: "Pairings" };

export default function PairingsPage() {
  const { specs, nodes, edges, mapEdges } = buildPairings(getAllRecipes());
  return <Pairings specs={specs} nodes={nodes} edges={edges} mapEdges={mapEdges} />;
}
