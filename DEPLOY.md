# Deploy ke server di belakang Cloudflare Tunnel

Panduan ini menganggap Cloudflare Tunnel (`cloudflared`) sudah berjalan. Proyek ini tidak menjalankan cloudflared sendiri. Yang perlu dilakukan hanya menambah dua public hostname ke tunnel yang ada.

Situs dibuka lewat dua subdomain. Keduanya diarahkan ke nginx yang sama, dan nginx memilih situs berdasarkan nama host.

| Subdomain | Isi |
|---|---|
| `porto.example.com` | Situs publik, `/api`, file media di `/portfolio-media/` |
| `admin.example.com` | Dashboard admin, `/api` |

Tidak perlu subdomain untuk API, MinIO, atau database. Ganti `example.com` dengan domain Anda.

Pakai subdomain satu tingkat (`admin.example.com` atau `porto-admin.example.com`), bukan `admin.porto.example.com`. Sertifikat SSL gratis Cloudflare hanya mencakup satu tingkat subdomain.

## 1. Siapkan `.env`

Di server, salin `.env.example` menjadi `.env`, lalu isi bagian berikut.

```env
SECRET_KEY=<hasil openssl rand -hex 32>
ADMIN_PASSWORD=<password admin>
DB_PASSWORD=<password database>
MINIO_ROOT_USER=<user MinIO>
MINIO_ROOT_PASSWORD=<password MinIO, minimal 8 karakter>

PUBLIC_HOST=porto.example.com
ADMIN_HOST=admin.example.com
PUBLIC_URL=https://porto.example.com
ADMIN_URL=https://admin.example.com
MINIO_EXTERNAL_ENDPOINT=https://porto.example.com

COOKIE_SECURE=true
COOKIE_DOMAIN=.example.com
```

`ADMIN_PASSWORD` hanya dipakai saat user `admin` dibuat pertama kali. Kalau database sudah punya user admin, password lama tetap berlaku.

## 2. Jalankan

```bash
docker compose up -d --build
docker compose ps
```

## 3. Tambah public hostname di tunnel yang ada

Di Cloudflare Zero Trust, buka **Networks → Tunnels**, pilih tunnel Anda, lalu tab **Public Hostname**. Tambahkan dua hostname, `porto.example.com` dan `admin.example.com`, keduanya type `HTTP` dengan URL yang sama. URL-nya tergantung di mana cloudflared berjalan:

| Cloudflared berjalan di | URL service | Pengaturan tambahan |
|---|---|---|
| Server yang sama, sebagai service biasa (bukan container) | `localhost:8080` | Tidak ada |
| Server yang sama, sebagai container docker | `nginx:80` | Sambungkan container cloudflared ke network proyek ini (lihat di bawah) |
| Mesin lain | `<IP server>:8080` | `NGINX_BIND=0.0.0.0` di `.env` |

Untuk cloudflared yang berjalan sebagai container, sambungkan ke network `web-porto_default`:

```bash
docker network connect web-porto_default <nama container cloudflared>
```

Biarkan pengaturan **HTTP Host Header** di hostname tetap kosong. Cloudflared harus meneruskan nama host asli (`porto…` atau `admin…`), karena nginx memakainya untuk memilih situs.

Lalu buka `https://porto.example.com` dan `https://admin.example.com`.

## Port

Semua port hanya dibuka ke `127.0.0.1`, jadi tidak bisa diakses dari luar server.

- `8080`: nginx. Bisa dibuka ke LAN dengan `NGINX_BIND=0.0.0.0`.
- `9000`, `9001`: API dan konsol MinIO. Untuk membuka konsol dari laptop:

  ```bash
  ssh -L 9001:127.0.0.1:9001 user@server
  ```

  Lalu buka `http://localhost:9001`.

## Memindahkan data dari laptop

Database baru di server otomatis diisi seed dengan URL media yang benar. Kalau database dan bucket MinIO dari laptop ikut dipindahkan, URL media di database masih mengarah ke alamat lama. Ganti dengan perintah berikut (sesuaikan alamat lamanya):

```bash
docker compose exec -T db sh -c 'psql -U "$POSTGRES_USER" -d "$POSTGRES_DB"' <<'SQL'
UPDATE site_settings SET hero_image  = replace(hero_image,  'http://localhost:9000', 'https://porto.example.com'),
                         resume_file = replace(resume_file, 'http://localhost:9000', 'https://porto.example.com');
UPDATE portfolios SET image = replace(image, 'http://localhost:9000', 'https://porto.example.com');
UPDATE logo_items SET image = replace(image, 'http://localhost:9000', 'https://porto.example.com');
SQL
```

## Catatan

- Image MinIO memakai arsip `bitnamilegacy` yang dikunci versinya, karena image resmi `minio/minio` sudah tidak bisa di-pull. Image ini tidak mendapat update keamanan, tapi API S3-nya tidak dibuka ke internet.
- Batas ukuran upload lewat nginx 20 MB (`client_max_body_size` di `nginx/default.conf.template`).
