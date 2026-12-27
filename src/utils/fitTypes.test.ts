import { fitLabel, fitError, FIT_OPTIONS } from './fitTypes';

test('blank fit prints nothing', () => {
  expect(fitLabel('')).toBe('');
  expect(fitLabel(undefined)).toBe('');
  expect(fitLabel(null)).toBe('');
});
test('labels and other', () => {
  expect(fitLabel('slim')).toBe('Slim Fit');
  expect(fitLabel('loose')).toBe('Loose Fit');
  expect(fitLabel('other', ' Boxy ')).toBe('Boxy');
  expect(fitLabel('other')).toBe('');
  expect(fitLabel('custom')).toBe('Custom Fit');
});
test('other requires text', () => {
  expect(fitError('other', '  ', 'Shirt')).toMatch(/Shirt/);
  expect(fitError('other', 'Boxy')).toBeNull();
  expect(fitError('', '')).toBeNull();
  expect(FIT_OPTIONS.map(o => o.value)).toEqual(expect.arrayContaining(['slim', 'regular', 'loose', 'other']));
});
