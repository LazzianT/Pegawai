# Export Excel Report Tugas Luar Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Tambahkan unduhan `.xlsx` untuk data report Tugas Luar yang sedang tampil.

**Architecture:** Frontend membuat workbook dari `rows` report yang sudah dimuat; tidak ada request atau perubahan backend. Gunakan dependency `xlsx`, tambahkan tombol unduh dan nama file berisi rentang tanggal.

**Tech Stack:** React 18, Vite, npm, SheetJS `xlsx`, self-check Node.

**Spec:** `docs/superpowers/specs/2026-11-23-travel-report-excel-design.md`

## Global Constraints

- Ekspor mandiri dan grup dari `rows` yang tampil, sesuai rentang aktif.
- Kolom mengikuti tabel report.
- Nama file memuat rentang tanggal.
- Tombol nonaktif saat loading/error/data kosong.
- Tidak ada perubahan backend atau dependency selain `xlsx`.

## Review Focus

- Nilai sel aman dan kolom konsisten dengan tabel: cek header/row ekspor.
- Nama file mencakup kedua tanggal filter: self-check fungsi nama file.
- Tidak bisa ekspor data kosong atau data rentang lama saat request berjalan: tombol disabled sesuai state.

---

### Task 1: Workbook export and UI

**Files:**
- Modify: `frontend/package.json`
- Modify: `frontend/src/pages/TravelReportPage.jsx`
- Test: `frontend/src/hr.check.mjs`

**Interfaces:**
- Tambahkan helper murni `buildTravelReportExportRows(rows)` di `frontend/src/hr.js`, menghasilkan array object dengan kolom `NIP`, `Nama`, `Departemen`, `Tanggal Berangkat`, `Jam Berangkat`, `Tanggal Kembali`, `Jam Kembali`.
- Tambahkan helper `travelReportFileName(startDate, endDate)` menghasilkan `report-tugas-luar-<startDate>-<endDate>.xlsx`.

- [ ] Tambah self-check sebelum implementasi: helper export memetakan row mandiri/grup; filename memuat tanggal mulai/selesai. Jalankan `npm run check`, pastikan gagal karena helper belum ada.
- [ ] Tambah dependency `xlsx` ke `frontend/package.json` menggunakan npm.
- [ ] Implementasikan kedua helper murni di `frontend/src/hr.js`; tanggal dan jam mengikuti nilai row yang sudah diformat oleh `mapTravelReportRow`.
- [ ] Tambah tombol `Export Excel` di `TravelReportPage.jsx`; saat diklik buat worksheet/workbook dengan `XLSX.utils.json_to_sheet`, `XLSX.utils.book_new`, `XLSX.utils.book_append_sheet`, lalu `XLSX.writeFile`.
- [ ] Disable tombol ketika `state !== 'ready'`, ada `error`, `rangeError`, atau `rows.length === 0`.
- [ ] Jalankan `npm run check` dan `npm run build`; keduanya harus lulus.

### Task 2: Full verification

**Files:** none

- [ ] Jalankan `git diff --check` dari root.
- [ ] Pastikan hanya frontend/package lock, helper, halaman, tes, serta dokumen desain/plan berubah; tidak ada backend change untuk fitur ekspor.
