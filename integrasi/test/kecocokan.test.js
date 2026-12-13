import test from 'node:test';
import assert from 'node:assert/strict';
import { hitungKecocokan, bukaPadaJam, labelSkor } from '../src/kecocokan.js';
import { TEMPAT, SS, BP } from './helpers.js';

const dasar = { tempat: TEMPAT, walkability: SS, rute: BP, mode: 'motorcycle', arrivalTime: '08:00' };

test('bukaPadaJam: di dalam, di luar, lewat tengah malam, data kosong', () => {
  assert.equal(bukaPadaJam({ jam_buka: '06:30', jam_tutup: '15:00' }, '08:00'), true);
  assert.equal(bukaPadaJam({ jam_buka: '06:30', jam_tutup: '15:00' }, '16:00'), false);
  assert.equal(bukaPadaJam({ jam_buka: '18:00', jam_tutup: '02:00' }, '01:00'), true);
  assert.equal(bukaPadaJam({ jam_buka: '', jam_tutup: '' }, '08:00'), null);
});

test('labelSkor memetakan ambang 80/60/40', () => {
  assert.equal(labelSkor(80), 'Sangat cocok');
  assert.equal(labelSkor(79), 'Cocok');
  assert.equal(labelSkor(59), 'Perlu persiapan');
  assert.equal(labelSkor(39), 'Kurang cocok');
});

test('balita: tempat punya kursi bayi, hujan tipis dan AQI sedang mengurangi skor', () => {
  const r = hitungKecocokan({ ...dasar, persona: ['balita'] });
  assert.equal(r.per_persona[0].skor, 100 - 8 - 10); // AQI 74 (-8), hujan weatherMinutes 2 (-10)
});

test('kursi roda: tanpa akses dan 1 hambatan dilaporkan warga memberi penalti besar', () => {
  const r = hitungKecocokan({ ...dasar, persona: ['kursi_roda'] });
  // -25 tanpa akses, -10 satu hambatan, -5 walkability 56
  assert.equal(r.per_persona[0].skor, 60);
  assert.match(r.per_persona[0].alasan.join(' '), /StepSafe/);
});

test('skor rombongan = anggota paling rentan', () => {
  const r = hitungKecocokan({ ...dasar, persona: ['umum', 'kursi_roda'] });
  assert.equal(r.skor, 60);
  assert.equal(r.anggota_paling_rentan, 'kursi_roda');
});

test('tempat tutup pada jam tiba memotong 40 poin', () => {
  const r = hitungKecocokan({ ...dasar, arrivalTime: '23:00', persona: ['umum'] });
  assert.ok(r.skor <= 60);
});

test('tanpa data mitra skor tetap dihitung dari data katalog', () => {
  const r = hitungKecocokan({ ...dasar, walkability: null, rute: null, persona: ['balita'] });
  assert.equal(r.skor, 100);
});

test('skema fasilitas baru: fasilitas_khusus bertipe larik dikenali', () => {
  const baru = { ...TEMPAT, fasilitas: undefined, fasilitas_umum: ['parkir'], fasilitas_khusus: ['kursi_bayi', 'akses_kursi_roda', 'meja_rendah'] };
  const kr = hitungKecocokan({ ...dasar, tempat: baru, walkability: null, rute: null, persona: ['kursi_roda'] });
  assert.equal(kr.per_persona[0].skor, 100);
  const bl = hitungKecocokan({ ...dasar, tempat: baru, walkability: null, rute: null, persona: ['balita'] });
  assert.equal(bl.per_persona[0].skor, 100);
  const kosong = { ...TEMPAT, fasilitas: undefined, fasilitas_umum: [], fasilitas_khusus: [] };
  const tanpa = hitungKecocokan({ ...dasar, tempat: kosong, walkability: null, rute: null, persona: ['kursi_roda'] });
  assert.equal(tanpa.per_persona[0].skor, 75);
});
