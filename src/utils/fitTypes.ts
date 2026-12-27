// Fit types for garments. Values are stored lower-case on the order / job card.
// "other" is the free-text option (its text is stored in fitOther). "custom" is
// a legacy value: still shown for old orders, but not offered for new ones.
export const FIT_OPTIONS = [
  { value: 'slim', label: 'Slim Fit' },
  { value: 'regular', label: 'Regular Fit' },
  { value: 'loose', label: 'Loose Fit' },
  { value: 'uncle', label: 'Uncle Fit' },
  { value: 'medium', label: 'Medium' },
  { value: 'other', label: 'Other…' },
];

export const FIT_OTHER_MAX = 40;

const LEGACY_LABELS: Record<string, string> = { custom: 'Custom Fit' };

// Blank fit (or "other" with no text) prints nothing, never "undefined".
export const fitLabel = (value?: string | null, other?: string | null): string => {
  if (!value) return '';
  const v = String(value).toLowerCase();
  if (v === 'other') return (other || '').trim();
  const found = FIT_OPTIONS.find(o => o.value === v);
  if (found) return found.label;
  return LEGACY_LABELS[v] || value.charAt(0).toUpperCase() + value.slice(1);
};

// Options for a dropdown; keeps a legacy/unknown current value selectable so
// editing an old order never silently changes its fit.
export const fitOptionsFor = (current?: string) => {
  const v = (current || '').toLowerCase();
  return v && !FIT_OPTIONS.some(o => o.value === v)
    ? [...FIT_OPTIONS, { value: v, label: fitLabel(v) }]
    : FIT_OPTIONS;
};

// Returns an error message when "Other" is chosen without any text, else null.
export const fitError = (fit?: string, other?: string, label = 'this item'): string | null =>
  fit === 'other' && !(other || '').trim() ? `Please type the fit for ${label}` : null;
