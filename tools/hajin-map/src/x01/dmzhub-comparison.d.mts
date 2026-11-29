export type CanonicalItem = {
  id: string;
  name: string;
  aliases?: string[];
  rarity?: string;
  category?: string;
  description?: string;
};
export function compareIdentity(
  record: { name: string; type?: string; facts?: Record<string, unknown> },
  canonical?: CanonicalItem[],
): {
  state: string;
  ids: string[];
  differences: { field: string; current: string; source: string }[];
  facts: string;
};
