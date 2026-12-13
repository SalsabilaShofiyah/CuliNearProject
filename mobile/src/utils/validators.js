export const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test((v || '').trim());

export function validateLogin({ email, password }) {
  const e = {};
  if (!isEmail(email)) e.email = 'Masukkan email yang valid.';
  if (!password) e.password = 'Kata sandi wajib diisi.';
  return e;
}

export function validateRegister({ email, password, confirm }) {
  const e = {};
  if (!isEmail(email)) e.email = 'Masukkan email yang valid.';
  if (!password || password.length < 8) e.password = 'Kata sandi minimal 8 karakter.';
  if (confirm !== password) e.confirm = 'Konfirmasi kata sandi tidak sama.';
  return e;
}

export function validateRombongan({ nama, anggota }) {
  const e = {};
  if (!nama || nama.trim().length < 3) e.nama = 'Nama rombongan minimal 3 karakter.';
  if (!anggota || anggota.length < 1) e.anggota = 'Tambahkan minimal satu anggota.';
  else if (anggota.some((a) => !a.nama || a.nama.trim().length < 2)) e.anggota = 'Nama setiap anggota minimal 2 karakter.';
  return e;
}

export function validateUlasan({ penulis, rating, komentar }) {
  const e = {};
  if (!penulis || penulis.trim().length < 2) e.penulis = 'Nama minimal 2 karakter.';
  if (!rating) e.rating = 'Pilih bintangnya dulu.';
  if ((komentar || '').length > 500) e.komentar = 'Komentar maksimal 500 karakter.';
  return e;
}

const isJam = (v) => /^([01]?\d|2[0-3])[.:][0-5]\d$/.test((v || '').trim());

export function validateTempat({ nama, kota, jenis, jamBuka, jamTutup, lat, lng, hidangan }) {
  const e = {};
  if (!nama || nama.trim().length < 3) e.nama = 'Nama tempat minimal 3 karakter.';
  if (!kota || kota.trim().length < 2) e.kota = 'Kota wajib diisi.';
  if (!jenis) e.jenis = 'Pilih salah satu kategori.';
  if (!isJam(jamBuka) || !isJam(jamTutup)) e.jam = 'Isi jam dengan format 10.00.';
  if (lat === '' || lng === '' || Number.isNaN(Number(lat)) || Number.isNaN(Number(lng))) e.lokasi = 'Lokasi belum diisi.';
  if ((hidangan || []).some((h) => (h.nama || h.harga) && (!h.nama || !String(h.harga).trim() || Number.isNaN(Number(h.harga))))) {
    e.hidangan = 'Lengkapi nama dan harga setiap hidangan.';
  }
  return e;
}

export const normalJam = (v) => {
  const [j, m] = String(v).trim().replace('.', ':').split(':');
  return `${String(j).padStart(2, '0')}:${m}`;
};
