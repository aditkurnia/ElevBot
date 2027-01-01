# Project: ElevBot (Windows) & FastSend (Android)

Kredit: **Semesta Project**  
Lokasi project: `E:\Project\project 6`

Aplikasi produktivitas & transfer file lokal berbasis protokol **LocalSend v2** (`224.0.0.167:53317`) yang terdiri dari:
- **ElevBot (Windows)** — `fastsend-windows/` — Dynamic Island pinned always-on-top di tengah atas layar dengan:
  - Hover kursor kosong → **Tools Hub** (Unduh Media, Konversi File Offline PDF/MP4/MP3/Gambar, Rak Grup, Kirim File, Catatan Cepat Offline, Timer Fokus)
  - Saat drag file → **Dual Drop Zone** (Kirim ke Perangkat & Simpan Sementara bergaya folder grup 2×2 Android tanpa batas jumlah file, tersimpan persisten)
  - Animasi jam/mata robot (blink, glance, cursor-tracking, mata ngantuk saat jam tidur, animasi kirim & senang)
  - Shift+Hover Ghost Pass-Through & Auto-Start Windows
- **FastSend (Android)** — `fastsend-android/` — Background Foreground Service (`specialUse`) dengan overlay konfirmasi melayang di atas aplikasi lain, full-screen wake intent saat layar terkunci, 3 tab bawah (**Kirim**, **Diterima**, **Pengaturan**), serta dukungan buka foto/video/dokumen dan install APK langsung.

## Aturan Versioning (WAJIB)

> **Setiap update atau build baru HARUS menaikkan versi aplikasi/software.**

1. **Format versi**: SemVer (`MAJOR.MINOR.PATCH`).
   - `PATCH` (`1.1.0` → `1.1.1`): perbaikan bug kecil / tweak UI.
   - `MINOR` (`1.1.0` → `1.2.0`): fitur baru atau rebranding.
   - `MAJOR` (`1.1.0` → `2.0.0`): perubahan besar / tidak kompatibel.
2. **Lokasi yang wajib dinaikkan bersamaan**:
   - **ElevBot (Windows)**:
     - `fastsend-windows/package.json` → `"version"` dan `"build.portable.artifactName"` (`ElevBot-<versi>-windows-x64.exe`)
     - `fastsend-windows/src/renderer/index.html` → label `.credit-text` (`ElevBot v<versi> · Semesta Project`)
   - **FastSend (Android)**:
     - `fastsend-android/app/build.gradle.kts` → `versionCode` (+1 setiap build) dan `versionName`
