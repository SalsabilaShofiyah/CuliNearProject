jest.mock('expo-file-system/legacy', () => ({
  uploadAsync: jest.fn(),
  FileSystemUploadType: { MULTIPART: 1 },
  FileSystemSessionType: { FOREGROUND: 1 },
}));

const BASE = 'https://contoh.test/api';
let api;

const jsonRes = (status, body) => ({
  status,
  ok: status >= 200 && status < 300,
  json: async () => body,
});

beforeEach(() => {
  jest.resetModules();
  process.env.EXPO_PUBLIC_API_URL = BASE + '/';
  global.fetch = jest.fn();
  api = require('../src/services/ApiService');
});

describe('getTempat', () => {
  test('memanggil /tempat dan mengembalikan items', async () => {
    fetch.mockResolvedValue(jsonRes(200, { items: [{ id: '1', nama: 'Soto' }] }));
    const r = await api.getTempat();
    expect(r).toEqual([{ id: '1', nama: 'Soto' }]);
    const url = fetch.mock.calls[0][0];
    expect(url.startsWith(`${BASE}/tempat?`)).toBe(true);
    expect(url).toContain('perPage=100');
  });

  test('menyusun filter pencarian dan jenis', async () => {
    fetch.mockResolvedValue(jsonRes(200, { items: [] }));
    await api.getTempat({ q: 'bandung', jenis: 'Tradisional' });
    const url = decodeURIComponent(fetch.mock.calls[0][0]);
    expect(url).toContain("nama~'bandung'");
    expect(url).toContain("jenis='Tradisional'");
  });

  test('tanda kutip pada pencarian di-escape', async () => {
    fetch.mockResolvedValue(jsonRes(200, { items: [] }));
    await api.getTempat({ q: "o'brien" });
    expect(decodeURIComponent(fetch.mock.calls[0][0])).toContain("o\\'brien");
  });
});

describe('penanganan error', () => {
  test('404 menjadi pesan data tidak ditemukan', async () => {
    fetch.mockResolvedValue(jsonRes(404, {}));
    await expect(api.getTempatById('x')).rejects.toMatchObject({ status: 404, message: 'Data tidak ditemukan.' });
  });
  test('500 menjadi pesan server bermasalah', async () => {
    fetch.mockResolvedValue(jsonRes(500, {}));
    await expect(api.getTempatById('x')).rejects.toMatchObject({ status: 500 });
  });
  test('401 menjadi pesan sesi berakhir', async () => {
    fetch.mockResolvedValue(jsonRes(401, {}));
    await expect(api.getRombongan()).rejects.toMatchObject({ status: 401 });
  });
  test('gagal jaringan menjadi pesan koneksi', async () => {
    fetch.mockRejectedValue(new TypeError('Network request failed'));
    await expect(api.getTempat()).rejects.toMatchObject({ status: 0, message: expect.stringMatching(/koneksi/) });
  });
  test('timeout (AbortError) menjadi pesan terlalu lama', async () => {
    const err = new Error('abort'); err.name = 'AbortError';
    fetch.mockRejectedValue(err);
    await expect(api.getTempat()).rejects.toMatchObject({ message: expect.stringMatching(/terlalu lama/) });
  });
  test('galat validasi PocketBase dipetakan ke fields', async () => {
    fetch.mockResolvedValue(jsonRes(400, { data: { komentar: { message: 'Terlalu panjang' } } }));
    await expect(api.postUlasan({})).rejects.toMatchObject({ status: 400, fields: { komentar: 'Terlalu panjang' }, message: 'Terlalu panjang' });
  });
});

describe('login dan register', () => {
  test('login mengirim identity yang sudah di-trim', async () => {
    fetch.mockResolvedValue(jsonRes(200, { token: 't', record: { id: 'u' } }));
    await api.login({ email: '  a@b.com ', password: 'rahasia123' });
    const [url, opt] = fetch.mock.calls[0];
    expect(url).toBe(`${BASE}/auth/auth-with-password`);
    expect(opt.method).toBe('POST');
    expect(JSON.parse(opt.body)).toEqual({ identity: 'a@b.com', password: 'rahasia123' });
  });
  test('login salah menghasilkan pesan khusus', async () => {
    fetch.mockResolvedValue(jsonRes(400, { message: 'Failed to authenticate.' }));
    await expect(api.login({ email: 'a@b.com', password: 'x' })).rejects.toMatchObject({ message: 'Email atau kata sandi salah.' });
  });
  test('register dengan email terpakai menghasilkan pesan khusus', async () => {
    fetch.mockResolvedValue(jsonRes(400, { data: { email: { message: 'sudah ada' } } }));
    await expect(api.register({ email: 'a@b.com', password: 'abcdefgh', confirm: 'abcdefgh' }))
      .rejects.toMatchObject({ message: 'Email sudah dipakai atau tidak valid.' });
  });
  test('register mengirim passwordConfirm', async () => {
    fetch.mockResolvedValue(jsonRes(200, { id: 'u' }));
    await api.register({ email: 'a@b.com', password: 'abcdefgh', confirm: 'abcdefgh' });
    expect(JSON.parse(fetch.mock.calls[0][1].body)).toMatchObject({ passwordConfirm: 'abcdefgh' });
  });
});

