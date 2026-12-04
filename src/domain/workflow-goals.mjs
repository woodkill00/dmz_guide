import { weaponURL, weaponCamoURL } from "./weapon-routes.mjs";
import { camoKey } from "./camo-progress.mjs";
import { referenceURL } from "../content/field-reference.mjs";
import { itemMapAreas } from "./item-map-areas.mjs";
import { keyUsesForStops, keyPackingForUses } from "./run-prerequisites.mjs";
export const personalTypes = Object.freeze([
  "weapon-manual",
  "weapon-extraction",
  "camo",
  "trait",
]);
export const goalKey = (ref) =>
  JSON.stringify([ref.type, ref.id, ref.ownerId ?? null]);
/** Read projection only; explicit completion remains with each canonical writer. */
export function personalGoal(ref, c) {
  const unknown = {
    label: ref.id,
    status: "unknown",
    complete: null,
    remaining: null,
    href: null,
    reason: "Reference or saved progress unavailable for this catalog.",
  };
  if (
    !personalTypes.includes(ref.type) ||
    c.packId !== c.catalogPackId ||
    c.stale
  )
    return unknown;
  if (ref.type === "trait") {
    const row = c.traits?.records.find(
      (r) => r.type === "trait" && r.id === ref.id && !r.spoiler,
    );
    if (!row) return unknown;
    const known = c.reference?.packId === c.packId;
    const complete = known
      ? (c.reference.traitProgress?.unlocked ?? []).includes(row.id)
      : null;
    return {
      ...unknown,
      label: row.name,
      href: referenceURL(row),
      complete,
      status:
        complete === null ? "unknown" : complete ? "completed" : "remaining",
    };
  }
  const weapon = c.acquisition?.weapons.find(
    (w) => w.id === (ref.ownerId ?? ref.id),
  );
  if (!weapon) return unknown;
  let label = weapon.name,
    href = weaponURL(weapon.id),
    complete = null,
    remaining = null;
  if (ref.type === "camo") {
    const row = c.camos?.weapons
      .find((w) => w.id === weapon.id)
      ?.rows.find((r) => r.id === ref.id);
    if (!row) return unknown;
    label = `${weapon.name} · ${row.name}`;
    href = weaponCamoURL(weapon.id, row.id);
    complete = c.armory
      ? (c.armory.camoCompletions ?? []).includes(camoKey(weapon.id, row))
      : null;
  } else if (c.armory) {
    const entry = c.armory.acquisition?.[weapon.id];
    if (ref.type === "weapon-manual") complete = entry?.manual === true;
    else {
      const count = entry?.manualExtractions;
      if (Number.isSafeInteger(count) && count >= 0) {
        remaining = Math.max(0, 3 - count);
        complete = remaining === 0;
      }
    }
  }
  return {
    ...unknown,
    label,
    href,
    complete,
    remaining,
    status:
      complete === null ? "unknown" : complete ? "completed" : "remaining",
  };
}
export function collectionAreas(
  pack,
  items,
  { max = 12, keyUses = [], keys = [] } = {},
) {
  if (!Number.isSafeInteger(max) || max < 1 || max > 32 || items.length > 10000)
    throw Error("Invalid collection area bound");
  const rows = new Map();
  let unknown = 0;
  for (const item of items) {
    if (item.spoiler) continue;
    const areas = itemMapAreas(item, pack);
    if (!areas.length) unknown++;
    for (const area of areas) {
      const loc = pack.locations.find((l) => l.id === area.id);
      const keyLinks = keyUsesForStops([loc.id], pack.locations, keyUses),
        keyEvidence = keyPackingForUses(keyLinks.matched, keyUses, keys);
      const entry = rows.get(area.id) ?? {
        locationId: area.id,
        name: area.name,
        href: area.referenceURL,
        mapHref: area.mapURL,
        floor: loc.floor ?? loc.floorId ?? null,
        mapId: loc.mapId ?? null,
        basis: area.basis,
        items: [],
        placement: loc.coordinates
          ? "Recorded coordinates; inspect coordinate frame on map"
          : "Placement unknown; check map",
        keyEvidence: keyEvidence.keys,
        access: keyLinks.ambiguous.length
          ? "Ambiguous key access; inspect Keys"
          : keyEvidence.keys.length
            ? `Source-reported access: ${keyEvidence.keys.map((k) => k.name).join(", ")}`
            : "Key/access requirements unconfirmed",
      };
      if (!entry.items.includes(item.id)) entry.items.push(item.id);
      rows.set(area.id, entry);
    }
  }
  const all = [...rows.values()].sort(
    (a, b) =>
      b.items.length - a.items.length ||
      a.name.localeCompare(b.name, "en") ||
      (a.locationId < b.locationId ? -1 : a.locationId > b.locationId ? 1 : 0),
  );
  return {
    rows: all.slice(0, max),
    unknown,
    total: all.length,
    truncated: all.length > max,
  };
}
