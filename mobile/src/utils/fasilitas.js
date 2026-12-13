import { FASILITAS_KHUSUS, FASILITAS_UMUM, PERSONA_KHUSUS, labelOf } from './constants';

export const khususDari = (tempat) => (Array.isArray(tempat && tempat.fasilitas_khusus) ? tempat.fasilitas_khusus : []);
export const umumDari = (tempat) => (Array.isArray(tempat && tempat.fasilitas_umum) ? tempat.fasilitas_umum : []);

export const mendukung = (tempat, persona) => {
  if (persona === 'umum') return true;
  const daftar = (FASILITAS_KHUSUS[persona] || []).map((f) => f.value);
  return khususDari(tempat).some((v) => daftar.includes(v));
};

export const personaTempat = (tempat) => PERSONA_KHUSUS.filter((p) => mendukung(tempat, p.value)).map((p) => p.value);

export const labelUmum = (tempat) => umumDari(tempat).map((v) => labelOf(FASILITAS_UMUM, v));

export const labelKhusus = (tempat, persona) => {
  const dipilih = khususDari(tempat);
  return (FASILITAS_KHUSUS[persona] || []).filter((f) => dipilih.includes(f.value)).map((f) => f.label);
};

export function kecocokan(tempat, anggota) {
  const kebutuhan = [...new Set((anggota || []).map((a) => a.persona).filter((p) => p && p !== 'umum'))];
  if (!kebutuhan.length) return { cocok: 0, total: 0, persen: 100, terpenuhi: [], kurang: [] };
  const terpenuhi = kebutuhan.filter((p) => mendukung(tempat, p));
  const kurang = kebutuhan.filter((p) => !terpenuhi.includes(p));
  return { cocok: terpenuhi.length, total: kebutuhan.length, persen: Math.round((terpenuhi.length / kebutuhan.length) * 100), terpenuhi, kurang };
}
