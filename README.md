# ElevBot & FastSend

Kredit: **Semesta Project**

Aplikasi produktivitas desktop Windows & Linux (**ElevBot**) dan transfer file lokal Android (**FastSend**) yang kompatibel dengan protokol **LocalSend v2** (`224.0.0.167:53317`).

Unduh semua versi terbaru di halaman [GitHub Releases](https://github.com/aditkurnia/ElevBot/releases/latest).

---

## Fitur Utama

### ElevBot (Windows, Kali Linux & Ubuntu)
- **Tools Hub (Hover Kosong)**: Arahkan kursor kosong ke pil di tengah atas layar untuk membuka 8 alat cepat: Unduh Media, Konversi File Offline, Rak File, Kirim File, Clipboard History & Universal Clipboard, Catatan Cepat, Timer Fokus, serta Screenshot, Rekam Layar (WebM 30fps), & Color Picker.
- **Dual Drop Zone (Saat Drag File)**: Tarik file apa pun ke pil untuk langsung mengirim ke perangkat Android atau menyimpan sementara ke Rak File tanpa batas jumlah file.
- **Animasi Mata Robot & Sapaan**: Sapaan otomatis saat laptop menyala / bangun tidur dengan Speech Bubble yang bisa di-custom nama panggilannya, 7 ekspresi random saat idle, mode mata ngantuk saat jam tidur, dan reaksi baterai/charging.
- **Update Otomatis dari GitHub Releases**: Mengecek versi baru otomatis dari `aditkurnia/ElevBot` (Windows `.exe` & Linux `.AppImage`) atau buka halaman rilis untuk `.deb`.
- **Auto-Start Native**: Windows Registry (`HKCU\...\Run`) dan Linux XDG Autostart (`~/.config/autostart/elevbot.desktop`).

### FastSend (Android)
- Berjalan di latar belakang (`ForegroundService`) dengan popup overlay konfirmasi melayang di atas aplikasi lain dan wake screen intent saat layar terkunci.
- 3 tab navigasi bawah: **Kirim**, **Diterima**, **Pengaturan**.
- Bisa buka foto/video/dokumen, install APK langsung, dan sinkronisasi Universal Clipboard dengan PC/laptop.

---

## Tutorial Instalasi

### 1. Kali Linux & Ubuntu (`.deb` - Direkomendasikan)

1. Unduh file `ElevBot-1.7.0-linux-amd64.deb` dari halaman [Releases](https://github.com/aditkurnia/ElevBot/releases/latest).
2. Buka terminal di folder tempat file tersimpan (biasanya `~/Downloads`), lalu jalankan:
   ```bash
   cd ~/Downloads
   sudo apt update
   sudo apt install ./ElevBot-1.7.0-linux-amd64.deb
   ```
3. Pasang paket pendukung (opsional, agar semua fitur seperti konversi offline, deteksi lagu, dan unduh video aktif penuh):
   ```bash
   sudo apt install -y ffmpeg playerctl yt-dlp
   ```
4. Jalankan **ElevBot** dari menu aplikasi atau lewat terminal:
   ```bash
   elevbot
   ```

**Uninstall / Hapus (`.deb`):**
```bash
sudo apt remove elevbot
```

---

### 2. Linux Universal (`.AppImage` - Tanpa Install & Bisa Auto-Update)

1. Unduh file `ElevBot-1.7.0-linux-x86_64.AppImage` dari halaman [Releases](https://github.com/aditkurnia/ElevBot/releases/latest).
2. Beri izin eksekusi lalu jalankan:
   ```bash
   cd ~/Downloads
   chmod +x ElevBot-1.7.0-linux-x86_64.AppImage
   ./ElevBot-1.7.0-linux-x86_64.AppImage
   ```
3. **Jika muncul error `libfuse.so.2` di Ubuntu 22.04 / 24.04 atau Kali Linux**, install FUSE 2 terlebih dahulu:
   ```bash
   # Ubuntu 24.04+
   sudo apt install -y libfuse2t64

   # Ubuntu 22.04 / Kali Linux
   sudo apt install -y libfuse2
   ```
   Atau jalankan tanpa FUSE:
   ```bash
   ./ElevBot-1.7.0-linux-x86_64.AppImage --appimage-extract-and-run
   ```

> **Catatan Wayland / Transparansi:** Jika di desktop tertentu latar belakang pil tidak transparan, jalankan sesi X11 atau tambahkan flag `--enable-transparent-visuals`.

---

### 3. Windows (`.exe` Portable)

1. Unduh `ElevBot-1.7.0-windows-x64.exe` dari halaman [Releases](https://github.com/aditkurnia/ElevBot/releases/latest).
2. Simpan file di folder permanen (misalnya `C:\Apps\ElevBot\`), lalu klik dua kali untuk menjalankan.
3. Jika muncul peringatan Windows SmartScreen, klik **More info** -> **Run anyway**.
4. Pil hitam kecil dengan mata robot akan langsung muncul di bagian tengah atas layar dan aktif di System Tray.

---

### 4. Android (`FastSend` APK)

1. Unduh `FastSend-1.2.0-android-debug.apk` dari halaman [Releases](https://github.com/aditkurnia/ElevBot/releases/latest).
2. Install APK di HP Android (aktifkan izin **Install from unknown sources** jika diminta).
3. Buka aplikasi **FastSend**, masuk ke tab **Pengaturan**, lalu berikan semua izin berikut agar popup terima file tetap muncul meski aplikasi ditutup:
   - **Tampilkan di atas aplikasi lain** (`Display over other apps`)
   - **Notifikasi**
   - **Nonaktifkan optimasi baterai** (set ke *Tidak dibatasi / Unrestricted*)
4. Khusus HP dengan manajemen baterai agresif (**Tecno HiOS / Infinix / Xiaomi / Oppo / Vivo**):
   - Kunci aplikasi **FastSend** di menu Recent Apps (ikon gembok).
   - Aktifkan izin **Auto-start / Mulai Otomatis** di Phone Master / Pengaturan aplikasi.

---

## Panduan Penggunaan ElevBot

- **Membuka Tools Hub**: Arahkan kursor kosong ke pil di tengah atas layar.
- **Mengirim File ke Android**: Pastikan PC/laptop dan HP Android berada di **Wi-Fi yang sama**, lalu tarik (drag) file ke pil -> lepas di kotak **Kirim ke Perangkat**.
- **Simpan Sementara (Rak File)**: Tarik file ke kotak **Simpan Sementara** untuk disimpan dalam folder grup bergaya Android. File tetap tersimpan meski aplikasi ditutup, dan bisa di-drag keluar kapan saja.
- **Unduh Video / MP3 (IDM 8x)**: Buka ikon **Unduh Media**. Jika sedang memutar lagu/video, ElevBot otomatis mendeteksi judulnya (SMTC di Windows / `playerctl` di Linux). Atau tempel link lalu pilih format MP4/MP3.
- **Konversi & Kompresi Offline**: Buka ikon **Konversi**, pilih/drag file (gambar, video, audio, dokumen), lalu pilih format tujuan atau **Kompres Ringan** (100% offline dengan `ffmpeg`).
- **Tembus Klik (Ghost Pass-Through)**: Tahan tombol **`Shift`** sambil mengarahkan kursor ke area pil agar pil memudar dan kamu bisa mengklik tombol/tab yang tertutup di belakangnya.
- **Mengatur Ukuran & Tinggi Pil**: Buka ikon **Pengaturan** (gir) -> geser slider **Ukuran Island** (`75% - 130%`) dan **Tinggi Pil** (`24 - 52px`).
- **Sapaan & Ekspresi Robot**: Di **Pengaturan**, ubah **Nama Panggilan** (default: `Tuan`), tekan **Tes** untuk mencoba animasi sapaan, dan atur jam tidur untuk animasi mata ngantuk.
- **Auto-Start & Update Otomatis**: Aktifkan toggle **Jalankan otomatis saat nyala** dan **Update Otomatis dari GitHub** di menu **Pengaturan**. Untuk update manual, klik **Cek Update**.

---

## Build dari Source (Opsional)

```bash
git clone https://github.com/aditkurnia/ElevBot.git
cd ElevBot/fastsend-windows
npm install

# Jalankan mode dev
npm start

# Build Windows portable .exe
npm run build:exe

# Build Linux .deb & .AppImage (jalankan di Linux)
npm run build:linux
```

---

## Lisensi & Kredit

Dikembangkan oleh **Semesta Project**.  
Dilisensikan di bawah [Apache License 2.0](LICENSE).  
Kompatibel dengan protokol terbuka **LocalSend v2**.