3. **Output root workspace**:
   - `ElevBot-<versi>-windows-x64.exe`
   - `FastSend-<versi>-android-debug.apk`
   - **WAJIB hapus versi lama lokal**: setiap kali selesai build `ElevBot-<versi>-windows-x64.exe` baru, hapus semua file `ElevBot-*.exe` versi lama di root workspace (`E:\Project\project 6\`) dan di `fastsend-windows\dist\`.

## Aturan Preview Animasi / UI (WAJIB)

> **Setiap kali diminta membuat preview animasi atau desain sebelum build, WAJIB sediakan 4 opsi desain berbeda (grid 2×2 dalam 1 video `.mp4` 60fps) agar pengguna dapat membandingkan dan memilih desain terbaik.**

## Riwayat Versi

| Versi | `versionCode` (Android) | Tanggal | Perubahan |
| :--- | :--- | :--- | :--- |
| `1.0.0` | `1` | 2026-12-24 | Rilis awal FastSend Windows Dynamic Island & Android Overlay |
| `1.1.0` | `2` | 2026-12-25 | Rebranding Windows menjadi **ElevBot**, tambah kredit **Semesta Project** di APK & Windows, buat `PROJECT.md` dengan aturan versioning |
| `1.2.0` | `2` | 2026-12-25 | Pindah project ke `E:\Project\project 6`. Rombak total ElevBot: Tools Hub saat hover kosong (Unduh Media, Konversi File Offline, Catatan Cepat, Timer Fokus), Dual Drop hanya saat drag file, Rak Sementara bergaya folder grup Android tanpa batas file & persisten |
| `1.2.1` | `2` | 2026-12-25 | Ubah Tools Hub ElevBot menjadi baris ringkas icon-only dengan badge angka kecil pada Rak File & Kirim File |
| `1.2.2` | `2` | 2026-12-25 | Tambah pengaturan **Ukuran Island** (slider 75%–130%) dengan native zoom & dynamic window scaling |
| `1.2.3` | `2` | 2026-12-25 | Tambah **IDM-style 8-connection multi-segment downloader** (dengan progress bar, speed, batal) & **auto-deteksi media yang sedang diputar** lewat Windows SMTC |
| `1.2.4` | `2` | 2026-12-25 | Perbaiki bug visual sudut kiri/kanan terpotong pada pil & Tools Hub saat scaling/DPI tinggi (tambah margin pada `setShape`) |
| `1.2.5` | `2` | 2026-12-25 | Perbaiki bug `uiScale` ter-reset ke 100% saat restart (kunci `zoomFactor` di `webPreferences`, `did-finish-load`, dan `ready-to-show`) |
| `1.2.6` | `2` | 2026-12-25 | Auto-collapse kembali ke pil mata robot saat kursor menjauh dari panel mana pun; animasi **morph mata robot berubah menjadi ikon download** + progress bar tipis di pil saat unduhan berlangsung |
| `1.2.7` | `2` | 2026-12-25 | Ganti progress bar bawah pil menjadi **ring progress mengelilingi pinggiran Dynamic Island** (SVG perimeter border) saat download |
| `1.2.8` | `2` | 2026-12-25 | Upgrade tampilan download di pil (panah morph + animasi wave bars + persen live + gradient glowing border ring) & perketat clip region pil agar bebas kotak putih di fullscreen video |
| `1.2.9` | `2` | 2026-12-25 | Fix bug ikon download ikut melirik/berkedip seperti mata robot & haluskan animasi drop-arrow frame-by-frame |
| `1.3.0` | `2` | 2026-12-25 | Terapkan **Desain 2 (Smooth Conveyor)**: 1 ikon chevron berantai halus di tengah pil `112×34px` + ring progress gradasi di pinggiran pil |
| `1.3.1` | `2` | 2026-12-25 | Pertipis & gelapkan border progress ring (`1.2px` matte emerald `#059669 -> #10b981`, mulai dari tengah atas searah jarum jam, pil lebih gelap `#090a0d`) sesuai video contoh |
| `1.3.2` | `2` | 2026-12-25 | Tambah pengaturan **Tinggi Pil** (slider `24px`–`52px`) dengan penyesuaian otomatis SVG border ring & clip region |
| `1.4.0` / `1.2.0` (APK) | `3` | 2026-12-25 | Tambah 5 fitur produktivitas: **Mini Media Controller** (SMTC Play/Pause/Next/Prev), **Clipboard History & Universal Clipboard (Windows ↔ Android)**, **Screenshot ke Rak & Color Picker (EyeDropper)**, **Kompres Media 1-Klik Offline**, dan **Reaksi Baterai & Charging** di pil |
| `1.4.1` | `3` | 2026-12-25 | Fix bug panel tidak kembali ke pil setelah memakai EyeDropper / dialog file / screenshot (tambah global cursor bounds watchdog) |
| `1.4.2` | `3` | 2026-12-25 | Fix bug `yt-dlp` melaporkan **Selesai** padahal 0 file terunduh (seperti pada YouTube Shorts / pencarian gagal): validasi file hasil nyata, bersihkan karakter emoji pada query pencarian, dan tampilkan nama file tersimpan |
| `1.4.3` | `3` | 2026-12-25 | Tambah fitur **Rekam Layar (WebM 30fps)** di menu Tangkap & Rekam dengan indikator titik merah + durasi live di pil & otomatis masuk **Rak File** |
| `1.5.0` | `3` | 2026-12-25 | Tambah **Sapaan Boot / Buka Laptop** (mata merem -> terbuka -> liquid morph ke mata seneng + Speech Bubble Opsi 1 di bawah pil dengan dialog pagi/siang/sore/malam & panggilan custom + tombol Tes) dan **7 Ekspresi Random Saat Idle** (Bosen, Nyantai, Penasaran, Lesu, Marah, Kaget, Wink) |
| `1.5.1` | `3` | 2026-12-25 | Fix bug garis tipis melingkar di bawah mata seneng / mood akibat clipping subpixel `overflow: hidden` pada mask kelopak mata |
| `1.6.0` | `3` | 2026-12-26 | Tambah fitur **Update Otomatis dari GitHub Releases (`aditkurnia/ElevBot`)**: cek otomatis saat startup & tiap 6 jam, tombol **Cek Update** & **Update vX.Y.Z** di Pengaturan, serta self-replace portable `.exe` + update Auto-Start Windows otomatis |
| `1.7.0` | `3` | 2026-12-26 | Tambah dukungan **Linux Native (Kali Linux & Ubuntu)**: XDG autostart `.desktop`, kontrol media MPRIS (`playerctl`), installer `yt-dlp` Linux (`~/.local/bin`), auto-update `.AppImage`, paket `.deb` & `.AppImage`, serta workflow GitHub Actions build Linux |
| `1.7.1` | `3` | 2026-12-26 | Fix bug **Ghost Pass-Through (`Shift + Hover`)** macet redup saat kursor keluar dari pil di Linux/Windows, aktifkan `setShape` X11 dengan try/catch, dan posisikan pil **di dalam taskbar atas (`y = 0`, `type: 'dock'`, default tinggi `26px`)** di Kali Linux XFCE & Ubuntu GNOME + toggle di Pengaturan |
| `1.7.2` | `3` | 2026-12-26 | Matikan fitur **Shift + Hover (Ghost Pass-Through)** di Linux karena pil sudah berada di dalam taskbar, tambah listener D-Bus Linux (`org.xfce.ScreenSaver` / `org.gnome.ScreenSaver` / `org.freedesktop.ScreenSaver`) agar **sapaan otomatis jalan saat unlock layar di Kali & Ubuntu**, dan selaraskan batas tinggi pil sapaan ke `20px` |
| `1.7.3` | `3` | 2026-12-26 | Tambah handler **`second-instance`** agar klik ulang **ElevBot** dari menu aplikasi / terminal langsung memunculkan pil & sapaan, serta dukungan **update otomatis 1-klik `.deb`** via `pkexec dpkg -i` + restart otomatis di Kali Linux & Ubuntu |
| `1.8.0` | `3` | 2026-12-29 | Tambah **To-Do List** persisten (tab `To-Do | Catatan` dengan checkbox, hapus, bersihkan selesai, dan badge jumlah tugas aktif di Tools Hub) serta upgrade **Pomodoro Timer** (mode Fokus 25m / Istirahat 5m / Panjang 15m, siklus 4 sesi dengan indikator titik, tombol Lewati, auto-transisi fase, serta progress ring live di pil atas) |
| `1.9.0` / `1.3.0` (APK) | `4` | 2026-12-29 | Tambah fitur **Percayakan Perangkat Ini** (auto-terima file tanpa konfirmasi di ElevBot Windows/Linux & FastSend Android, lengkap dengan manajemen daftar Perangkat Tepercaya di Pengaturan) serta **simpan otomatis ke Rak Sementara** untuk setiap file yang berhasil dikirim dari ElevBot |
| `1.10.0` | `4` | 2027-01-01 | Integrasi **Resolusi 2027** (tab `Resolusi | To-Do | Catatan` dengan donut chart hijau/merah, deteksi Libur Nasional 2027 + toggle manual, time-lock otomatis, kunci permanen setelah dipilih, dan auto-sync ke website `aditkurnia.my.id/resolusi2027.html` via secret GitHub Gist) |
| `1.10.1` | `4` | 2027-01-01 | Fix bug status **Offline** saat sync Resolusi 2027 akibat UTF-8 BOM pada JSON Gist (strip `\uFEFF` otomatis saat load & pull, serta tampilkan detail error di tooltip status sync) |
