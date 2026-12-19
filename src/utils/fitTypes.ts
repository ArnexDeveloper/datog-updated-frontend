// Fit types for garments. Values are stored lower-case on the order / job card.
// "loose" and "custom" are legacy values: still shown for old orders, but not
// offered for new ones.
export const FIT_OPTIONS = [
  { value: 'slim', label: 'Slim Fit' },
  { value: 'regular', label: 'Regular Fit' },
  { value: 'uncle', label: 'Uncle Fit' },
  { value: 'medium', label: 'Medium' },
];

const LEGACY_LABELS: Record<string, string> = { loose: 'Loose Fit', custom: 'Custom Fit' };

export const fitLabel = (value?: string): string => {
  if (!value) return '';
  const v = value.toLowerCase();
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
