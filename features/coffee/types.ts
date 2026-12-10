export type CoffeeCategory = "species" | "cultivar" | "beverage";
export type CaffeineLevel = "low" | "medium" | "high" | "very-high";
export type AcidityLevel = "low" | "medium" | "high" | "very-high";

export interface CoffeeEntry {
  id: string;
  slug: string;
  name: string;
  category: CoffeeCategory;
  image_url: string;
  description: string;
  brewing_method: string;
  origin: string;
  flavor_notes: string[];
  caffeine_level: CaffeineLevel;
  acidity: AcidityLevel;
  preparation: string;
  origin_short: string;
  created_at: string;
}
