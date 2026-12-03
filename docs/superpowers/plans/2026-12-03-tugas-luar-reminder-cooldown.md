# Tugas Luar Reminder Cooldown Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Enforce a 15-minute cooldown on travel reminders, starting 15 minutes after submission and resetting after each successful reminder.

**Architecture:** Backend owns cooldown decisions and persists successful-send timestamps in the operator-created `dbo.hris_Travel_Reminder` table. Frontend requests eligibility for each row, disables unavailable reminder buttons, and displays the server-provided retry time. Reminder sends must be serialized per reminder key so concurrent requests cannot both send.

**Tech Stack:** Existing Node.js/Express, SQL Server (`mssql`), React/Vite, native `fetch`; no new dependencies.

**Spec:** `docs/superpowers/specs/2026-12-03-tugas-luar-reminder-cooldown-design.md`

## Global Constraints

- Cooldown is 15 minutes from submission for first reminder, then 15 minutes from last successful reminder.
- Backend is authoritative; frontend is presentation only.
- Use existing `dbo.hris_Travel_Reminder(ReminderKey, LastSentAtUtc)` table.
- Cover standalone travel IDs and versioned group IDs.
- Failed WhatsApp sends do not start cooldown.
- Do not modify unrelated functionality or add dependencies.

## Review Focus

- Exact boundary at 15 minutes; test unavailable at 14:59, available at 15:00.
- WhatsApp failure leaves `LastSentAtUtc` unchanged.
- Concurrent reminder requests for the same key send at most once.
- Group revisions use separate keys; old versions cannot remind.
- Existing pending/ownership/approver eligibility checks remain enforced.

---

### Task 1: Add backend cooldown persistence and eligibility

**Files:**
- Modify: `backend/src/models/travelModel.js`
- Modify: `backend/src/models/travelGroupModel.js`
- Test: `backend/src/models/travelModel.check.mjs`
- Test: `backend/src/models/travelGroupModel.check.mjs`

**Interfaces:**
- `sendTravelReminder(travelId, ownerNIP)` and `sendGroupTravelReminder(groupId, actorNIP)` retain current interfaces and return `sent`, `not_ready`, `not_found`, `cooldown`, or `send_failed`; `cooldown` includes `retryAt`.

- [ ] Add self-check assertions for cooldown boundary arithmetic and distinct group-version reminder keys; run both check scripts and confirm failure.
- [ ] Implement pure helper(s) for remaining cooldown time and stable reminder keys; first-send baseline uses `hris_Travel.InpDate` for standalone and `hris_Travel_Group_Version.CreatedAt` for group.
- [ ] Implement per-key SQL transaction/locking: validate eligible current request, reject before 15 minutes, prevent concurrent sends, send WhatsApp, then upsert `LastSentAtUtc` only on success. Keep SQL timestamps on one consistent server-side clock basis.
- [ ] Run `node backend/src/models/travelModel.check.mjs` and `node backend/src/models/travelGroupModel.check.mjs`; expect PASS.
- [ ] Run existing backend test/check commands; expect PASS.

### Task 2: Surface cooldown to frontend

**Files:**
- Modify: `backend/src/controllers/travelController.js`
- Modify: `frontend/src/pages/TugasLuarPage.jsx`
- Test: `backend/src/controllers/travelController.check.mjs`
- Test: `frontend/src/hr.check.mjs` or existing frontend self-check coverage

**Interfaces:**
- Existing `POST /travel/reminder` returns HTTP 429 with `{ error, retryAt }` for cooldown; successful response remains `{ success: true }`.
- Frontend parses the existing API error shape and displays the cooldown message inline.

- [ ] Add controller assertion for cooldown-to-429 response; run check and confirm failure.
- [ ] Map `cooldown` model result to HTTP 429 including `retryAt`; preserve other response mappings.
- [ ] Update reminder UI to handle cooldown response, disable button until server retry time, and display remaining time or retry time; do not rely on local-only persistence.
- [ ] Run `node backend/src/controllers/travelController.check.mjs` and `npm run check` in `frontend`; expect PASS.
- [ ] Run backend and frontend build/check commands; expect PASS.

### Task 3: Verify integrated behavior

**Files:** No additional files unless a failing check requires targeted fix.

- [ ] With SQL Server and WhatsApp test integration, submit standalone travel request; verify first reminder rejected before 15 minutes, accepted at 15 minutes.
- [ ] Send reminder successfully; verify another request is rejected for 15 minutes, including from a second session.
- [ ] Repeat with group version; verify revised version has its own submission baseline and prior version is not eligible.
- [ ] Force WhatsApp send failure; verify no timestamp update and retry remains possible.
- [ ] Verify request without auth still follows existing auth behavior.
