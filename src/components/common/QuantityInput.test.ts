import { parseQuantity, quantityError } from './QuantityInput';

test('parseQuantity', () => {
  expect(parseQuantity('')).toBe(0);
  expect(parseQuantity('3')).toBe(3);
  expect(parseQuantity('12')).toBe(12);
  expect(parseQuantity('007')).toBe(7);
  expect(parseQuantity('0')).toBe(0);
  expect(parseQuantity('abc')).toBe(0);
});

test('quantityError', () => {
  expect(quantityError(0, 'Shirt')).toMatch(/Shirt/);
  expect(quantityError(1)).toBeNull();
  expect(quantityError(12)).toBeNull();
});
