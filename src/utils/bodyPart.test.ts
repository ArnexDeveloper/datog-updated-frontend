import { classifyBodyPart, setCatalogBodyParts } from './bodyPart';

afterEach(() => setCatalogBodyParts({}));

test('catalog lower types classify as lower even without the catalog loaded', () => {
  ['Trouser', 'Pant Pajama', 'Shalwar', 'Dhoti', 'Harem / Skinny', 'Petticoat', 'Skirt', 'Gharara / Sharara', 'Cargo / Jeans']
    .forEach(n => expect(classifyBodyPart(n)).toBe('lower'));
});

test('legacy package option names and type ids classify as lower', () => {
  ['Trousers', 'Pajamas', 'Shalwars', 'Arhems', 'Petticoats', 'Skirts', 'Garara', 'Sharara', 'Churidar',
    'pant', 'pajama', 'pajamas', 'trousers', 'paticoats', 'salwar'].forEach(n => expect(classifyBodyPart(n)).toBe('lower'));
});

test('upper garments classify as upper', () => {
  ['Shirt', 'Kurta', 'Pathani', 'Sherwani', 'Blazer', 'Waistcoat', 'Shrug', 'Jacket', 'Saree', 'Frock']
    .forEach(n => expect(classifyBodyPart(n)).toBe('upper'));
});

test('catalog map wins over the built-in names', () => {
  setCatalogBodyParts({ 'Custom Bottom': 'lower', Shirt: 'upper' });
  expect(classifyBodyPart('Custom Bottom')).toBe('lower');
});
