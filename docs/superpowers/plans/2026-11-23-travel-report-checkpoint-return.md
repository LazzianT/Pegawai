# Travel Report Checkpoint Return Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Report tugas luar menampilkan tanggal/jam kepulangan Security bila tersedia, dengan fallback ke data HRIS lama.

**Architecture:** Ubah hanya query `getTravelReport()` pada model backend. `OUTER APPLY` mengambil checkpoint kepulangan terbaru per `TravelId`; `COALESCE` memilih kolom checkpoint sebelum `hris_Travel.EndDate/EndTime`. Pertahankan perilaku laporan grup.

**Tech Stack:** Node.js, SQL Server query, Node assert self-check.

**Spec:** `docs/superpowers/specs/2026-11-23-travel-report-checkpoint-return-design.md`

## Global Constraints

- Tidak mengubah penulisan data Security atau schema DB.
- Checkpoint adalah sumber utama; HRIS fallback untuk data lama.
- Berlaku untuk report mandiri; grup tidak berubah.

## Review Focus

- Tidak ada checkpoint: fallback HRIS tetap tampil.
- Checkpoint terbaru ada: kolom checkpoint dipilih.
- Report grup tetap memakai `DepartureAt` dan kolom kembali `NULL`.

---

### Task 1: Report mandiri gunakan checkpoint kepulangan

**Files:**
- Modify: `backend/src/models/travelModel.js` di `getTravelReport()`
- Test: `backend/src/models/travelModel.check.mjs`

**Interfaces:**
- Query tetap menghasilkan `tanggalKembali` dan `jamKembali` untuk frontend.
- Data checkpoint diambil berdasarkan `TravelId = t.Id`, urutan terbaru `Id DESC`.

- [ ] **Step 1: Tambah assertion self-check** memastikan query report memilih `COALESCE(cp.ReturnedDate, t.EndDate)` dan `COALESCE(cp.ReturnedTime, t.EndTime)`, serta subquery checkpoint terurut `Id DESC`.
- [ ] **Step 2: Jalankan `npm test` di `backend` dan pastikan gagal pada assertion baru.**
- [ ] **Step 3: Tambahkan `OUTER APPLY` checkpoint terbaru di query mandiri `getTravelReport()`; gunakan checkpoint sebagai nilai utama dan HRIS sebagai fallback. Jangan ubah query grup.**
- [ ] **Step 4: Jalankan `npm test` di `backend`; pastikan self-check lulus.**
- [ ] **Step 5: Jalankan `npm run check` dan `npm run build` di `frontend`, lalu `git diff --check`.**
