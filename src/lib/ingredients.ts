// Maps the many ways recipes name an ingredient ("Overproof Jamaican rum",
// "Dark Jamaican rum") onto pickable ingredients for the Discover page.
// One recipe ingredient can map to several picks: "Dark Jamaican rum" is both
// "Rum" and "Jamaican rum", so picking either finds it.

export type Group = "Spirits" | "Liqueurs" | "Wine & vermouth" | "Citrus & juice" | "Sweeteners" | "Bitters & seasoning" | "Mixers & more";

export const GROUPS: Group[] = ["Spirits", "Liqueurs", "Wine & vermouth", "Citrus & juice", "Sweeteners", "Bitters & seasoning", "Mixers & more"];

export type BarKind = "bottle" | "small" | "citrus" | "cube" | "jar" | "mint";

export interface Canon {
  id: string;
  label: string;
  group: Group;
  re: RegExp;
  /** Excluded even when `re` matches. */
  not?: RegExp;
  bar: BarKind;
  color: string;
}

const c = (id: string, label: string, group: Group, re: RegExp, bar: BarKind, color: string, not?: RegExp): Canon => ({
  id, label, group, re, bar, color, not,
});

export const CANON: Canon[] = [
  // Spirits
  c("gin", "Gin", "Spirits", /\bgin\b/i, "bottle", "#CFE3DE", /ginger/i),
  c("rum", "Rum", "Spirits", /\brum\b|\brhum\b|cachaça|cachaca/i, "bottle", "#E8D9B5"),
  c("jamaican-rum", "Jamaican rum", "Spirits", /jamaic/i, "bottle", "#B8752E"),
  c("demerara-rum", "Demerara rum", "Spirits", /demerara rum/i, "bottle", "#8A4A22"),
  c("light-rum", "Light rum", "Spirits", /\b(white|light|unaged|silver)\b.*\brum\b|puerto rican/i, "bottle", "#EFE6CF"),
  c("agricole", "Rhum agricole", "Spirits", /agricole|martinique|rhum st/i, "bottle", "#E3E7C9"),
  c("whiskey", "Whiskey", "Spirits", /whisk|bourbon|\brye\b|scotch/i, "bottle", "#C27A34"),
  c("bourbon", "Bourbon", "Spirits", /bourbon/i, "bottle", "#C27A34"),
  c("rye", "Rye", "Spirits", /\brye\b/i, "bottle", "#B5692B"),
  c("scotch", "Scotch", "Spirits", /scotch|peated whisk/i, "bottle", "#C9944A"),
  c("brandy", "Brandy & cognac", "Spirits", /brandy|cognac|applejack|pisco|calvados/i, "bottle", "#B56A2E"),
  c("tequila", "Tequila", "Spirits", /tequila/i, "bottle", "#E7E2C8"),
  c("mezcal", "Mezcal", "Spirits", /mezcal/i, "bottle", "#D9D3B8"),
  c("absinthe", "Absinthe", "Spirits", /absinthe|pernod/i, "bottle", "#B9D27A"),

  // Liqueurs & amari
  c("green-chartreuse", "Green Chartreuse", "Liqueurs", /green chartreuse/i, "bottle", "#A9C25A"),
  c("yellow-chartreuse", "Yellow Chartreuse", "Liqueurs", /yellow chartreuse/i, "bottle", "#E3D36A"),
  c("orange-liqueur", "Orange liqueur", "Liqueurs", /cura[çc]ao|cointreau|triple sec|grand marnier|shrubb/i, "bottle", "#E39A3B"),
  c("maraschino", "Maraschino", "Liqueurs", /maraschino/i, "bottle", "#E9E4D6", /cherry syrup/i),
  c("benedictine", "Bénédictine", "Liqueurs", /b[ée]n[ée]dictine/i, "bottle", "#D9A441"),
  c("genepy", "Génépy", "Liqueurs", /g[ée]n[ée]py/i, "bottle", "#C9D88A"),
  c("campari", "Campari", "Liqueurs", /campari|red bitter liqueur/i, "bottle", "#C8243A"),
  c("aperol", "Aperol", "Liqueurs", /aperol/i, "bottle", "#F06A2B"),
  c("amaro", "Amaro & fernet", "Liqueurs", /amaro|averna|cynar|ramazzotti|lucano|fernet/i, "bottle", "#4A2A1C"),
  c("falernum", "Falernum", "Liqueurs", /falernum/i, "bottle", "#EFE6D2"),
  c("allspice", "Allspice dram", "Liqueurs", /allspice|pimento/i, "bottle", "#7A2E1C"),
  c("elderflower", "Elderflower", "Liqueurs", /elderflower/i, "bottle", "#F3EDC9"),
  c("banana", "Banana liqueur", "Liqueurs", /banana/i, "bottle", "#EED27A"),
  c("coffee-liqueur", "Coffee liqueur", "Liqueurs", /coffee liqueur|kahl/i, "bottle", "#3B2416"),
  c("peach", "Peach liqueur", "Liqueurs", /peach/i, "bottle", "#F2B27A"),
  c("menthe", "Crème de menthe", "Liqueurs", /menthe/i, "bottle", "#9CD08A"),
  c("apricot", "Apricot liqueur", "Liqueurs", /apricot/i, "bottle", "#F0A65A"),
  c("cherry-liqueur", "Cherry liqueur", "Liqueurs", /cherry liqueur|heering/i, "bottle", "#8A1C2E"),
  c("cacao", "Crème de cacao", "Liqueurs", /cacao/i, "bottle", "#EADFC9"),
  c("galliano", "Galliano", "Liqueurs", /galliano/i, "bottle", "#F2D33B"),
  c("italicus", "Italicus", "Liqueurs", /italicus/i, "bottle", "#E7E9A8"),

  // Wine & vermouth
  c("sweet-vermouth", "Sweet vermouth", "Wine & vermouth", /sweet vermouth|carpano|lillet rouge/i, "bottle", "#7E3524"),
  c("dry-vermouth", "Dry & blanc vermouth", "Wine & vermouth", /dry vermouth|blanc vermouth|bianco|cocchi|lillet(?! rouge)/i, "bottle", "#EDE6C8"),
  c("sparkling", "Sparkling wine", "Wine & vermouth", /champagne|sparkling|prosecco/i, "bottle", "#EFE3B0"),
  c("sherry", "Sherry", "Wine & vermouth", /sherry/i, "bottle", "#C9944A"),

  // Citrus & juice
  c("lime", "Lime", "Citrus & juice", /\blime\b/i, "citrus", "#8CC63F"),
  c("lemon", "Lemon", "Citrus & juice", /\blemon\b/i, "citrus", "#F0D64A", /lemon hart/i),
  c("orange-juice", "Orange juice", "Citrus & juice", /orange juice|^oj$/i, "citrus", "#F2A93B"),
  c("grapefruit", "Grapefruit", "Citrus & juice", /grapefruit/i, "citrus", "#F2867A"),
  c("pineapple", "Pineapple", "Citrus & juice", /^pineapple( juice| syrup)?$|acid-adjusted pineapple/i, "small", "#F2D57A"),
  c("passionfruit", "Passion fruit", "Citrus & juice", /passion/i, "small", "#F0B83C"),

  // Sweeteners
  c("simple", "Simple syrup & sugar", "Sweeteners", /simple|cane syrup|rock candy|^sugar|sugar cube|rich cane/i, "cube", "#F4F4F5", /demerara/i),
  c("demerara-syrup", "Demerara syrup", "Sweeteners", /demerara (syrup|sugar)/i, "jar", "#C99A55"),
  c("honey", "Honey", "Sweeteners", /honey/i, "jar", "#E0AC44"),
  c("orgeat", "Orgeat", "Sweeteners", /orgeat/i, "jar", "#EFE6D2"),
  c("grenadine", "Grenadine", "Sweeteners", /grenadine/i, "jar", "#B0213A"),
  c("agave", "Agave", "Sweeteners", /agave/i, "jar", "#E8C66A"),
  c("maple", "Maple syrup", "Sweeteners", /maple/i, "jar", "#B9772E"),
  c("molasses", "Molasses syrup", "Sweeteners", /molasses syrup/i, "jar", "#5A3216"),
  c("cinnamon", "Cinnamon syrup", "Sweeteners", /cinnamon/i, "jar", "#B5692B"),
  c("vanilla", "Vanilla syrup", "Sweeteners", /vanilla syrup/i, "jar", "#EADCB4"),

  // Bitters & seasoning (bitters names only ever map to these)
  c("angostura", "Angostura", "Bitters & seasoning", /angostura|aromatic bitters/i, "small", "#8A2E1C"),
  c("peychauds", "Peychaud's", "Bitters & seasoning", /peychaud/i, "small", "#C8243A"),
  c("orange-bitters", "Orange bitters", "Bitters & seasoning", /orange bitters/i, "small", "#E39A3B"),
  c("saline", "Saline", "Bitters & seasoning", /saline|\bsalt\b/i, "small", "#E4EEF0"),

  // Mixers & more
  c("soda", "Soda water", "Mixers & more", /soda/i, "small", "#CFE3EA"),
  c("ginger-beer", "Ginger beer", "Mixers & more", /ginger beer/i, "small", "#D8B56E"),
  c("mint", "Mint", "Mixers & more", /\bmint\b/i, "mint", "#7CBF5A", /mint tea|menthe/i),
  c("egg-white", "Egg white", "Mixers & more", /egg white/i, "jar", "#F3EEE3"),
  c("cream", "Cream & milk", "Mixers & more", /\bcream\b|\bmilk\b/i, "jar", "#F3EEE3", /coconut/i),
  c("coconut", "Coconut", "Mixers & more", /coconut/i, "jar", "#F3EEE3"),
];

export const CANON_BY_ID = new Map(CANON.map((x) => [x.id, x]));

const BITTERS = /bitters/i;

/** Pickable ingredient ids for one recipe ingredient name. */
export function canonIds(name: string): string[] {
  const isBitters = BITTERS.test(name);
  return CANON.filter(
    (k) =>
      (!isBitters || k.group === "Bitters & seasoning") &&
      k.re.test(name) &&
      !(k.not && k.not.test(name)),
  ).map((k) => k.id);
}
