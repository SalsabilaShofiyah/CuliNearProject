# Laporan Pengujian Aplikasi CuliNear

Kelompok TheDeadliners (K02): Tiara Clianta Andiwi (18224078) dan Salsabila Shofiyah (18224088). Mata kuliah II3140 Pengembangan Aplikasi Web dan Mobile.

## 1. Lingkungan dan cara menjalankan

Pengujian unit memakai Jest dengan preset jest-expo dan React Native Testing Library. Semua pemanggilan jaringan dipalsukan (mock `fetch`), jadi tes berjalan tanpa server dan tanpa internet.

```bash
npm test
npm run test:coverage
```

## 2. Hasil pengujian unit

| Berkas tes | Yang diuji | Jumlah tes | Hasil |
|---|---|---|---|
| validators.test.js | Validasi form login, daftar, rombongan, ulasan | 16 | Lulus |
| constants.test.js | formatRupiah, personaLabel, konstanta persona | 11 | Lulus |
| ApiService.test.js | Pemanggilan API, filter, token Bearer, pemetaan error, timeout | 19 | Lulus |
| components.test.js | Button, Field, ScreenState, TempatCard | 8 | Lulus |
| Total | | 54 | 54 lulus, 0 gagal |

Cakupan kode pada modul yang diuji:

| Modul | Statement | Branch | Function |
|---|---|---|---|
| utils/validators.js | 97% | 97% | 100% |
| utils/constants.js | 100% | 100% | 100% |
| services/ApiService.js | 94% | 91% | 89% |
| components/TempatCard.js | 100% | 50% | 100% |
| components/UI.js | 61% | 63% | 57% |

## 3. Pengujian fungsional (manual pada aplikasi)

Dijalankan pada perangkat nyata (iPad dengan Expo Go) terhadap API `https://thedeadliners.stei.site/api`.

| No | Skenario | Langkah | Hasil yang diharapkan | Hasil |
|---|---|---|---|---|
| F1 | Daftar akun | Isi email, sandi 8 karakter atau lebih, konfirmasi, tekan Daftar | Akun terbuat dan pengguna masuk | Sesuai |
| F2 | Daftar dengan sandi pendek | Isi sandi kurang dari 8 karakter | Pesan error di bawah kolom, tidak ada request | Sesuai |
| F3 | Login salah | Masukkan sandi keliru | Pesan "Email atau kata sandi salah." | Sesuai |
| F4 | Login benar | Masukkan akun yang terdaftar | Masuk ke tab Jelajah | Sesuai |
| F5 | Sesi tersimpan | Tutup lalu buka aplikasi | Tetap masuk tanpa login ulang | Sesuai |
| F6 | Jelajah tempat | Buka tab Jelajah | Daftar kartu tempat tampil | Sesuai |
| F7 | Cari tempat | Ketik kata kunci | Daftar tersaring | Sesuai |
| F8 | Filter jenis | Pilih chip Tradisional | Hanya tempat Tradisional tampil | Sesuai |
| F9 | Detail tempat | Tekan kartu | Cerita, hidangan, ulasan tampil | Sesuai |
| F10 | Tulis ulasan | Isi nama, persona, rating, komentar, kirim | Ulasan muncul di detail | Sesuai |
| F11 | Ulasan tanpa rating | Kirim tanpa rating | Pesan "Pilih rating 1 sampai 5." | Sesuai |
| F12 | Buat rombongan | Isi nama, kota, tambah anggota dan persona | Rombongan tampil di tab Rombongan | Sesuai |
| F13 | Server mati | Matikan API lalu buka Jelajah | Pesan error dan tombol Coba lagi, tidak crash | Perlu diuji ulang sebelum video |
| F14 | Keluar | Tekan Keluar di Profil | Kembali ke Login, token terhapus | Sesuai |
| F15 | Rencana Kunjungan | Buka detail tempat, tekan Kunjungi, izinkan lokasi | Kartu kecocokan, perjalanan (BerangkatPas), dan kondisi jalan (StepSafe) tampil | Sesuai |

Catatan: kolom Hasil diisi sesuai pengujian yang sudah Salsabila lakukan di iPad. Ubah bila ada yang berbeda saat pengujian ulang.
