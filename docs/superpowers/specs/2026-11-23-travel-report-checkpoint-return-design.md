# Desain: Sumber Catat Kembali Report Tugas Luar

- **Tujuan:** Tanggal dan jam kembali pada report mandiri mencerminkan pencatatan Security.
- **Perilaku:** Gunakan `vms.SecurityTravelCheckpoints.ReturnedDate` dan `ReturnedTime` sebagai sumber utama; fallback ke `hris_Travel.EndDate` dan `EndTime` untuk data lama.
- **Pendekatan:** Perluas `OUTER APPLY` pada query `getTravelReport()` untuk mengambil checkpoint terbaru milik `TravelId`; pilih nilai checkpoint dahulu, lalu HRIS. Tidak mengubah penulisan data Security atau schema database.
- **Batasan:** Hanya report tugas luar mandiri. Data grup tetap seperti sekarang karena tidak memiliki relasi `TravelId` checkpoint yang ditunjukkan pada source.
- **Verifikasi:** Tambah self-check untuk memastikan query mengambil kolom checkpoint dan fallback HRIS; jalankan check backend/frontend dan build frontend.
