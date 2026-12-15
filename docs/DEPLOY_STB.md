# Deploy CuliNear ke STB

Dokumen ini mencatat cara layanan inti CuliNear dijalankan di Set-Top Box (STB) kelompok K02 The Deadliners, beserta alasan dan cara memeriksanya.

## 1. Pembagian tempat berjalan

| Komponen | Tempat | Keterangan |
| --- | --- | --- |
| Katalog, Akun, Ulasan (PocketBase) | STB | Tiga kontainer, masing-masing dengan database SQLite sendiri |
| Gateway Nginx | STB | Pintu masuk API, rate limit, dokumentasi |
| Cloudflare Tunnel | STB | Alamat publik `https://thedeadliners.stei.site/api` tanpa membuka port |
| Layanan Integrasi (Rencana Kunjungan) | Laptop kelompok | Sesuai aturan tugas, layanan integrasi tidak ditempatkan di STB |

Gateway di STB meneruskan `/api/integrasi/*` ke layanan integrasi di laptop lewat jaringan lokal, sehingga aplikasi tetap memakai satu alamat publik.

## 2. Spesifikasi STB

- Sistem operasi Armbian (Debian), Docker dan Docker Compose terpasang.
- Memori sekitar 1,9 GB dan penyimpanan terbatas, sehingga setiap kontainer diberi batas sumber daya.

| Kontainer | Batas memori | Batas CPU | Restart |
| --- | --- | --- | --- |
| katalog-service, account-service, review-service | 128 MB | 0,5 | unless-stopped |
| gateway | 64 MB | 0,25 | unless-stopped |
| tunnel | 64 MB | 0,25 | unless-stopped |

## 3. Langkah deploy

1. Ambil kode ke folder khusus.

    ```bash
    cd /www/apps
    git clone https://github.com/SalsabilaShofiyah/CuliNearProject.git culinear
    cd culinear
    git checkout final_integrate
    ```

2. Siapkan konfigurasi. Berkas ini berisi rahasia dan tidak ikut di repositori.

    ```bash
    cp .env.example .env
    cp gateway/apikeys.conf.example gateway/apikeys.conf
    ```

    Isi `.env` (akun admin, token tunnel) dan `gateway/apikeys.conf` (kunci kelompok mitra). Jangan melakukan commit atas kedua berkas itu.

3. Sesuaikan port bila port bawaan sudah dipakai layanan lain di STB. Berkas compose khusus STB dibuat dari berkas yang sama dengan port yang digeser.

    ```bash
    sed -e 's/127.0.0.1:8091:/127.0.0.1:9091:/' \
        -e 's/127.0.0.1:8092:/127.0.0.1:9092:/' \
        -e 's/127.0.0.1:8093:/127.0.0.1:9093:/' \
        -e 's/"8080:80"/"9080:80"/' docker-compose.yml > docker-compose.stb.yml
    ```

4. Jalankan hanya layanan inti.

    ```bash
    docker compose -p culinear -f docker-compose.stb.yml up -d --build \
      katalog-service account-service review-service gateway
    ```

5. Nyalakan tunnel untuk alamat publik (token ada di `.env`).

    ```bash
    docker compose -p culinear -f docker-compose.stb.yml --profile tunnel up -d tunnel
    ```

## 4. Menyambungkan layanan integrasi

Layanan integrasi berjalan di laptop dan membuka port 3000 di jaringan lokal. Pada STB, salinan konfigurasi gateway mengganti tujuan `integrasi:3000` menjadi `<alamat-laptop>:3000`, lalu gateway dibuat ulang.

```bash
cp gateway/nginx.conf gateway/nginx.stb.conf
sed -i 's|set \$hulu integrasi:3000;|set $hulu <alamat-laptop>:3000;|' gateway/nginx.stb.conf
sed -i 's|./gateway/nginx.conf:|./gateway/nginx.stb.conf:|' docker-compose.stb.yml
docker compose -p culinear -f docker-compose.stb.yml --profile tunnel up -d --force-recreate gateway tunnel
```

Di laptop, layanan integrasi membaca data tempat dan memverifikasi login lewat alamat publik, sehingga datanya sama dengan yang dilayani STB.

## 5. Pemeriksaan

```bash
docker compose -p culinear -f docker-compose.stb.yml ps
docker stats --no-stream
curl http://localhost:9080/api/health
curl https://thedeadliners.stei.site/api/health
curl https://thedeadliners.stei.site/api/integrasi/health
```

Hasil yang benar: semua kontainer `Up`, batas memori terlihat pada `docker stats`, dan masing-masing `curl` menjawab `{"gateway":"ok"}` atau `{"status":"ok","service":"culinear-integrasi"}`.

## 6. Operasional

- Semua kontainer memakai `restart: unless-stopped`, sehingga menyala sendiri setelah STB dihidupkan ulang. Data tersimpan di volume Docker.
- Matikan STB dengan `shutdown -h now`, jangan mencabut daya.
- Jam STB bergantung pada sinkronisasi internet. Periksa `date` setelah menyala.
- Log: `docker compose -p culinear -f docker-compose.stb.yml logs --tail 20 gateway`.

## 7. Keamanan

- Port PocketBase hanya terikat ke `127.0.0.1`. Satu-satunya jalan masuk dari luar adalah tunnel dan gateway.
- Token tunnel, kata sandi admin, dan kunci mitra hanya ada di `.env` dan `gateway/apikeys.conf` di server.
- Jalur kelompok lain `/api/partner/*` hanya menerima GET dengan header `X-API-Key` yang valid, dengan batas 10 permintaan per detik per kunci.