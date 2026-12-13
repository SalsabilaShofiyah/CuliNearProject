import { kecocokan, mendukung, personaTempat, labelUmum, labelKhusus } from '../src/utils/fasilitas';

const tempat = { fasilitas_umum: ['musala', 'parkir'], fasilitas_khusus: ['kursi_bayi', 'ramp'] };

describe('fasilitas', () => {
  test('mendukung persona sesuai fasilitas khusus', () => {
    expect(mendukung(tempat, 'balita')).toBe(true);
    expect(mendukung(tempat, 'disabilitas')).toBe(true);
    expect(mendukung(tempat, 'lansia')).toBe(false);
    expect(mendukung(tempat, 'umum')).toBe(true);
  });
  test('personaTempat mengurutkan persona yang didukung', () => {
    expect(personaTempat(tempat)).toEqual(['balita', 'disabilitas']);
    expect(personaTempat({})).toEqual([]);
  });
  test('label fasilitas', () => {
    expect(labelUmum(tempat)).toEqual(['Musala', 'Parkir']);
    expect(labelKhusus(tempat, 'disabilitas')).toEqual(['Ramp']);
  });
});

describe('kecocokan', () => {
  test('tanpa kebutuhan khusus dianggap cocok penuh', () => {
    expect(kecocokan(tempat, [{ persona: 'umum' }])).toMatchObject({ total: 0, persen: 100 });
  });
  test('menghitung persona yang terpenuhi dan kurang', () => {
    const r = kecocokan(tempat, [{ persona: 'balita' }, { persona: 'lansia' }, { persona: 'lansia' }]);
    expect(r).toMatchObject({ cocok: 1, total: 2, persen: 50, terpenuhi: ['balita'], kurang: ['lansia'] });
  });
});
