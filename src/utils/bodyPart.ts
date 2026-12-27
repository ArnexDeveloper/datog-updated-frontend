// ONE place that decides whether a garment is upper or lower body. The order
// form's measurement grid, the edit page and the job card forms all use this,
// so they can never disagree (they used to keep three separate lists).

export type BodyPart = 'upper' | 'lower';

// Product-catalog types (Settings > Product Catalog) carry their category's
// body part. The order form registers them here once the catalog is loaded.
let CATALOG_BODY_PART: Record<string, BodyPart> = {};
export function setCatalogBodyParts(map: Record<string, BodyPart>) {
  CATALOG_BODY_PART = map;
}

// Built-in lower-body names, lower-cased: current catalog types, the older
// package-option names and the legacy type ids. Used when the catalog hasn't
// loaded (or a name isn't in it), so a lower garment is never treated as upper.
const LOWER_NAMES = new Set([
  // catalog (seed) types
  'trouser', 'pant pajama', 'shalwar', 'dhoti', 'harem / skinny', 'petticoat', 'skirt',
  'gharara / sharara', 'cargo / jeans',
  // older package option names
  'trousers', 'pajamas', 'shalwars', 'arhems', 'petticoats', 'skirts', 'garara', 'sharara', 'churidar',
  // legacy type ids
  'pant', 'pajama', 'paticoats', 'salwar', 'skirts', 'lower',
]);

export const isLowerName = (name?: string): boolean => LOWER_NAMES.has((name || '').trim().toLowerCase());

// Catalog first, then the built-in names; everything else is upper body.
export function classifyBodyPart(name?: string): BodyPart {
  const n = (name || '').trim();
  if (CATALOG_BODY_PART[n]) return CATALOG_BODY_PART[n];
  return isLowerName(n) ? 'lower' : 'upper';
}

export const getGarmentBodyPart = classifyBodyPart;
