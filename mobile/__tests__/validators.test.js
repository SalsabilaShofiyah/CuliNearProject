import { isEmail, validateLogin, validateRegister, validateRombongan, validateUlasan } from '../src/utils/validators';

describe('isEmail', () => {
  test('menerima email yang valid', () => {
    expect(isEmail('salsa@itb.ac.id')).toBe(true);
    expect(isEmail('  a@b.co  ')).toBe(true);
  });
  test('menolak email yang tidak valid', () => {
    ['', 'salsa', 'salsa@', '@itb.ac.id', 'a b@c.com', null, undefined].forEach((v) => {
      expect(isEmail(v)).toBe(false);
    });
  });
});

describe('validateLogin', () => {
  test('tanpa error bila email dan sandi benar', () => {
    expect(validateLogin({ email: 'a@b.com', password: 'x' })).toEqual({});
  });
  test('error pada email dan sandi kosong', () => {
    const e = validateLogin({ email: 'salah', password: '' });
    expect(e.email).toBe('Masukkan email yang valid.');
    expect(e.password).toBe('Kata sandi wajib diisi.');
  });
});

describe('validateRegister', () => {
  const ok = { email: 'a@b.com', password: 'abcdefgh', confirm: 'abcdefgh' };
  test('data benar lolos', () => expect(validateRegister(ok)).toEqual({}));
  test('sandi kurang dari 8 karakter ditolak', () => {
    expect(validateRegister({ ...ok, password: 'abc', confirm: 'abc' }).password).toMatch(/minimal 8/);
  });
  test('sandi tepat 8 karakter diterima', () => {
    expect(validateRegister({ ...ok, password: '12345678', confirm: '12345678' }).password).toBeUndefined();
  });
  test('konfirmasi berbeda ditolak', () => {
    expect(validateRegister({ ...ok, confirm: 'lain' }).confirm).toMatch(/tidak sama/);
  });
});

describe('validateRombongan', () => {
  test('data benar lolos', () => {
    expect(validateRombongan({ nama: 'Keluarga', anggota: [{ nama: 'Budi' }] })).toEqual({});
  });
  test('nama terlalu pendek', () => {
    expect(validateRombongan({ nama: 'ab', anggota: [{ nama: 'Budi' }] }).nama).toBeDefined();
  });
  test('anggota kosong', () => {
    expect(validateRombongan({ nama: 'Keluarga', anggota: [] }).anggota).toMatch(/minimal satu/);
  });
  test('nama anggota terlalu pendek', () => {
    expect(validateRombongan({ nama: 'Keluarga', anggota: [{ nama: 'B' }] }).anggota).toMatch(/minimal 2/);
  });
});

describe('validateUlasan', () => {
  test('data benar lolos', () => {
    expect(validateUlasan({ penulis: 'Sari', rating: 4, komentar: 'enak' })).toEqual({});
  });
  test('rating wajib dipilih', () => {
    expect(validateUlasan({ penulis: 'Sari', rating: 0, komentar: '' }).rating).toBeDefined();
  });
  test('komentar 500 karakter diterima, 501 ditolak', () => {
    expect(validateUlasan({ penulis: 'Sari', rating: 5, komentar: 'a'.repeat(500) }).komentar).toBeUndefined();
    expect(validateUlasan({ penulis: 'Sari', rating: 5, komentar: 'a'.repeat(501) }).komentar).toBeDefined();
  });
  test('nama penulis terlalu pendek', () => {
    expect(validateUlasan({ penulis: 'S', rating: 5 }).penulis).toBeDefined();
  });
});

describe('validateTempat', () => {
  const { validateTempat, normalJam } = require('../src/utils/validators');
  const ok = { nama: 'Soto Pak Eko', kota: 'Bandung', jenis: 'Viral', jamBuka: '10.00', jamTutup: '22.00', lat: '-6.9', lng: '107.6', hidangan: [{ nama: '', harga: '' }] };
  test('data lengkap lolos', () => {
    expect(validateTempat(ok)).toEqual({});
  });
  test('data kosong menghasilkan error', () => {
    const e = validateTempat({ ...ok, nama: '', kota: '', jenis: '', jamBuka: '', lat: '' });
    expect(Object.keys(e).sort()).toEqual(['jam', 'jenis', 'kota', 'lokasi', 'nama']);
  });
  test('hidangan setengah terisi ditolak', () => {
    expect(validateTempat({ ...ok, hidangan: [{ nama: 'Soto', harga: '' }] }).hidangan).toBeTruthy();
  });
  test('normalJam menyeragamkan format', () => {
    expect(normalJam('9.30')).toBe('09:30');
    expect(normalJam('10:00')).toBe('10:00');
  });
});
