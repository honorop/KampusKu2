# KampusKu (demo)

Prototipe web berbahasa Indonesia untuk membantu siswa menjelajahi kampus dan membantu guru/kesiswaan membuka ringkasan minat tanpa identitas siswa.

## Menjalankan

1. Ekstrak ZIP.
2. Buka `index.html` di browser modern. Tidak perlu instalasi, server, API key, atau library JavaScript.
3. Gunakan tombol **Mode siswa** untuk berpindah antara pencarian siswa dan ruang guru/kesiswaan.

## Fitur demo

- Filter kampus berdasarkan bidang, kota, kisaran biaya, dan pencarian nama.
- Kartu rekomendasi, detail, dan simpan pilihan sementara di sesi halaman.
- Teman Kampus, chatbot aturan sederhana yang memberi saran pencarian awal.
- Ringkasan klik minat anonim dan formulir untuk menambah/menghapus kampus contoh dalam sesi.
- Responsif untuk layar kecil.

## Batasan dan keamanan

- Data kampus, kecocokan, dan biaya adalah **data contoh**, bukan informasi penerimaan aktual. Ganti dengan data yang telah diverifikasi sebelum digunakan sungguhan.
- Chatbot bukan layanan AI generatif atau konseling resmi. Untuk AI sungguhan, backend perlu menghubungkan model dengan pengamanan privasi, batas penggunaan, dan kebijakan sekolah.
- Tidak ada login atau penyimpanan server. Pergantian peran hanya untuk demo dan **bukan kontrol akses**. Sebelum dipakai di lingkungan sekolah, tambahkan autentikasi dan otorisasi server-side.
- Input dibatasi panjang/rentang dan nilai bidang divalidasi. Pesan chatbot memakai `textContent`; teks dinamis lain di-escape sebelum dirender.
- Font sistem digunakan supaya demo tidak membutuhkan koneksi jaringan.

## Isi

- `index.html` — struktur halaman dan komponen.
- `styles.css` — tema, ilustrasi CSS, dan tata letak responsif.
- `app.js` — katalog contoh, filter, validasi form, tampilan peran, dan chatbot.
