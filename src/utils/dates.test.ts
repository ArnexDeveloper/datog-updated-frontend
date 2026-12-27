import { formatDateOnly, formatDateIST, formatDateTimeIST, istDateString, dateOnlyString } from './dates';

// Stored delivery/trial dates are UTC midnight.
const stored = '2026-12-30T00:00:00.000Z';

test('date-only values never show a time and never shift', () => {
  expect(formatDateOnly(stored)).toBe('30 Dec 2026');
  expect(formatDateOnly(new Date(stored))).toBe('30 Dec 2026');
  expect(formatDateOnly('2026-12-30')).toBe('30 Dec 2026');
  expect(formatDateOnly(stored)).not.toMatch(/AM|PM|:/);
  expect(dateOnlyString(stored)).toBe('2026-12-30');
});

test('timestamps use the IST day', () => {
  // 00:10 IST on 28 Dec = 18:40 UTC on 27 Dec
  expect(formatDateIST('2026-12-27T18:40:00.000Z')).toBe('28 Dec 2026');
  expect(istDateString('2026-12-27T18:40:00.000Z')).toBe('2026-12-28');
  // 23:50 IST on 27 Dec = 18:20 UTC on 27 Dec
  expect(formatDateIST('2026-12-27T18:20:00.000Z')).toBe('27 Dec 2026');
});

test('date-time in IST', () => {
  expect(formatDateTimeIST('2026-12-30T00:00:00.000Z')).toBe('30 Dec 2026, 05:30 AM');
  expect(formatDateTimeIST('2026-12-30T09:00:00.000Z')).toBe('30 Dec 2026, 02:30 PM');
  expect(formatDateTimeIST('2026-12-30T18:30:00.000Z')).toBe('31 Dec 2026, 12:00 AM');
});

test('blank and invalid values', () => {
  expect(formatDateOnly(undefined)).toBe('');
  expect(formatDateOnly('nope', '-')).toBe('-');
  expect(formatDateIST(null, '-')).toBe('-');
});
