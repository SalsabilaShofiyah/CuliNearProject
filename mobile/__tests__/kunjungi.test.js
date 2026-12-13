import { waktuWib, rencanaTiba, tibaJikaBerangkat, modeOtomatis, menitDariJam, statusBuka, tingkatJalan, catatanKondisi, jamDariIso, personaTampil, urlMaps, buatCache } from '../src/utils/kunjungi';

describe('kunjungi', () => {
  test('waktu WIB dari UTC', () => {
    const w = waktuWib(new Date('2026-12-09T17:30:00Z'));
    expect(w.tanggal).toBe('2026-12-10');
    expect(w.jam).toBe('00:30');
    expect(w.menit).toBe(30);
  });
  test('rencana tiba satu jam lagi', () => {
    expect(rencanaTiba(new Date('2026-12-09T05:10:00Z')).jam).toBe('13:10');
  });
  test('tiba jika berangkat sekarang', () => {
    expect(tibaJikaBerangkat(36, new Date('2026-12-09T05:00:00Z')).jam).toBe('12:36');
  });
  test('mode otomatis', () => {
    expect(modeOtomatis(0.8)).toBe('walk');
    expect(modeOtomatis(3)).toBe('motorcycle');
    expect(modeOtomatis(null)).toBe('motorcycle');
  });
  test('menit dari jam', () => {
    expect(menitDariJam('07:30')).toBe(450);
    expect(menitDariJam('')).toBeNull();
  });
  test('status buka biasa dan lewat tengah malam', () => {
    const t = { jam_buka: '08:00', jam_tutup: '20:00' };
    expect(statusBuka(t, 12 * 60)).toBe('buka');
    expect(statusBuka(t, 21 * 60)).toBe('tutup');
    const m = { jam_buka: '18:00', jam_tutup: '02:00' };
    expect(statusBuka(m, 23 * 60)).toBe('buka');
    expect(statusBuka(m, 10 * 60)).toBe('tutup');
    expect(statusBuka({}, 600)).toBeNull();
  });
  test('tingkat jalan', () => {
    expect(tingkatJalan(77)).toBe('baik');
    expect(tingkatJalan(50)).toBe('cukup');
    expect(tingkatJalan(10)).toBe('kurang');
    expect(tingkatJalan(null)).toBeNull();
  });
  test('catatan kondisi menyesuaikan persona', () => {
    const k = { walkability: 30, hambatan_disabilitas: 2, laporan_terverifikasi: 3, lingkungan: { rain_mm: 1, european_aqi: 90 } };
    expect(catatanKondisi(k, ['lansia']).length).toBe(4);
    expect(catatanKondisi(k, ['balita']).length).toBe(3);
    expect(catatanKondisi({ walkability: 80, hambatan_disabilitas: 0, laporan_terverifikasi: 0, lingkungan: {} }, []).length).toBe(1);
    expect(catatanKondisi(null, [])).toEqual([]);
  });
  test('jam dari ISO dan nama persona', () => {
    expect(jamDariIso('2026-12-10T11:38:00+07:00')).toBe('11:38');
    expect(jamDariIso(null)).toBeNull();
    expect(personaTampil('kursi_roda')).toBe('disabilitas');
    expect(personaTampil('lansia')).toBe('lansia');
  });
  test('url maps', () => {
    expect(urlMaps({ lat: 1, lng: 2 }, { lat: 3, lng: 4 }, 'walk')).toBe('https://www.google.com/maps/dir/?api=1&origin=3,4&destination=1,2&travelmode=walking');
    expect(urlMaps({ lat: 1, lng: 2 }, null, 'motorcycle')).toContain('two-wheeler');
  });
  test('cache kedaluwarsa', () => {
    let t = 0;
    const c = buatCache(1000, () => t);
    c.set('a', 1);
    expect(c.get('a')).toBe(1);
    t = 1500;
    expect(c.get('a')).toBeNull();
  });
});
