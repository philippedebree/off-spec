// Display labels shared by server and client components.
const GLASS_LABEL: Record<string, string> = {
  "nick-and-nora": "Nick & Nora",
  "old-fashioned": "Rocks",
  "tiki-mug": "Tiki mug",
  "pearl-diver": "Pearl diver",
};

export const glassLabel = (g: string) => GLASS_LABEL[g] ?? g.charAt(0).toUpperCase() + g.slice(1).replace(/-/g, " ");
export const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
