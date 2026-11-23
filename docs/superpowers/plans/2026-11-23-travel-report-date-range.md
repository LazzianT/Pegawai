# Rentang Tanggal Aktual Report Tugas Luar Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Filter report Tugas Luar dengan rentang inklusif tanggal keberangkatan aktual.

**Architecture:** Frontend mengirim `startDate` dan `endDate` ke endpoint yang sama. Backend memvalidasi rentang, lalu query terparameterisasi menyaring timestamp keberangkatan aktual; aturan akses, status approved, dan anggota grup aktif tetap.

**Tech Stack:** Express, SQL Server `mssql`, React, fetch, self-check Node bawaan.

**Spec:** `docs/superpowers/specs/2026-11-23-travel-report-date-range-design.md`

## Global Constraints

- Otorisasi server hanya DepartID `0300` atau `0400`.
- Tanggal aktual rentang inklusif; perjalanan individu mengambil `departureAt` aktual dari approval remark, grup mengambil `DepartureAt`.
- Grup tetap satu baris per anggota aktif; hanya perjalanan approved.
- Tanpa dependency baru.

## Review Focus

- Tanggal tidak valid atau rentang terbalik ditolak 400; test kedua kasus di `travelController.check.mjs`.
- Batas awal dan akhir inklusif, kedua parameter SQL terikat aman; cek query di `travelModel.check.mjs`.
- Perubahan rentang di UI mengirim nilai baru dan tidak menampilkan hasil rentang lama sebagai hasil terbaru; verifikasi lewat code check dan build.
- Rentang satu hari tetap valid; test validasi awal=akhir.
- Sumber tanggal tetap timestamp aktual, bukan tanggal rencana; cek query individu dan grup.

---

### Task 1: Backend validation and range query

**Files:**
- Modify: `backend/src/controllers/travelController.js`
- Test: `backend/src/controllers/travelController.check.mjs`
- Modify: `backend/src/models/travelModel.js`
- Test: `backend/src/models/travelModel.check.mjs`

**Interfaces:**
- Replace `validateTravelReportDate(value)` with `validateTravelReportRange(startDate, endDate)`; return `null` or an Indonesian validation message.
- Replace `getTravelReport(date)` with `getTravelReport(startDate, endDate)`.
- Route remains `GET /api/travel/report`, query keys become `startDate` and `endDate`.

- [ ] Add self-check assertions: both valid dates accepted; same-day range accepted; invalid calendar date rejected; reversed range rejected; query binds both dates with `sql.Date`; individual and group actual departure timestamps use `>= @StartDate` and `< DATEADD(day, 1, @EndDate)`.
- [ ] Run `node src/controllers/travelController.check.mjs` and `node src/models/travelModel.check.mjs`; confirm failures identify missing range behavior.
- [ ] Implement controller validation and pass both dates to model; preserve 400 on invalid input.
- [ ] Implement parameterized inclusive date bounds in both query branches; retain approved filters and active group member filter.
- [ ] Run the two self-checks; expect both pass.

### Task 2: Frontend date range

**Files:**
- Modify: `frontend/src/pages/TravelReportPage.jsx`
- Test: `frontend/src/hr.check.mjs` (source-level checks, matching existing project convention)

**Interfaces:**
- Query URL: `/travel/report?startDate=<YYYY-MM-DD>&endDate=<YYYY-MM-DD>`.
- Initial values: today for both bounds.

- [ ] Add checks for both date input labels and both query parameters.
- [ ] Run `npm run check`; confirm the new assertions fail before UI change.
- [ ] Replace single date state/input with start/end date state and send both values; show a local validation message and avoid request when `startDate > endDate`.
- [ ] Update empty-state copy to describe the selected range.
- [ ] Run `npm run check` and `npm run build`; expect pass.

### Task 3: Full verification

**Files:** none

- [ ] Run `npm test` in `backend/`.
- [ ] Run `npm run check` and `npm run build` in `frontend/`.
- [ ] Run `git diff --check` from repository root.
- [ ] Report that database-backed verification still requires the user's running backend/database if unavailable locally.
