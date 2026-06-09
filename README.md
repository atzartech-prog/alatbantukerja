# TendikPress Productivity Hub 🚀

Sebuah portal aplikasi mikro berbasis web yang dirancang khusus untuk meningkatkan efisiensi dan efektivitas pekerjaan kantor harian, khususnya staf administrasi keuangan (Tenaga Kependidikan). 

Aplikasi ini dirancang dengan estetika premium gelap, efek glassmorphism modern, dan animasi mikro yang halus, memberikan pengalaman pengguna yang menyenangkan dan profesional.

## 🛠️ Fitur Utama (Aplikasi Mikro)

1.  **Dashboard Utama**: Ringkasan jumlah tugas aktif, sesi fokus yang telah diselesaikan hari ini, dan saldo keuangan harian, serta jalan pintas ke tugas dan timer.
2.  **Pomodoro Focus Timer**: Pengatur waktu fokus 25 menit (dapat disesuaikan ke istirahat pendek atau panjang) yang dilengkapi dengan suara latar meditasi (White, Pink, Brown Noise) yang disintesis langsung menggunakan Web Audio API (tanpa file eksternal).
3.  **Task Manager (To-Do List)**: Pencatatan tugas dengan prioritas (Tinggi, Sedang, Rendah), kategori (Pekerjaan, Rapat, Keuangan, Personal), batas waktu, dan penyaringan (Semua, Aktif, Selesai) yang tersinkronisasi dengan penyimpanan lokal (`localStorage`).
4.  **Catatan (Notes)**: Aplikasi pencatat dengan fitur pembuat catatan baru, pencarian instan, penanda penyimpanan otomatis (auto-save), dan opsi hapus.
5.  **Notulensi Rapat**: Pembuat risalah rapat terformat instan secara live-preview. Lengkap dengan fitur "Salin ke Clipboard" dan "Unduh Berkas (.txt)".
6.  **Tracker Keuangan**: Pencatat pemasukan dan pengeluaran operasional kantor yang menghitung saldo secara otomatis lengkap dengan filter kategori spesifik administrasi perkantoran.

## 💻 Teknologi yang Digunakan

*   **HTML5**: Struktur semantik dan antarmuka.
*   **CSS3**: Desain kustom, variabel CSS, transisi, media queries, dan efek glassmorphism.
*   **JavaScript (ES6+)**: Manajemen state lokal, interaksi DOM, dan integrasi penyimpanan lokal (`localStorage`).
*   **Web Audio API**: Generator suara sintetis (Noise Synthesizer) untuk Pomodoro Timer secara real-time.

## 📂 Struktur Proyek

```text
├── index.html   # Kerangka antarmuka utama & Generator Audio
├── styles.css   # Desain styling, variabel & responsivitas
├── app.js       # Logika aplikasi harian & penyimpanan lokal
└── README.md    # Dokumentasi proyek
```

## 🚀 Cara Menjalankan

1.  Unduh atau klon repositori ini.
2.  Buka berkas `index.html` langsung di peramban web (browser) Anda (Chrome, Edge, Firefox, dll.).
3.  Tidak memerlukan instalasi server atau dependensi tambahan!

---
*Dibuat untuk meningkatkan produktivitas administrasi kantor Tendik Keuangan.*
