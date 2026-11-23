# Desain: Rentang Tanggal Aktual Report Tugas Luar

- **Tujuan:** Filter report berdasarkan `startDate` dan `endDate` keberangkatan aktual, bukan tanggal rencana.
- **Perilaku:** API report menerima kedua tanggal; hasil mencakup perjalanan yang telah disetujui dan tercatat berangkat di dalam rentang inklusif. Perjalanan grup tetap satu baris per anggota berstatus aktif.
- **Implementasi pilihan:** Filter rentang dilakukan di backend (dipilih pengguna); frontend menyediakan dua input tanggal dan mengirim parameter tersebut.
- **Batasan:** Otorisasi DepartID `0300`/`0400` tetap; tanpa fitur tambahan atau dependency.
- **Verifikasi:** Self-check mencakup validasi rentang dan query parameterized; backend tests, frontend check/build.
- **Catatan sumber tanggal:** Perjalanan individu membaca timestamp keberangkatan aktual yang tersimpan di approval remark; grup memakai `DepartureAt` aktual.
