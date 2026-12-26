# ElevBot & FastSend

Kredit: **Semesta Project**

Aplikasi produktivitas desktop Windows & Linux (**ElevBot**) dan transfer file lokal Android (**FastSend**) yang kompatibel dengan protokol **LocalSend v2** (`224.0.0.167:53317`).

## Fitur Utama

### ElevBot (Windows & Linux Dynamic Island)
- **Tools Hub (Hover Kosong)**: Unduh Media (IDM 8x + deteksi media aktif via Windows SMTC / Linux MPRIS `playerctl`), Konversi File & Kompresi 1-klik offline (PDF, MP4, MP3, gambar), Rak File grup bergaya folder Android, Kirim File, Clipboard History & Universal Clipboard, Catatan Cepat, Timer Fokus, serta Tangkap Layar, Rekam Layar (WebM 30fps), dan Color Picker.
- **Dual Drop Zone (Saat Drag File)**: Kirim langsung ke perangkat Android atau simpan sementara tanpa batas jumlah file.
- **Animasi Mata Robot & Sapaan**: Sapaan otomatis saat boot dengan Speech Bubble yang bisa di-custom nama panggilannya, 7 ekspresi random saat idle, mode mata ngantuk saat jam tidur, dan reaksi baterai/charging.
- **Update Otomatis dari GitHub Releases**: Mengecek versi baru otomatis dari `aditkurnia/ElevBot` (Windows `.exe` & Linux `.AppImage`).
- **Auto-Start Native**: Windows Registry (`HKCU\...\Run`) dan Linux XDG Autostart (`~/.config/autostart/elevbot.desktop`).

### FastSend (Android)
- Service latar belakang (`specialUse`) dengan popup overlay konfirmasi di atas aplikasi lain dan wake screen intent saat layar terkunci.
- Tab bawah: **Kirim**, **Diterima**, **Pengaturan**.
- Dukungan buka foto/video/dokumen, install APK langsung, dan sinkronisasi Universal Clipboard.

## Unduh & Instalasi

Unduh rilis terbaru di halaman [Releases](https://github.com/aditkurnia/ElevBot/releases/latest):

- **Windows**: `ElevBot-1.7.0-windows-x64.exe` (portable)
- **Kali Linux / Ubuntu (`.deb`)**:
  ```bash
  sudo apt update
  sudo apt install ./ElevBot-1.7.0-linux-amd64.deb
  ```
- **Linux Universal (`.AppImage`)**:
  ```bash
  chmod +x ElevBot-1.7.0-linux-x86_64.AppImage
  ./ElevBot-1.7.0-linux-x86_64.AppImage
  ```
- **Android**: `FastSend-1.2.0-android-debug.apk`
