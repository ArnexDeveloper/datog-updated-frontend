import { cleanSpec, hasSpec, MAX_SPEC_BUTTONS, MAX_SPEC_LENGTH } from './SpecTypeInput';

test('cleanSpec trims, collapses spaces and caps length', () => {
  expect(cleanSpec('  Double   stitch ')).toBe('Double stitch');
  expect(cleanSpec('   ')).toBe('');
  expect(cleanSpec('x'.repeat(100))).toHaveLength(MAX_SPEC_LENGTH);
});

test('hasSpec is case-insensitive', () => {
  expect(hasSpec(['Patch'], 'patch')).toBe(true);
  expect(hasSpec(['Patch'], 'Flap')).toBe(false);
});

test('max buttons is 6', () => expect(MAX_SPEC_BUTTONS).toBe(6));
