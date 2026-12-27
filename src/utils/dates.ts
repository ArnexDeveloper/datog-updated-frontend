// Date display helpers. Business time zone is IST (Asia/Kolkata, UTC+05:30, no DST).
//
// Two kinds of dates:
//  - DATE-ONLY values (delivery date, trial date, due date) are stored at UTC
//    midnight ("2026-12-30" -> 2026-12-30T00:00:00Z). They must show the same
//    calendar day everywhere and never a time -> formatDateOnly (reads the UTC day).
//  - TIMESTAMPS (order date, invoice date, payments) are real moments in time
//    -> formatDateIST / formatDateTimeIST (read the IST day).
// Everything prints as "30 Dec 2026". Pure arithmetic, so it does not depend on
// the browser's locale or time zone.

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const IST_OFFSET_MS = (5 * 60 + 30) * 60 * 1000;

type DateInput = string | number | Date | null | undefined;

const toDate = (value: DateInput): Date | null => {
  if (value === null || value === undefined || value === '') return null;
  const d = value instanceof Date ? value : new Date(value);
  return isNaN(d.getTime()) ? null : d;
};

const fmt = (d: Date): string => `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;

// Date-only values: the stored UTC calendar day, no time, never shifts.
export const formatDateOnly = (value: DateInput, fallback = ''): string => {
  const d = toDate(value);
  return d ? fmt(d) : fallback;
};

// A moment in time, shown as its IST calendar day.
export const formatDateIST = (value: DateInput, fallback = ''): string => {
  const d = toDate(value);
  return d ? fmt(new Date(d.getTime() + IST_OFFSET_MS)) : fallback;
};

// A moment in time with the IST clock time, e.g. "30 Dec 2026, 02:30 PM".
export const formatDateTimeIST = (value: DateInput, fallback = ''): string => {
  const d = toDate(value);
  if (!d) return fallback;
  const ist = new Date(d.getTime() + IST_OFFSET_MS);
  const h = ist.getUTCHours();
  const hh = String(h % 12 === 0 ? 12 : h % 12).padStart(2, '0');
  const mm = String(ist.getUTCMinutes()).padStart(2, '0');
  return `${fmt(ist)}, ${hh}:${mm} ${h < 12 ? 'AM' : 'PM'}`;
};

// "YYYY-MM-DD" for an <input type="date">: the IST day of a timestamp.
export const istDateString = (value: DateInput): string => {
  const d = toDate(value);
  if (!d) return '';
  const ist = new Date(d.getTime() + IST_OFFSET_MS);
  return ist.toISOString().slice(0, 10);
};

// "YYYY-MM-DD" for an <input type="date">: the stored UTC day of a date-only value.
export const dateOnlyString = (value: DateInput): string => {
  const d = toDate(value);
  return d ? d.toISOString().slice(0, 10) : '';
};
