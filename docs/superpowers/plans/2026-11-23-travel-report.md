# Report Tugas Luar Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Tambahkan menu Report Tugas Luar untuk pengguna DepartID 0300/0400 dengan baris real per karyawan yang telah disetujui dan tercatat berangkat.

**Architecture:** Endpoint GET backend terautentikasi memeriksa DepartID dari data pegawai di server, menerima tanggal keberangkatan, lalu membaca checkpoint mandiri dan grup dengan query parameterized. Frontend menampilkan menu hanya untuk departemen yang berhak, memilih tanggal, mengambil endpoint, lalu menampilkan data dan error.

**Tech Stack:** Express, SQL Server `mssql`, React, Vite, fetch, CSS yang sudah terpasang; tanpa dependency baru.

**Spec:** `docs/superpowers/specs/2026-11-19-travel-report-design.md`

## Global Constraints

- Endpoint report wajib autentikasi JWT dan otorisasi server hanya DepartID `0300` atau `0400`.
- Report hanya memasukkan perjalanan approved dengan keberangkatan aktual tercatat; filter tanggal adalah tanggal aktual keberangkatan.
- Pengajuan mandiri satu baris; perjalanan grup satu baris per anggota aktif.
- Field keluaran: NIP, nama, departemen, tanggal/jam keberangkatan aktual, tanggal/jam kepulangan aktual; kosong bila belum kembali.
- SQL memakai parameter, baca tabel/view existing saja; tanpa perubahan schema atau dependency.
- Frontend menu disembunyikan bagi departemen lain; backend tetap sumber otorisasi.

## Review Focus

- Departemen diambil dari database, tidak dipercaya dari user/JWT frontend: test departemen diizinkan dan ditolak.
- Input tanggal invalid atau kosong: test 400; valid tanggal: batas rentang satu hari inklusif.
- Perjalanan approved tanpa checkpoint keberangkatan: dikecualikan.
- Group dengan beberapa anggota aktif: tiap anggota tepat satu baris; anggota tidak aktif tak muncul.
- Karyawan belum kembali: jam/tanggal pulang null; UI tampilkan em dash.

---

## File Structure

- Modify `backend/src/models/travelModel.js`: query report lintas data mandiri dan grup; helper export bila perlu untuk self-check.
- Modify `backend/src/controllers/travelController.js`: validasi tanggal/DepartID dan handler report.
- Modify `backend/src/routes/travelRoutes.js`: register authenticated `GET /travel/report` before parameterized routes.
- Modify `backend/src/models/travelModel.check.mjs` and `backend/src/controllers/travelController.check.mjs`: assert query/authorization/validation contract following existing self-check convention.
- Create `frontend/src/pages/TravelReportPage.jsx`: date selector, loading/error/empty/table states, API call.
- Modify `frontend/src/pages/DashboardPage.jsx`: capability-gated nav item, icon, route state and page render.
- Modify `frontend/src/hr.js`, `frontend/src/hr.check.mjs`: route mapping and pure mapping/filter helpers plus checks.
- Modify `frontend/src/index.css`: responsive report table styles.

## Task 1: Backend report query and access boundary

**Files:**
- Modify: `backend/src/models/travelModel.js`
- Modify: `backend/src/controllers/travelController.js`
- Modify: `backend/src/routes/travelRoutes.js`
- Modify: `backend/src/models/travelModel.check.mjs`
- Create/Modify: `backend/src/controllers/travelController.check.mjs`

**Interfaces:**
- Produces `getTravelReport(date) -> Promise<rows>` in model.
- Produces authenticated `GET /travel/report?date=YYYY-MM-DD`; response `{ data: [{ nip, nama, departemen, tanggalBerangkat, jamBerangkat, tanggalKembali, jamKembali }] }`.

- [ ] **Step 1: Add failing self-checks** for valid/invalid date validation, allowed/denied `DepartID`, and SQL query invariants (parameterized date, approved, non-null departure, active group members).
- [ ] **Step 2: Run backend self-checks** with `node src/controllers/travelController.check.mjs` from `backend`; confirm failure before implementation.
- [ ] **Step 3: Implement model query.** Bind `@Date` as SQL date; source individual rows from approved `hris_Travel` joined employee and latest checkpoint; source group rows from latest approved version, active members, employee and version `DepartureAt`. Filter on actual departure date. Return explicit projected columns only. Do not include planned-only records.
- [ ] **Step 4: Implement endpoint authorization.** Validate strict `YYYY-MM-DD` calendar date. Resolve caller's `DepartID` through `BMC.dbo.hris_Employee` in server-side model, return 403 unless exactly `0300` or `0400`; then query report. Never trust client department.
- [ ] **Step 5: Register route after `router.use(authenticate)` and before `/groups/:code`** as `GET /report`.
- [ ] **Step 6: Run backend checks** `node src/controllers/travelController.check.mjs` and `node src/models/travelModel.check.mjs`; expected all pass.

## Task 2: Frontend page, access-aware menu, and checks

**Files:**
- Create: `frontend/src/pages/TravelReportPage.jsx`
- Modify: `frontend/src/pages/DashboardPage.jsx`
- Modify: `frontend/src/hr.js`
- Modify: `frontend/src/hr.check.mjs`
- Modify: `frontend/src/index.css`

**Interfaces:**
- Page consumes `{ token }`, requests `GET /travel/report?date=YYYY-MM-DD` through existing `api` helper.
- Route label `Report Tugas Luar`, path `/report-tugas-luar`.

- [ ] **Step 1: Add failing helper assertions** for report route mapping, strict date validation, and report row formatting including null return time.
- [ ] **Step 2: Run `npm run check`** from `frontend`; confirm new assertions fail.
- [ ] **Step 3: Implement route mapping** in existing `PAGE_ROUTES`; add `report` icon and menu item only when `user.departID` is `0300`/`0400` (confirm user object source; if login response omits it, expose it using existing profile endpoint rather than trusting role/department label).
- [ ] **Step 4: Implement report page** with native date input, default today, inline loading/error/empty states, fetch on date change, compact accessible table, id-ID display, actual data only, and `—` for missing return values.
- [ ] **Step 5: Add mobile table/card responsive styles** using existing CSS conventions, no hex values in JSX.
- [ ] **Step 6: Run `npm run check` and `npm run build`** from `frontend`; expected pass.

## Task 3: End-to-end verification

**Files:** none unless fixes required.

- [ ] Run backend self-checks and frontend `npm run check` and `npm run build`.
- [ ] With backend and database available, call endpoint as 0300/0400 and verify actual departed individual and group records for a selected day.
- [ ] Verify non-authorized department receives 403, missing/invalid date receives 400, and unauthenticated request receives 401.
- [ ] Verify non-authorized UI lacks the menu; authorized UI handles no results and null return fields.
- [ ] Record manual DB-backed test limitation if live credentials/database are unavailable; do not claim live data verification without evidence.
