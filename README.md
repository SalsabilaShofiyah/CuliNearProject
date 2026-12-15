# CuliNear

Tugas Besar II3160 Teknologi Sistem Terintegrasi x II3140 Pengembangan Aplikasi Web dan Mobile, kelompok K02 The Deadliners, Sekolah Teknik Elektro dan Informatika, Institut Teknologi Bandung.

CuliNear adalah aplikasi rekomendasi tempat makan untuk wisatawan. Setiap ulasan diberi label persona (balita, lansia, pengguna kursi roda), lalu sistem menghitung Skor Kecocokan Rombongan agar pengguna tahu apakah sebuah tempat cocok untuk semua anggota rombongannya. Fitur Rencana Kunjungan menggabungkan data tempat dari CuliNear dengan jam berangkat dari BerangkatPas dan kondisi jalan dari StepSafe, dua layanan milik kelompok lain.

- URL API: https://thedeadliners.stei.site/api
- Dokumentasi API: https://thedeadliners.stei.site/api/docs
- Teknologi: PocketBase, Nginx, Docker Compose, Cloudflare Tunnel, Node.js (Express), React Native (Expo)

## Cara Menjalankan

Butuh Docker dan Node.js 22 atau lebih baru.

1. Clone repository lalu masuk ke foldernya.

    ```bash
    git clone https://github.com/SalsabilaShofiyah/CuliNearProject.git
    cd CuliNearProject
    ```

2. Siapkan berkas konfigurasi, lalu isi nilainya di `.env`.

    ```bash
    cp .env.example .env
    cp gateway/apikeys.conf.example gateway/apikeys.conf
    ```

3. Jalankan seluruh layanan backend.

    ```bash
    docker compose --profile quick up -d --build
    curl http://localhost:8080/api/health
    ```

    Respons yang benar adalah `{"gateway":"ok"}`. Profil `quick` membuat URL sementara tanpa token. Untuk alamat tetap, isi `TUNNEL_TOKEN` di `.env` dan pakai `--profile tunnel`.

4. Jalankan aplikasi mobile.

    ```bash
    cd mobile
    cp .env.example .env
    npm install
    npm start
    ```

    Pindai kode QR dengan Expo Go. Ubah `EXPO_PUBLIC_API_URL` di `mobile/.env` kalau API dijalankan di alamat lain.

5. Jalankan pengujian.

    ```bash
    cd integrasi && npm install && npm test
    cd ../mobile && npm test
    ```

## Struktur Repository

| Folder | Isi |
| --- | --- |
| `gateway/` | Nginx sebagai pintu masuk API, halaman dokumentasi, dan pembatas laju |
| `pocketbase/` | Tiga service PocketBase (katalog, akun, ulasan) beserta migrasi |
| `integrasi/` | Layanan Rencana Kunjungan yang memanggil BerangkatPas dan StepSafe |
| `mobile/` | Aplikasi React Native (Expo) |
| `openapi.yaml`, `postman/`, `api.http` | Kontrak dan alat uji API |

## Layanan Integrasi (Rencana Kunjungan)

Layanan di folder `integrasi/` menggabungkan data tempat CuliNear dengan **BerangkatPas** (jam berangkat dan cuaca) dan **StepSafe** (kondisi trotoar dan kualitas udara) untuk menghitung Skor Kecocokan Rombongan per persona. Kunci kedua mitra hanya ada di `.env` server.

| Method | Path | Auth | Fungsi |
| --- | --- | --- | --- |
| GET | `/api/integrasi/v1/rencana` | Bearer JWT CuliNear | Rencana kunjungan dan skor kecocokan |
| GET | `/api/integrasi/v1/status` | Tidak | Status BerangkatPas, StepSafe, dan CuliNear |
| GET | `/api/integrasi/health` | Tidak | Cek hidup layanan integrasi |

Daftar lengkap seluruh endpoint CuliNear ada di dokumentasi API: https://thedeadliners.stei.site/api/docs dan `openapi.yaml`.

```bash
curl -H "Authorization: Bearer <token>" \
  "https://thedeadliners.stei.site/api/integrasi/v1/rencana?tempat_id=<id>&origin_lat=-6.9024&origin_lng=107.6188&date=2026-12-16&arrival_time=09:00&mode=motorcycle&persona=balita,kursi_roda"
```

Bila satu mitra tidak dapat dijangkau, layanan tetap menjawab 200 dengan data yang tersedia dan catatan yang jelas. Detail ada di [`integrasi/README.txt`](integrasi/README.txt), dan kesepakatan dengan kelompok mitra ada di [`integrasi/KESEPAKATAN_INTEGRASI.md`](integrasi/KESEPAKATAN_INTEGRASI.md).

## Pembagian Tugas

| Nama | NIM | Peran | Tugas |
| --- | --- | --- | --- |
| Tiara Clianta Andiwi | 18224078 | Backend dan Bisnis | Rancangan arsitektur dan kontrak API, konfigurasi Docker dan gateway, layanan integrasi, pengujian integrasi |
| Salsabila Shofiyah | 18224088 | Mobile Developer | Aplikasi React Native, ApiService dan penanganan error, pengujian aplikasi dan build APK, dokumentasi API |
