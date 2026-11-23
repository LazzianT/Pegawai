# Desain: Report Tugas Luar

- **Tujuan:** Tambah menu Report di sidebar; pengguna berwenang memilih tanggal dan melihat NIP, nama, departemen, jam berangkat aktual, jam pulang aktual.
- **Akses:** Endpoint backend terautentikasi; hanya pemanggil dengan `DepartID` `0300` atau `0400`. Frontend menyembunyikan menu untuk lainnya, tetapi backend tetap menjadi kontrol akses.
- **Isi:** Tanggal yang dipilih adalah tanggal berangkat. Pengajuan mandiri dan grup tampil; grup menghasilkan satu baris per anggota aktif. Jam aktual bersumber dari checkpoint security; tampilkan kosong bila belum ada.
- **Pendekatan:** (1) Endpoint report khusus + menu frontend (dipilih; aman dan tidak membocorkan data lewat filter klien). (2) Filter frontend terhadap API umum (ditolak; tidak membatasi akses). Tidak menambah dependency.
- **Batasan:** Baca data existing saja; tidak mengubah schema atau flow pengajuan. Query tanggal memakai rentang parameterized; proyeksi hanya field report. Backend memakai pola SQL Server dan `getConnection()` yang ada.
- **Uji:** self-check helper untuk validasi/mapping; uji endpoint tanggal, grup multianggota, jam kosong, akses 0300/0400, penolakan departemen lain, tanggal invalid; frontend check/build.
- **Keputusan:** report hanya perjalanan berstatus approved yang benar-benar berangkat; tanggal filter adalah tanggal keberangkatan aktual. Data diambil dari checkpoint Security untuk pengajuan mandiri dan `DepartureAt` untuk group.
- **Implementasi:** backend wajib diubah untuk endpoint report karena data lintas karyawan dan otorisasi server-side; ini pengecualian eksplisit dari batasan awal repo yang melarang perubahan backend.
