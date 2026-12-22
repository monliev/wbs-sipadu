# Deployment & Hardening Checklist — SIPADU / WBS

## 1. Sebelum Deploy ke VPS
- Pastikan **tidak ada** file `.zip`, `.sql`, `.env.production`, atau folder `.git/` di dalam folder publik yang bisa diakses HTTP.
- Pastikan `.env.production` memiliki:
  - `DATABASE_URL` (user DB dengan privilege minimal untuk aplikasi)
  - `NEXTAUTH_SECRET` (random 32+ bytes, **bukan** default)
  - `ENCRYPTION_KEY` (random 32+ bytes, **bukan** default; jika merotasi key lama, re-enkripsi kolom `no_hp_pelapor` dulu)
  - `NEXTAUTH_URL` (`https://domain-resmi`)
  - `NODE_ENV=production`
- Jika `untitled folder.zip` di server lama sempat bisa diakses publik, **rotasi semua secret** (`NEXTAUTH_SECRET`, `DATABASE_PASSWORD`, `GOOGLE_CLIENT_SECRET`, `FONNTE_TOKEN`).

## 2. migrasi Prisma & Build
```bash
npm ci
npx prisma generate
npx prisma db push
npm run build
```
Verifikasi kesehatan aplikasi setelah start:
```bash
curl -fsS https://wbs.inspektorat.trenggalekkab.go.id/api/health
```

## 3. Migrasi Lampiran Lama (`public/uploads/`)
1. Cek apakah 15 file di `public/uploads/` masih direferensikan di tabel `lampiran.url_storage` atau `pesan.file_url`.
2. Pindahkan file aktif ke `uploads/` dan perbarui URL di DB menjadi `/api/uploads/<namafile>`.
3. Kosongkan/hapus `public/uploads/` agar tidak ada lampiran WBS yang terbuka tanpa autentikasi.

## 4. Konfigurasi Reverse Proxy Nginx
Gunakan template di [scripts/nginx-wbs.conf.example](scripts/nginx-wbs.conf.example), lalu uji & reload:
```bash
sudo nginx -t && sudo systemctl reload nginx
```

## 5. Auto-Backup Terenkripsi + Offsite + Telegram Alert
1. Instal `rclone` (konfigurasi remote Cloudflare R2 / Google Drive / Backblaze B2) dan pastikan `gpg` tersedia.
2. Tambahkan variabel opsional di environment cron atau `.env.production`:
   ```env
   BACKUP_DIR=/opt/wbs-backups
   RETENTION_DAYS=14
   BACKUP_ENCRYPTION_PASSPHRASE="passphrase-kuat-simpan-terpisah"
   ENCRYPT_ONLY=true
   RCLONE_REMOTE=r2:wbs-backups
   TELEGRAM_BOT_TOKEN=...
   TELEGRAM_CHAT_ID=...
   TELEGRAM_SEND_DB=false
   ```
3. Pasang jadwal cron harian (02:00 WIB):
   ```cron
   0 2 * * * /bin/bash /path/to/app/scripts/backup-wbs.sh >> /var/log/wbs-backup.log 2>&1
   ```
4. Uji restore minimal **1x per bulan** ke database staging (dekripsi dengan `gpg -d file.sql.gz.gpg | gunzip | mysql ...`).
