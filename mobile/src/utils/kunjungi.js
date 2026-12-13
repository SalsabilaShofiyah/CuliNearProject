export const MODE = [
  { value: 'walk', label: 'Jalan kaki', icon: 'walk' },
  { value: 'motorcycle', label: 'Motor', icon: 'moped' },
  { value: 'car', label: 'Mobil', icon: 'car' },
];

const dua = (n) => String(n).padStart(2, '0');

export function waktuWib(d = new Date()) {
  const w = new Date(d.getTime() + 7 * 3600 * 1000);
  return {
    tanggal: `${w.getUTCFullYear()}-${dua(w.getUTCMonth() + 1)}-${dua(w.getUTCDate())}`,
    jam: `${dua(w.getUTCHours())}:${dua(w.getUTCMinutes())}`,
    menit: w.getUTCHours() * 60 + w.getUTCMinutes(),
  };
}

export const rencanaTiba = (sekarang = new Date()) => waktuWib(new Date(sekarang.getTime() + 60 * 60000));

export const tibaJikaBerangkat = (menitPerjalanan, sekarang = new Date()) => waktuWib(new Date(sekarang.getTime() + menitPerjalanan * 60000));

export const modeOtomatis = (km) => (km !== null && km !== undefined && km <= 1.5 ? 'walk' : 'motorcycle');

export function menitDariJam(s) {
  const m = /^(\d{1,2}):(\d{2})/.exec(s || '');
  return m ? Number(m[1]) * 60 + Number(m[2]) : null;
}

export function statusBuka(tempat, menitTiba) {
  const buka = menitDariJam(tempat && tempat.jam_buka);
  const tutup = menitDariJam(tempat && tempat.jam_tutup);
  if (buka === null || tutup === null || menitTiba === null || menitTiba === undefined) return null;
  if (buka === tutup) return 'buka';
  const dalam = tutup > buka ? menitTiba >= buka && menitTiba < tutup : menitTiba >= buka || menitTiba < tutup;
  return dalam ? 'buka' : 'tutup';
}

export function tingkatJalan(skor) {
  if (typeof skor !== 'number') return null;
  if (skor >= 60) return 'baik';
  if (skor >= 40) return 'cukup';
  return 'kurang';
}

export function catatanKondisi(k, personas = []) {
  if (!k) return [];
  const rentan = personas.includes('lansia') || personas.includes('disabilitas');
  const out = [];
  const hambatan = k.hambatan_disabilitas || 0;
  if (hambatan > 0) out.push(`${hambatan} hambatan akses disabilitas dilaporkan di sekitar tempat ini.`);
  if (rentan && typeof k.walkability === 'number' && k.walkability < 40) out.push('Jalan kaki kurang disarankan untuk rombonganmu. Pertimbangkan motor atau mobil.');
  const env = k.lingkungan || {};
  if (typeof env.rain_mm === 'number' && env.rain_mm > 0) out.push('Sedang ada hujan di sekitar tempat.');
  if (typeof env.european_aqi === 'number' && env.european_aqi >= 80) out.push('Kualitas udara kurang baik.');
  if (!k.laporan_terverifikasi) out.push('Belum ada laporan trotoar di area ini, skor hanya mencerminkan cuaca dan udara.');
  return out;
}

export const jamDariIso = (s) => {
  const m = /T(\d{2}:\d{2})/.exec(s || '');
  return m ? m[1] : null;
};

export const personaTampil = (p) => (p === 'kursi_roda' ? 'disabilitas' : p);

export const urlMaps = (tujuan, asal, mode) => {
  const tm = { walk: 'walking', motorcycle: 'two-wheeler', car: 'driving' }[mode] || 'driving';
  const o = asal ? `&origin=${asal.lat},${asal.lng}` : '';
  return `https://www.google.com/maps/dir/?api=1${o}&destination=${tujuan.lat},${tujuan.lng}&travelmode=${tm}`;
};

export function buatCache(ttlMs, sekarang = () => Date.now()) {
  const isi = new Map();
  return {
    get(k) {
      const e = isi.get(k);
      if (!e) return null;
      if (sekarang() - e.t > ttlMs) { isi.delete(k); return null; }
      return e.v;
    },
    set(k, v) { isi.set(k, { v, t: sekarang() }); },
  };
}
