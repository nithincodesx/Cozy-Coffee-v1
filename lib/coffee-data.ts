export type CoffeeCategory = "species" | "cultivar" | "beverage";
export type CaffeineLevel = "low" | "medium" | "high" | "very-high";
export type AcidityLevel = "low" | "medium" | "high" | "very-high";

export interface CoffeeEntry {
  id: string;
  slug: string;
  name: string;
  category: CoffeeCategory;
  /** Unsplash image URL */
  image_url: string;
  /** 1–2 sentence hook shown on the card */
  description: string;
  /** For beverages: preparation style. For species/cultivars: botanical classification */
  brewing_method: string;
  /** Full origin narrative (1–3 paragraphs) */
  origin: string;
  /** 3–6 word flavor tags */
  flavor_notes: string[];
  caffeine_level: CaffeineLevel;
  acidity: AcidityLevel;
  /** Step-by-step preparation or key facts */
  preparation: string;
  /** e.g. "Ethiopia · 15th century" */
  origin_short: string;
  created_at: string;
}

export const coffeeData: CoffeeEntry[] = [
  // ─── SPECIES ────────────────────────────────────────────────────────────────
  {
    id: "species-arabica",
    slug: "arabica",
    name: "Coffea Arabica",
    category: "species",
    image_url:
      "https://images.unsplash.com/photo-1611854779393-1b2da9d400fe?q=80&w=900&auto=format&fit=crop",
    description:
      "The world's oldest cultivated coffee species, prized for its complex floral and fruit character. Accounts for 60–70% of global production.",
    brewing_method: "Species · Coffea arabica L.",
    origin:
      "Coffea arabica originates in the forests of the Kaffa region in southwestern Ethiopia, where it grows wild at elevations between 1,500–2,800 m. The legendary discovery is attributed to the goat herder Kaldi (ca. 850–900 CE). By the 15th century, Sufi monks in Yemen were cultivating it for nocturnal devotions. Dutch traders spread it to Java by 1700, and the rest is history.",
    flavor_notes: ["Floral", "Fruity", "Bright acidity", "Complex", "Caramel"],
    caffeine_level: "low",
    acidity: "high",
    preparation:
      "Roast: light-medium. Grind: medium-fine (pour-over) or fine (espresso). Brew ratio: 1:15–1:17 for filter, 1:2 for espresso. Water temp: 92–96 °C.",
    origin_short: "Ethiopia · 9th century",
    created_at: "",
  },
  {
    id: "species-robusta",
    slug: "robusta",
    name: "Coffea Robusta",
    category: "species",
    image_url:
      "https://images.unsplash.com/photo-1559056199-641a0ac8b55e?q=80&w=900&auto=format&fit=crop",
    description:
      "The bold backbone of espresso blends and instant coffee. Nearly double the caffeine of arabica, with a thick crema and earthy depth.",
    brewing_method: "Species · Coffea canephora var. robusta",
    origin:
      "First described scientifically in 1897 from specimens collected in the Belgian Congo. Robusta thrives at low altitudes (200–800 m) and resists coffee leaf rust — the blight that devastated Sri Lanka's arabica plantations in the 1870s. Vietnam, Uganda, and the Ivory Coast are leading producers. Vietnam's entire café culture is built on robusta.",
    flavor_notes: ["Bold", "Earthy", "Bitter", "Nutty", "Heavy crema"],
    caffeine_level: "high",
    acidity: "low",
    preparation:
      "Roast: medium-dark to dark. Grind: fine for espresso/moka, medium for phin. Ratio: 1:10–1:14 in blends. Water temp: 90–94 °C.",
    origin_short: "Congo · 1897",
    created_at: "",
  },
  {
    id: "species-liberica",
    slug: "liberica",
    name: "Coffea Liberica",
    category: "species",
    image_url: "/coffee/liberica.png",
    description:
      "A towering, rare species with asymmetrical cherries and an unmistakably smoky, woody character. Called 'Barako' in the Philippines.",
    brewing_method: "Species · Coffea liberica W.Bull",
    origin:
      "Native to Liberia and western Africa, formally described by William Bull in 1876. After coffee rust devastated arabica in Southeast Asia in the 1870s, liberica briefly became the world's most traded coffee as a replacement crop in Malaysia and the Philippines. Today it commands only ~2% of global production but holds cultural reverence in the Philippines and Malaysia's Johor state.",
    flavor_notes: ["Smoky", "Woody", "Funky", "Dark chocolate", "Floral"],
    caffeine_level: "low",
    acidity: "medium",
    preparation:
      "Roast: medium-dark. Grind: coarse for French press. Filipino Barako method: 2 tbsp coarse grind per cup, brewed in a clay pot with raw muscovado sugar.",
    origin_short: "Liberia · 1876",
    created_at: "",
  },
  {
    id: "species-excelsa",
    slug: "excelsa",
    name: "Coffea Excelsa",
    category: "species",
    image_url:
      "https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?q=80&w=900&auto=format&fit=crop",
    description:
      "A botanical wildcard — a wine-like, tart species reclassified as a liberica variety but unique enough that roasters treat it separately.",
    brewing_method: "Species · Coffea liberica var. dewevrei",
    origin:
      "Discovered along the Ubangi River in Chad by Auguste Chevalier in 1905. Modern genetic analysis (Davis et al., 2006) reclassified it as a variety of Coffea liberica. Called 'cà phê mít' (jackfruit coffee) in Vietnam, where it is used almost exclusively as a blending component to add tartness and complexity.",
    flavor_notes: ["Tart", "Dark cherry", "Tamarind", "Wine-like", "Fruity"],
    caffeine_level: "low",
    acidity: "high",
    preparation:
      "Roast: light to medium. Best as 20–30% blend component. Cold brew: 1:8 ratio, 18–24 hours at 4 °C.",
    origin_short: "Central Africa · 1905",
    created_at: "",
  },

  // ─── CULTIVARS ───────────────────────────────────────────────────────────────
  {
    id: "cultivar-typica",
    slug: "typica",
    name: "Typica",
    category: "cultivar",
    image_url: "/coffee/typica.png",
    description:
      "The founding genetic ancestor of nearly all cultivated arabica. Tall, low-yield, disease-susceptible — but produces coffee of rare elegance.",
    brewing_method: "Cultivar · Coffea arabica var. typica",
    origin:
      "Typica is the foundational genetic ancestor of virtually all cultivated arabica varieties. Brought from Ethiopia to Yemen before the 15th century, it traveled via the Amsterdam Botanical Garden to the Caribbean (Martinique, 1720) and then all of Latin America. Revered in Jamaica (Blue Mountain), Hawaii (Kona), and Peru.",
    flavor_notes: ["Peach", "Jasmine", "Honey", "Subtle chocolate", "Clean"],
    caffeine_level: "low",
    acidity: "medium",
    preparation:
      "Roast: light to medium. Methods: pour-over (V60, Chemex), AeroPress. Ratio: 1:16. Water temp: 93–95 °C. Never over-roast — sweetness is fragile.",
    origin_short: "Ethiopia → Yemen → Jamaica",
    created_at: "",
  },
  {
    id: "cultivar-bourbon",
    slug: "bourbon",
    name: "Bourbon",
    category: "cultivar",
    image_url:
      "https://images.unsplash.com/photo-1497935586351-b67a49e012bf?q=80&w=900&auto=format&fit=crop",
    description:
      "A natural mutation of Typica, isolated for 150 years on Réunion Island. The parent of dozens of beloved varieties including Yellow Bourbon and Pink Bourbon.",
    brewing_method: "Cultivar · Coffea arabica var. bourbon",
    origin:
      "Bourbon arose as a natural mutation of Typica on Réunion (formerly Bourbon Island) in the Indian Ocean. Planted by the French East India Company in 1708, it evolved in isolation for over 150 years before being reintroduced to mainland Africa (1860s) and Latin America. Today it is a foundation variety in Rwanda, Burundi, El Salvador, and Guatemala.",
    flavor_notes: ["Brown sugar", "Red apple", "Stone fruit", "Caramel", "Juicy"],
    caffeine_level: "medium",
    acidity: "high",
    preparation:
      "Roast: light-medium for fruit, medium for caramel. Methods: filter drip, pour-over, espresso. Ratio: 1:15 (filter), 1:2 (espresso). Water temp: 92–94 °C.",
    origin_short: "Réunion Island · 1708",
    created_at: "",
  },
  {
    id: "cultivar-geisha",
    slug: "geisha-gesha",
    name: "Geisha / Gesha",
    category: "cultivar",
    image_url:
      "https://images.unsplash.com/photo-1516743619420-154b70a65fea?q=80&w=900&auto=format&fit=crop",
    description:
      "The most celebrated and expensive coffee variety in the world. Intensely floral and tea-like — it rewrote the rules of specialty coffee in 2004.",
    brewing_method: "Cultivar · Ethiopian landrace heirloom",
    origin:
      "Named after the Gesha village forest in southwest Ethiopia, where it was collected as a wild landrace in the 1930s. Taken to Costa Rica's CATIE genebank in 1953, it languished as a windbreak plant in Panama for 50 years. In 2004, Hacienda La Esmeralda identified it and entered it in the Best of Panama competition — its cup score shattered records, and it forever changed specialty coffee's economics. It now sells for $1,000–$10,000/kg at auction.",
    flavor_notes: ["Jasmine", "Bergamot", "Tropical fruit", "Honey", "Rose"],
    caffeine_level: "low",
    acidity: "high",
    preparation:
      "Roast: light ONLY (medium irreversibly destroys floral character). Methods: Chemex, Kalita Wave, cold brew, flash brew. Ratio: 1:17. Water temp: 88–91 °C (cooler to prevent bitterness).",
    origin_short: "Ethiopia → Panama · 2004",
    created_at: "",
  },
  {
    id: "cultivar-caturra",
    slug: "caturra",
    name: "Caturra",
    category: "cultivar",
    image_url:
      "https://images.unsplash.com/photo-1544787219-7f47ccb76574?q=80&w=900&auto=format&fit=crop",
    description:
      "The first dwarf arabica — a compact, high-yield mutation of Bourbon that became the backbone of Colombian coffee for decades.",
    brewing_method: "Cultivar · Dwarf mutation of Bourbon",
    origin:
      "Discovered in 1935 in Minas Gerais, Brazil, as a spontaneous natural mutation of bourbon. Its compact dwarfism revolutionized farming density. Introduced commercially to Colombia in the 1950s by the FNC, it became the nation's dominant variety. Susceptible to coffee leaf rust (la roya), which devastated Colombian crops between 2008–2012. Parent of the commercially dominant Catimor.",
    flavor_notes: ["Citrus", "Lemon zest", "Light caramel", "Crisp", "Clean"],
    caffeine_level: "medium",
    acidity: "high",
    preparation:
      "Roast: light to medium. Methods: pour-over, AeroPress, espresso (adds brightness to blends). Ratio: 1:15–1:16. Water temp: 93–95 °C.",
    origin_short: "Brazil · 1935",
    created_at: "",
  },
  {
    id: "cultivar-catuai",
    slug: "catuai",
    name: "Catuai",
    category: "cultivar",
    image_url: "/coffee/catuai.png",
    description:
      "Brazil's commercial workhorse — a deliberate Caturra × Mundo Novo cross developed in 1949. Once accounted for over 50% of Brazilian production.",
    brewing_method: "Cultivar · Caturra × Mundo Novo hybrid",
    origin:
      "Developed by Brazil's Instituto Agronômico de Campinas (IAC) in 1949, released commercially in 1972. Named from the Tupi word meaning 'very good.' Its cherries resist falling from the tree — critical for mechanical harvesting on flat Brazilian farms. Exists in red and yellow cherry variants (Catuai Amarelo).",
    flavor_notes: ["Nutty", "Mild chocolate", "Light citrus", "Caramel", "Soft"],
    caffeine_level: "medium",
    acidity: "medium",
    preparation:
      "Roast: medium to medium-dark (Brazilian style). Methods: espresso, moka pot, drip filter. Excellent blend base. Ratio: 1:14–1:16. Water temp: 90–93 °C.",
    origin_short: "Brazil · 1949",
    created_at: "",
  },
  {
    id: "cultivar-sl28",
    slug: "sl28",
    name: "SL28",
    category: "cultivar",
    image_url:
      "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?q=80&w=900&auto=format&fit=crop",
    description:
      "Kenya's crown jewel. Its famous blackcurrant-bright acidity is considered by many cup-quality judges to be the world's most consistently spectacular commercial arabica.",
    brewing_method: "Cultivar · Scott Laboratories Selection 28",
    origin:
      "Selected by Scott Agricultural Laboratories in Kenya in the 1930s under plant breeder A.D. Trench. Of 42 tested selections, SL28 and SL34 emerged as dual champions of cup quality. Its parent is thought to be a drought-resistant Tanganyika selection tracing to Yemeni Mocha genetics. Kenya's top-tier auction coffees from Nyeri, Kirinyaga, and Muranga are almost exclusively SL28.",
    flavor_notes: ["Blackcurrant", "Dark berry", "Grapefruit zest", "Winey", "Bold"],
    caffeine_level: "medium",
    acidity: "very-high",
    preparation:
      "Roast: light-medium ONLY (heavy roasting destroys the famous acidity). Methods: V60 pour-over, AeroPress. Ratio: 1:15–1:16. Water temp: 91–93 °C. Traditional Kenyan double fermentation washed processing strongly recommended.",
    origin_short: "Kenya · 1930s",
    created_at: "",
  },
  {
    id: "cultivar-blue-mountain",
    slug: "blue-mountain",
    name: "Blue Mountain",
    category: "cultivar",
    image_url:
      "https://images.unsplash.com/photo-1447933601403-0c6688de566e?q=80&w=900&auto=format&fit=crop",
    description:
      "The world's most coveted single-origin coffee. Grown exclusively above 910 m in Jamaica's Blue Mountains and exported in distinctive wooden barrels.",
    brewing_method: "Cultivar · Jamaican typica selection (appellation-controlled)",
    origin:
      "History begins in 1728 when Sir Nicholas Lawes, Governor of Jamaica, received typica seedlings from Martinique. The John Crow Mountains provided ideal altitude, volcanic soil, and cloud cover. After near-collapse in the 1940s, the Jamaica Coffee Industry Board (1950) established the regulated appellation system. Japan discovered it in the 1960s and now imports ~80% of the entire crop.",
    flavor_notes: ["Dark chocolate", "Cedar", "Mild herbs", "Velvety", "Balanced"],
    caffeine_level: "low",
    acidity: "low",
    preparation:
      "Roast: light to medium (never dark — erases subtlety). Methods: drip filter, Chemex, French press. Ratio: 1:15–1:16. Water temp: 93 °C. Serve black — additives mask its complexity.",
    origin_short: "Jamaica · 1728",
    created_at: "",
  },
  {
    id: "cultivar-pacamara",
    slug: "pacamara",
    name: "Pacamara",
    category: "cultivar",
    image_url:
      "https://images.unsplash.com/photo-1506619216599-9d16d0903dfd?q=80&w=900&auto=format&fit=crop",
    description:
      "A deliberate giant — a Pacas × Maragogipe cross with the largest bean size of any arabica variety. Multiple Cup of Excellence winner in El Salvador and Guatemala.",
    brewing_method: "Cultivar · Pacas × Maragogipe hybrid",
    origin:
      "Created in 1958 by El Salvador's ISIC institute, crossing Pacas (a compact bourbon mutation, 1949) with Maragogipe (a giant-bean typica mutation from Brazil, 1870). At high altitude (1,200–1,800 m) in El Salvador, it produces cups of exceptional complexity. Won the Cup of Excellence multiple times in El Salvador, Guatemala, and Honduras.",
    flavor_notes: ["Floral", "Peach", "Herbal", "Dark chocolate", "Bergamot"],
    caffeine_level: "medium",
    acidity: "high",
    preparation:
      "Roast: light (natural process) to medium (washed). Methods: pour-over, cold brew. Ratio: 1:15–1:17. Water temp: 91–94 °C. Grind slightly coarser than expected — enormous bean density requires longer extraction.",
    origin_short: "El Salvador · 1958",
    created_at: "",
  },

  // ─── BEVERAGES ────────────────────────────────────────────────────────────────
  {
    id: "beverage-espresso",
    slug: "espresso",
    name: "Espresso",
    category: "beverage",
    image_url:
      "https://images.unsplash.com/photo-1510591509098-f4fdc6d0ff04?q=80&w=900&auto=format&fit=crop",
    description:
      "The foundation of café culture. A concentrated 25–35 mL shot pulled at 9 BAR, yielding a thick crema and compressed complexity.",
    brewing_method: "Espresso machine · 9 BAR",
    origin:
      "Angelo Moriondo (Turin, 1884) first patented an espresso-like machine. Luigi Bezzera refined it in 1901, and Achille Gaggia's spring-lever piston (1948) introduced the 9 BAR standard and created the coveted crema layer. Espresso is inseparable from Italian bar culture — sipped standing, never with milk after noon.",
    flavor_notes: ["Concentrated", "Bittersweet", "Caramel", "Chocolate", "Crema"],
    caffeine_level: "high",
    acidity: "high",
    preparation:
      "Dose: 18 g. Grind: fine (~200–400 µm). Pressure: 9 BAR. Water temp: 90–96 °C. Extraction time: 25–30 seconds. Yield: 1:2 ratio (18 g in → 36 g out).",
    origin_short: "Italy · 1901",
    created_at: "",
  },
  {
    id: "beverage-ristretto",
    slug: "ristretto",
    name: "Ristretto",
    category: "beverage",
    image_url:
      "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?q=80&w=900&auto=format&fit=crop",
    description:
      "A 'restricted' espresso — half the water, capturing only the sweetest aromatic compounds before bitterness sets in. Thick, concentrated, and paradoxically less bitter.",
    brewing_method: "Espresso machine · 9 BAR · 1:1 ratio",
    origin:
      "A refinement of Italian bar craft rather than a distinct invention, documented in Neapolitan coffee culture from the 1950s. By restricting water volume, baristas capture only the 'first run' of extraction — the sweetest, most aromatic compounds — before bitter chlorogenic acids extract. It is the connoisseur's drink and the base for many specialty café signatures.",
    flavor_notes: ["Sweeter than espresso", "Toffee", "Dark berry", "Viscous", "Low bitter"],
    caffeine_level: "high",
    acidity: "medium",
    preparation:
      "Dose: 18 g. Grind: very fine. Pressure: 9 BAR. Water temp: 90–92 °C. Extraction time: 15–20 seconds. Yield: 1:1 ratio (18 g in → 18 g out).",
    origin_short: "Italy · 1950s",
    created_at: "",
  },
  {
    id: "beverage-americano",
    slug: "americano",
    name: "Americano",
    category: "beverage",
    image_url:
      "https://images.unsplash.com/photo-1551030173-122aabc4489c?q=80&w=900&auto=format&fit=crop",
    description:
      "Born when WWII GIs diluted Italian espresso to approximate drip coffee. A long, mild brew with espresso character and none of the intimidation.",
    brewing_method: "Double espresso + hot water · 120–240 mL",
    origin:
      "A popular — possibly apocryphal — story traces the Americano to American GI soldiers in WWII Italy who diluted espresso with hot water to approximate the drip coffee they knew back home. Italian baristas mockingly called it 'Americano.' The term appears in print by the 1970s and was globally codified with Starbucks' expansion in the 1980s–90s.",
    flavor_notes: ["Mild", "Nutty", "Chocolate", "Clean", "Long"],
    caffeine_level: "medium",
    acidity: "medium",
    preparation:
      "Step 1: Pull a double espresso (18 g, 1:2, 25–30 sec) → 36 mL. Step 2: Add 90–180 mL hot water (90–95 °C) to cup first. Step 3: Pour espresso over water to preserve crema. Total: 120–220 mL. (Water first = Long Black variant, stronger.)",
    origin_short: "Italy · WWII era",
    created_at: "",
  },
  {
    id: "beverage-cappuccino",
    slug: "cappuccino",
    name: "Cappuccino",
    category: "beverage",
    image_url:
      "https://images.unsplash.com/photo-1572442388796-11668a67e53d?q=80&w=900&auto=format&fit=crop",
    description:
      "Named after the Capuchin friars. The perfect 1:1:1 harmony of espresso, steamed milk, and velvety foam — a morning ritual for millions.",
    brewing_method: "Espresso + steamed milk + foam · 150–180 mL",
    origin:
      "Takes its name from the Capuchin friars (Kapuziner), whose dark brown habits matched the drink's color. A precursor called Kapuziner appears in Viennese coffee house menus as early as 1805. The modern steamed-milk version emerged after Gaggia's crema machine (1948). The Italian National Espresso Institute defines it as a 1:1:1 ratio of espresso, steamed milk, and foam at 150–180 mL.",
    flavor_notes: ["Balanced", "Milk sweet", "Espresso depth", "Airy", "Chocolate"],
    caffeine_level: "medium",
    acidity: "medium",
    preparation:
      "Espresso: 1 double shot (18 g / 36 mL, 1:2). Steamed milk: 60–90 mL textured to 65 °C, microfoam. Dry foam dome: 1–2 cm. Cup: 150–180 mL pre-warmed ceramic. Milk fat: whole milk (3.5%). Serve at 65–70 °C.",
    origin_short: "Vienna/Italy · 1805–1950s",
    created_at: "",
  },
  {
    id: "beverage-latte",
    slug: "caffe-latte",
    name: "Caffè Latte",
    category: "beverage",
    image_url:
      "https://images.unsplash.com/photo-1541167760496-1628856ab772?q=80&w=900&auto=format&fit=crop",
    description:
      "The latte art canvas. A generous, creamy espresso drink with silk microfoam integrated throughout — and zero dry foam layer.",
    brewing_method: "Espresso + steamed milk · 240–360 mL",
    origin:
      "The café-style espresso latte is largely an American invention. William Dean Howells mentions 'caffè e latte' in an 1867 Italian travel essay, but the espresso-based latte was codified by Lino Meiorin at Caffe Mediterraneum in Berkeley, California in the 1950s. Latte art emerged through David Schomer of Seattle's Espresso Vivace in 1989.",
    flavor_notes: ["Creamy", "Mild coffee", "Silky", "Sweet milk", "Smooth"],
    caffeine_level: "medium",
    acidity: "low",
    preparation:
      "Espresso: 1–2 double shots (18–36 g). Steamed milk: 180–300 mL, silky microfoam (<5 mm foam layer). Temperature: 65–68 °C. Cup: 240–360 mL pre-warmed. Foam: <5 mm only — more means cappuccino.",
    origin_short: "USA (Berkeley) · 1950s",
    created_at: "",
  },
  {
    id: "beverage-flat-white",
    slug: "flat-white",
    name: "Flat White",
    category: "beverage",
    image_url: "/coffee/flat-white.png",
    description:
      "The Antipodean correction to the cappuccino. Smaller, stronger, with velvety microfoam integrated throughout — no dry foam whatsoever.",
    brewing_method: "Double ristretto + microfoam · 160–185 mL",
    origin:
      "Both Australia and New Zealand claim invention: Sydney's Alan Preston (Moors Espresso Bar, 1985) and Auckland's Derek Townsend (DKD Café, 1989) are cited. The flat white emerged to correct the excessively large, dry-foamed cappuccinos of 1980s Southern Hemisphere cafés. It went global when Starbucks added it to UK menus in 2010, US menus in 2015.",
    flavor_notes: ["Intense espresso", "Velvety", "Sweet milk", "No foam", "Rich"],
    caffeine_level: "high",
    acidity: "medium",
    preparation:
      "Espresso: double ristretto (18 g → 18–25 mL, 1:1–1:1.5 ratio). Steamed milk: 100–120 mL, velvety microfoam throughout (no foam layer). Temperature: 62–65 °C. Cup: 160–185 mL ceramic. Distinction: microfoam integrated into milk — no separate foam layer.",
    origin_short: "Australia/NZ · 1985–1989",
    created_at: "",
  },
  {
    id: "beverage-macchiato",
    slug: "macchiato",
    name: "Macchiato",
    category: "beverage",
    image_url: "/coffee/macchiato.png",
    description:
      "Italian for 'stained.' Two drinks sharing a name: the tiny espresso macchiato (stained with milk) and the tall, layered latte macchiato (milk stained with espresso).",
    brewing_method: "Espresso + micro-dash of milk · 30 mL or 200–250 mL",
    origin:
      "The Espresso Macchiato emerged in Italian bar culture post-WWII — a shot 'stained' with a teaspoon of milk to soften its edge. The Latte Macchiato inverts this: steamed milk 'stained' by espresso poured through it in dramatic layers. Popularized in North America and made a photogenic icon by Starbucks' 2015 Vanilla Latte Macchiato launch.",
    flavor_notes: ["Espresso-forward", "Tiny milk sweetness", "Intense", "Layered"],
    caffeine_level: "high",
    acidity: "high",
    preparation:
      "Espresso Macchiato: Pull double espresso (36 mL). Add 5–8 mL microfoam on top. Serve in demitasse. | Latte Macchiato: Steam 150–180 mL milk with airy foam. Pour into tall glass (foam settles on top). Slowly pour single espresso through foam — it stains the middle layer creating 3 visible layers.",
    origin_short: "Italy · post-WWII",
    created_at: "",
  },
  {
    id: "beverage-mocha",
    slug: "mocha",
    name: "Mocha",
    category: "beverage",
    image_url:
      "https://images.unsplash.com/photo-1578314675249-a6910f80cc4e?q=80&w=900&auto=format&fit=crop",
    description:
      "Named after Yemen's historic port city of Al-Mukha. The indulgent marriage of espresso and dark chocolate — evolved from Turin's 1763 Bicerin.",
    brewing_method: "Espresso + chocolate + steamed milk · 240–360 mL",
    origin:
      "The name derives from the Yemeni port city of Al-Mukha (Mocha), historically the world's primary coffee export hub, where coffee naturally carried chocolatey notes. The modern café mocha evolved from the Bicerin — a layered espresso, chocolate, and cream drink at Caffè Al Bicerin in Turin since 1763. The Americanized version was popularized by Seattle's second-wave café scene in the 1980s.",
    flavor_notes: ["Chocolate-forward", "Espresso depth", "Sweet", "Creamy", "Indulgent"],
    caffeine_level: "medium",
    acidity: "low",
    preparation:
      "Step 1: Add 15–20 mL dark chocolate syrup (or 2 tbsp 70%+ cocoa dissolved) to mug. Step 2: Pull double espresso (18 g, 1:2) over chocolate — stir. Step 3: Steam 150–200 mL whole milk to 65 °C with light foam, pour over. Optional: whipped cream + cocoa powder dusting + chocolate drizzle.",
    origin_short: "Yemen (origin) / Italy 1763 / USA 1980s",
    created_at: "",
  },
  {
    id: "beverage-cold-brew",
    slug: "cold-brew",
    name: "Cold Brew",
    category: "beverage",
    image_url:
      "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?q=80&w=900&auto=format&fit=crop",
    description:
      "Extracted over 12–24 hours with cold water, not heat. The result is a naturally sweet, 60–70% lower-acid concentrate with remarkable shelf life.",
    brewing_method: "Cold water immersion · 12–36 hours",
    origin:
      "Cold brewing traces to 17th-century Dutch ship traders. Japanese Kyoto-style drip (水出しコーヒー) was refined from Dutch techniques in Meiji-era cafés. The modern American movement was ignited by Todd Simpson's Toddy system (Berkeley, 1964). The industry-scale cold brew explosion occurred 2010–2016, when RTD cold brew became a $400M+ market segment.",
    flavor_notes: ["Smooth", "Low-acid", "Naturally sweet", "Chocolate", "Mellow"],
    caffeine_level: "medium",
    acidity: "low",
    preparation:
      "Coffee: coarsely ground (~900 µm). Water: room temp or 4 °C. Ratio: 1:8 concentrate (100 g : 800 mL water). Steep: 12–24 h room temp OR 24–36 h refrigerator. Filter: metal mesh then paper. Dilute 1:1 to serve. Shelf life: 7–14 days refrigerated.",
    origin_short: "Netherlands/Japan · 17th c. / USA 1964",
    created_at: "",
  },
  {
    id: "beverage-turkish",
    slug: "turkish-coffee",
    name: "Turkish Coffee",
    category: "beverage",
    image_url: "/coffee/turkish-coffee.png",
    description:
      "The world's oldest prepared coffee method. Unfiltered, simmered in a cezve, topped with prized foam — and recognized by UNESCO as intangible cultural heritage.",
    brewing_method: "Cezve · unfiltered · extra-fine grind",
    origin:
      "The progenitor of all café coffee culture. Spread to Constantinople ca. 1555 under Sultan Suleiman, where 600+ coffeehouses operated by 1600. European travelers brought it to Venice (1600), Oxford (1650), and Paris (1672). The specific cezve preparation remains uniquely Ottoman/Turkish and was recognized by UNESCO as Intangible Cultural Heritage in 2013.",
    flavor_notes: ["Bold", "Thick", "Earthy", "Cardamom warmth", "Chocolatey"],
    caffeine_level: "very-high",
    acidity: "low",
    preparation:
      "Grind: extra-fine (100–150 µm, nearly flour-like). Ratio: 1 heaping tsp (7–8 g) per 60 mL cold water in a cezve. Add sugar NOW if desired (sade=none, orta=medium, çok=very sweet). Optional: pinch of cardamom. Place on very low heat — DO NOT stir. Watch for rising foam (köpük) — remove from heat, spoon foam into cup, return to heat until rises again. Pour. Wait 2–3 min before drinking.",
    origin_short: "Yemen/Ottoman Empire · 15th century",
    created_at: "",
  },
  {
    id: "beverage-affogato",
    slug: "affogato",
    name: "Affogato",
    category: "beverage",
    image_url: "/coffee/affogato.png",
    description:
      "Italian for 'drowned.' A scoop of vanilla gelato drowned in a fresh ristretto shot — two temperatures, two textures, one bittersweet harmony.",
    brewing_method: "Espresso/ristretto poured over gelato",
    origin:
      "A purely Italian invention of 20th-century origin, likely emerging from the gelateria tradition of pairing coffee with gelato at home before cafés formalized it. Documented on Italian dessert menus by the 1980s. International fine dining adopted it in the 2000s. Modern variations add Amaretto, Frangelico, or flavored gelato (pistachio, hazelnut).",
    flavor_notes: ["Bittersweet", "Hot + cold", "Vanilla cream", "Espresso intensity", "Silky"],
    caffeine_level: "high",
    acidity: "medium",
    preparation:
      "Chill a small glass or ceramic cup. Add 1–2 scoops (80–120 g) fior di latte or vanilla bean gelato. Pull a fresh double ristretto (18 g → 18–25 mL) immediately. Pour hot ristretto over gelato at tableside. Serve immediately — gelato melts within 60–90 seconds. Optional: 15 mL Amaretto or shaved 72% dark chocolate.",
    origin_short: "Italy · 20th century",
    created_at: "",
  },
  {
    id: "beverage-midnight-terroir",
    slug: "midnight-terroir",
    name: "The Midnight Terroir",
    category: "beverage",
    image_url: "/coffee/midnight-terroir.png",
    description:
      "A house signature. Gesha cold-brew concentrate meets cedar smoke and osmanthus-infused honey — served as a contemplative, tableside ceremony. Not a drink. An experience.",
    brewing_method: "Gesha cold-brew + cedar smoke infusion + osmanthus honey · 120 mL",
    origin:
      "Conceived at the intersection of the Ethiopian coffee ceremony (Bunna Tetu, where smoke is part of the ritual), Japanese Mizuwari culture (high-grade concentrate diluted with mineral water in precise ratios), and Song Dynasty Chinese tea tradition (osmanthus flowers paired with fine beverages for honeyed, apricot fragrance). The name references the nighttime Ethiopian coffee ceremony and the concept of terroir — a beverage carrying the full sensory memory of its origin landscape.",
    flavor_notes: ["Jasmine", "Cedar smoke", "Osmanthus honey", "Tropical fruit", "Lingering floral"],
    caffeine_level: "medium",
    acidity: "high",
    preparation:
      "Gesha Concentrate (22 h ahead): 60 g light-roast gesha, coarse grind, 480 mL 4 °C water, 22 h refrigerator steep, double-filtered (metal mesh + Chemex paper). Build: 40 mL concentrate + 80 mL low-mineral water + 8 mL osmanthus honey syrup in pre-chilled double-walled glass. Express lemon peel over surface. Smoke: cedar chips in smoking gun, trap 2 sec smoke under inverted glass for 30 sec. Lift dome tableside. Float osmanthus blossoms. Serve at 8 °C.",
    origin_short: "House original · Ethiopia/Japan/China fusion",
    created_at: "",
  },
];

/** Quick lookup helpers */
export const coffeeBySlug = Object.fromEntries(coffeeData.map((c) => [c.slug, c]));
export const coffeeByCategory = {
  species: coffeeData.filter((c) => c.category === "species"),
  cultivar: coffeeData.filter((c) => c.category === "cultivar"),
  beverage: coffeeData.filter((c) => c.category === "beverage"),
};
