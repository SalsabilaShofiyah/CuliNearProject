# CuliNear: Aplikasi Mobile

Aplikasi React Native (Expo) untuk CuliNear, platform rekomendasi tempat makan dan rute kuliner dengan ulasan berlabel persona. Kelompok TheDeadliners (K02): Tiara Clianta Andiwi (18224078) dan Salsabila Shofiyah (18224088).

## Layar dan navigasi

Stack navigator memuat Login, Main (bottom tab), Detail, Tulis Ulasan, Buat Rombongan, Ubah Profil, Pengaturan, Kebijakan Data, Daftarkan Tempat, dan Tempat Saya. Bottom tab pengguna memuat Jelajah, Favorit, Rombongan, Paspor, dan Profil. Akun admin melihat tab Pengajuan, Tempat, dan Profil.

| Layar | Isi | Endpoint |
|---|---|---|
| Login/Daftar | Form dengan validasi, semua akun setara | `/auth/auth-with-password`, `/auth/records` |
| Jelajah | Cari tempat, kategori Tradisional, Legendaris, Viral, ikon persona, urut terdekat | `GET /tempat` |
| Detail | Jarak dari posisi, jam, hidangan, fasilitas, cerita, ulasan, favorit | `GET /tempat/{id}`, `/hidangan`, `/ulasan` |
| Tulis Ulasan | Bintang yang bisa ditekan, persona, komentar | `POST /ulasan` |
| Favorit | Tempat favorit dengan hati merah | `GET/POST/DELETE /favorit` |
| Rombongan | Rombongan, anggota, dan pencarian tempat yang cocok | `GET /rombongan`, `/anggota` |
| Paspor | Peta perjalanan dan stempel dengan foto bukti | `GET/POST /stempel` |
| Profil | Avatar beraksesori, ubah profil, pengaturan, tempat saya | `GET /saya`, `PATCH /auth/records/{id}` |
| Daftarkan Tempat | Pemilik mengajukan tempat dan hidangan, menunggu persetujuan admin | `/kelola/tempat`, `/kelola/hidangan` |
| Pengajuan dan Tempat (admin) | Setujui atau tolak pengajuan, kelola semua tempat | `/kelola/tempat` |

Semua pemanggilan API ada di `src/services/ApiService.js`. Aplikasi menampilkan loading, pesan error dengan tombol coba lagi, dan keadaan data kosong tanpa crash.

## Menjalankan

```bash
npm install
cp .env.example .env
npx expo start -c
```

Pindai kode QR dengan Expo Go. HP dan laptop harus satu jaringan.

## Akun demo

Buat lewat layar Daftar, atau `POST /api/auth/records`. Data tempat pada API adalah data uji.
