import { isLowerName } from './bodyPart';

// Picks the customer's saved measurement for a garment. Matches on garment
// type AND body part (and prefers the same gender), so an upper garment can
// never be filled with a lower garment's numbers just because both map to the
// same measurement type (e.g. "other"). Returns null when nothing fits.
export function pickSavedMeasurement(
  profiles: any[],
  garmentType: string,
  bodyPart: 'upper' | 'lower',
  gender?: string
): any | null {
  const candidates = (profiles || []).filter(p => {
    if (p.garmentType !== garmentType) return false;
    if (p.bodyPart) return p.bodyPart === bodyPart;
    // Older profile without a body part: only trust it when the type itself
    // says which body part it is.
    return (isLowerName(p.garmentType) ? 'lower' : 'upper') === bodyPart && p.garmentType !== 'other';
  });
  if (!candidates.length) return null;
  const time = (p: any) => (p.createdAt ? new Date(p.createdAt).getTime() : 0);
  return candidates
    .slice()
    .sort((a, b) => {
      const ag = gender && a.gender === gender ? 1 : 0;
      const bg = gender && b.gender === gender ? 1 : 0;
      return bg - ag || time(b) - time(a);
    })[0];
}
