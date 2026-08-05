export const cacheTags = {
  shops: "shops",
  shop: (slug: string) => `shop:${slug}`,
  threads: "threads",
  profile: (id: string) => `profile:${id}`
} as const;
