import { formatRupiah, personaLabel, PERSONA, JENIS, STATUS_LABEL, jamLabel, tebakGambar } from '../src/utils/constants';

describe('formatRupiah', () => {
  test.each([
    [0, 'Rp 0'],
    [500, 'Rp 500'],
    [15000, 'Rp 15.000'],
    [1250000, 'Rp 1.250.000'],
    ['25000', 'Rp 25.000'],
    [12499.6, 'Rp 12.500'],
    [undefined, 'Rp 0'],
    ['abc', 'Rp 0'],
  ])('formatRupiah(%p) = %s', (input, expected) => {
    expect(formatRupiah(input)).toBe(expected);
  });
});

describe('personaLabel', () => {
  test('memetakan nilai ke label', () => {
    expect(personaLabel('disabilitas')).toBe('Disabilitas');
    expect(personaLabel('balita')).toBe('Anak');
  });
  test('nilai tak dikenal dikembalikan apa adanya', () => {
    expect(personaLabel('lain')).toBe('lain');
  });
});

describe('konstanta', () => {
  test('persona dan jenis lengkap', () => {
    expect(PERSONA).toHaveLength(4);
    expect(JENIS).toEqual(['Tradisional', 'Legendaris', 'Viral']);
  });
});

describe('jamLabel', () => {
  test('menulis rentang tanpa kata buka', () => {
    expect(jamLabel('10:00', '22:00')).toBe('10.00-22.00');
  });
});

describe('STATUS_LABEL', () => {
  test('memetakan status kurasi', () => {
    expect(STATUS_LABEL.menunggu).toBe('Menunggu');
    expect(STATUS_LABEL.disetujui).toBe('Disetujui');
  });
});

describe('tebakGambar', () => {
  test('mengembalikan kunci gambar berupa teks', () => {
    expect(typeof tebakGambar('Es teh manis')).toBe('string');
  });
});
