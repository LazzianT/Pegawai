# Cooldown pengingat Tugas Luar

## Tujuan
Cegah spam WhatsApp dengan cooldown 15 menit. Pengingat pertama tersedia 15 menit setelah pengajuan dibuat; pengingat berikutnya tersedia 15 menit setelah pengingat terakhir berhasil dikirim.

## Cakupan
Backend menegakkan batas untuk tugas luar mandiri dan group. Frontend menonaktifkan tombol selama cooldown serta menampilkan alasan/waktu tunggu. Pengingat gagal kirim tidak memulai cooldown.

## Pendekatan
- Backend + SQL Server: otoritatif, lintas perangkat, dapat mencegah request bersamaan. Dipilih pengguna.
- Frontend saja: mudah dilewati dan tidak aman dari perangkat/request lain; tidak dipilih.

## Penyimpanan dan aturan
Gunakan `dbo.hris_Travel_Reminder(ReminderKey, LastSentAtUtc)` yang telah dibuat operator. Kunci mandiri memakai ID perjalanan; kunci group menyertakan kode group dan versi aktif agar revisi tidak berbagi cooldown. Waktu submit awal dibaca dari `hris_Travel.InpDate` atau timestamp pembuatan versi group. Backend memakai waktu server/DB konsisten; hanya menetapkan `LastSentAtUtc` setelah WhatsApp berhasil dikirim. Pengecekan dan reservasi harus atomik agar request bersamaan tidak mengirim duplikat.

## Batasan dan non-tujuan
Tidak mengubah skema selain memakai tabel yang telah dibuat. Tidak mengubah alur persetujuan atau isi pesan WhatsApp. Waktu tunggu dihitung server-side; UI hanya presentasi. Verifikasi butuh DB/WhatsApp dev untuk uji integrasi.

## Catatan implementasi
Pastikan tipe dan zona waktu kolom `InpDate` serta timestamp pembuatan versi sebelum membandingkannya dengan UTC; jika tidak kompatibel, gunakan satu basis waktu SQL yang konsisten dan jangan mengasumsikan UTC.