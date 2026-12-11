// Shared by the Create Order and Edit Order forms.
// Same strictness as the Delivery Date check: strict YYYY-MM-DD, real calendar
// date (no Feb 30 roll-over) and a sane year — a native <input type="date">
// alone doesn't guarantee that when a value is typed or pasted.
export const isValidDateString = (value: string): boolean => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [y, m, d] = value.split('-').map(Number);
  if (m < 1 || m > 12 || d < 1 || d > 31) return false;
  const currentYear = new Date().getFullYear();
  if (y < currentYear - 1 || y > currentYear + 10) return false;
  const date = new Date(y, m - 1, d);
  return date.getFullYear() === y && date.getMonth() === m - 1 && date.getDate() === d;
};

// Returns an error message, or '' when the trial date is fine / not set.
// Trial date is optional; when present it must fall between the order date
// and the delivery date (inclusive).
export const validateTrialDate = (trial: string, orderDate: string, deliveryDate: string): string => {
  if (!trial) return '';
  if (!isValidDateString(trial)) return 'Enter a valid date';
  if (orderDate && trial < orderDate) return 'Trial date cannot be before the order date';
  if (deliveryDate && isValidDateString(deliveryDate) && trial > deliveryDate) return 'Trial date cannot be after the delivery date';
  return '';
};
