# Desain: Export Excel Report Tugas Luar

- **Tujuan:** Pengguna dapat mengunduh data report yang sedang tampil sebagai file `.xlsx`.
- **Perilaku:** Tombol export mengunduh baris mandiri dan grup sesuai rentang tanggal/filter report saat ini; kolom mengikuti tabel report. Nama file mencantumkan rentang tanggal. Tombol nonaktif saat loading/error/data kosong.
- **Pendekatan:** Buat workbook `.xlsx` di browser menggunakan dependency `xlsx` (SheetJS); tanpa endpoint atau perubahan backend. CSV tidak memenuhi permintaan format `.xlsx`.
- **Batasan:** Tidak menambah kolom atau mengubah query/filter report; tetap memakai data hasil API yang sudah tampil.
- **Verifikasi:** Self-check untuk pemetaan data export; `npm run check` dan `npm run build`.
