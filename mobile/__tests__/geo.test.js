import { jarakKm, menitDariKm, labelMenit, menitKeTempat } from '../src/utils/geo';

describe('geo', () => {
  test('jarak titik yang sama nol', () => {
    expect(jarakKm({ lat: -6.9, lng: 107.6 }, { lat: -6.9, lng: 107.6 })).toBe(0);
  });
  test('jarak Bandung ke Jakarta sekitar 120 km', () => {
    const km = jarakKm({ lat: -6.9175, lng: 107.6191 }, { lat: -6.2088, lng: 106.8456 });
    expect(km).toBeGreaterThan(110);
    expect(km).toBeLessThan(130);
  });
  test('input tidak lengkap menghasilkan null', () => {
    expect(jarakKm(null, { lat: 1, lng: 1 })).toBeNull();
    expect(menitDariKm(null)).toBeNull();
    expect(menitKeTempat(null, {})).toBeNull();
  });
  test('menit minimal satu', () => {
    expect(menitDariKm(0)).toBe(1);
  });
  test('label menit', () => {
    expect(labelMenit(15)).toBe('15 menit');
    expect(labelMenit(60)).toBe('1 jam');
    expect(labelMenit(95)).toBe('1 jam 35 menit');
    expect(labelMenit(null)).toBe('');
  });
});