describe('token Bearer', () => {
  test('endpoint yang butuh login menyertakan Authorization', async () => {
    fetch.mockResolvedValue(jsonRes(200, { items: [] }));
    api.setToken('abc123');
    await api.getRombongan();
    expect(fetch.mock.calls[0][1].headers.Authorization).toBe('Bearer abc123');
  });
  test('endpoint publik tidak mengirim Authorization', async () => {
    fetch.mockResolvedValue(jsonRes(200, { items: [] }));
    api.setToken('abc123');
    await api.getTempat();
    expect(fetch.mock.calls[0][1].headers.Authorization).toBeUndefined();
  });
  test('createRombongan dan addAnggota memakai POST dengan token', async () => {
    fetch.mockResolvedValue(jsonRes(200, { id: 'r1' }));
    api.setToken('tok');
    await api.createRombongan({ nama: 'Kel', pemilik: 'u' });
    await api.addAnggota({ rombongan: 'r1', nama: 'Budi', persona: 'lansia' });
    expect(fetch.mock.calls[0][0]).toBe(`${BASE}/rombongan`);
    expect(fetch.mock.calls[1][0]).toBe(`${BASE}/anggota`);
    fetch.mock.calls.forEach((c) => {
      expect(c[1].method).toBe('POST');
      expect(c[1].headers.Authorization).toBe('Bearer tok');
    });
  });
});

describe('ulasan dan hidangan', () => {
  test('getUlasan memfilter berdasarkan tempat_id', async () => {
    fetch.mockResolvedValue(jsonRes(200, { items: [{ id: 'u1' }] }));
    const r = await api.getUlasan('abc');
    expect(r).toHaveLength(1);
    expect(decodeURIComponent(fetch.mock.calls[0][0])).toContain("tempat_id='abc'");
  });
  test('getHidangan memfilter berdasarkan tempat', async () => {
    fetch.mockResolvedValue(jsonRes(200, { items: [] }));
    await api.getHidangan('abc');
    expect(decodeURIComponent(fetch.mock.calls[0][0])).toContain("tempat='abc'");
  });
  test('respons 204 menghasilkan null', async () => {
    fetch.mockResolvedValue({ status: 204, ok: true });
    await expect(api.postUlasan({ a: 1 })).resolves.toBeNull();
  });
});

describe('unggah foto stempel', () => {
  let uploadAsync;
  beforeEach(() => { uploadAsync = require('expo-file-system/legacy').uploadAsync; });
  const fields = { user: 'u1', tempat_id: 'abc', tempat_nama: 'Soto' };

  test('mengirim multipart dengan token dan kolom foto', async () => {
    uploadAsync.mockResolvedValue({ status: 200, body: '{"id":"s1"}' });
    api.setToken('tok');
    const r = await api.addStempel({ uri: 'file:///f.jpg', fields });
    expect(r).toEqual({ id: 's1' });
    const [url, uri, opt] = uploadAsync.mock.calls[0];
    expect(url.endsWith('/stempel')).toBe(true);
    expect(uri).toBe('file:///f.jpg');
    expect(opt).toMatchObject({ fieldName: 'foto', parameters: fields });
    expect(opt.headers.Authorization).toBe('Bearer tok');
  });

  test('kegagalan native menampilkan keterangan teknis', async () => {
    uploadAsync.mockRejectedValue(new Error('The file does not exist'));
    await expect(api.addStempel({ uri: 'x', fields })).rejects.toMatchObject({ message: expect.stringContaining('The file does not exist') });
  });

  test('status 400 dipetakan ke pesan kolom', async () => {
    uploadAsync.mockResolvedValue({ status: 400, body: '{"data":{"foto":{"message":"Foto wajib."}}}' });
    await expect(api.addStempel({ uri: 'x', fields })).rejects.toMatchObject({ message: 'Foto wajib.', status: 400 });
  });
});

describe('getRencana', () => {
  test('memanggil rencana kunjungan dengan query lengkap dan token', async () => {
    fetch.mockResolvedValue(jsonRes(200, { keyakinan: 'penuh' }));
    api.setToken('tok123');
    const r = await api.getRencana({ tempatId: 'abc', origin: { lat: -6.9, lng: 107.6 }, tanggal: '2026-12-10', jam: '13:30', mode: 'walk', persona: ['lansia', 'disabilitas'] });
    expect(r).toEqual({ keyakinan: 'penuh' });
    const [url, opt] = fetch.mock.calls[0];
    expect(url.startsWith(`${BASE}/integrasi/v1/rencana?`)).toBe(true);
    expect(url).toContain('tempat_id=abc');
    expect(url).toContain('origin_lat=-6.9');
    expect(url).toContain('arrival_time=13%3A30');
    expect(url).toContain('persona=lansia%2Cdisabilitas');
    expect(opt.headers.Authorization).toBe('Bearer tok123');
  });
  test('persona kosong jadi umum', async () => {
    fetch.mockResolvedValue(jsonRes(200, {}));
    await api.getRencana({ tempatId: 'x', origin: { lat: 1, lng: 2 }, tanggal: '2026-12-10', jam: '10:00', mode: 'car', persona: [] });
    expect(fetch.mock.calls[0][0]).toContain('persona=umum');
  });
});
