import { pickSavedMeasurement } from './measurementProfile';

const m = (o: any) => ({ _id: Math.random().toString(), ...o });

test('upper garment never takes a lower profile of the same type', () => {
  const profiles = [
    m({ garmentType: 'other', bodyPart: 'lower', gender: 'male', waist: 30 }),   // e.g. Petticoat
    m({ garmentType: 'other', bodyPart: 'upper', gender: 'male', chest: 40 }),   // e.g. Pathani
  ];
  expect(pickSavedMeasurement(profiles, 'other', 'upper', 'male')?.chest).toBe(40);
  expect(pickSavedMeasurement(profiles, 'other', 'lower', 'male')?.waist).toBe(30);
});

test('returns null instead of the wrong body part', () => {
  const profiles = [m({ garmentType: 'other', bodyPart: 'lower', gender: 'male', waist: 30 })];
  expect(pickSavedMeasurement(profiles, 'other', 'upper', 'male')).toBeNull();
});

test('prefers same gender, then newest', () => {
  const profiles = [
    m({ garmentType: 'shirt', bodyPart: 'upper', gender: 'female', chest: 34, createdAt: '2026-01-02' }),
    m({ garmentType: 'shirt', bodyPart: 'upper', gender: 'male', chest: 38, createdAt: '2026-01-01' }),
    m({ garmentType: 'shirt', bodyPart: 'upper', gender: 'male', chest: 40, createdAt: '2026-02-01' }),
  ];
  expect(pickSavedMeasurement(profiles, 'shirt', 'upper', 'male')?.chest).toBe(40);
});

test('old profiles without a body part only match when the type is clearly that body part', () => {
  const old = [m({ garmentType: 'pant', waist: 32 }), m({ garmentType: 'shirt', chest: 40 })];
  expect(pickSavedMeasurement(old, 'pant', 'lower', 'male')?.waist).toBe(32);
  expect(pickSavedMeasurement(old, 'shirt', 'upper', 'male')?.chest).toBe(40);
  expect(pickSavedMeasurement(old, 'shirt', 'lower', 'male')).toBeNull();
});
