# SDD ledger — plan: docs/superpowers/plans/2026-11-23-travel-report-checkpoint-return.md

- Pre-flight: one task; report query interface remains `tanggalKembali`/`jamKembali`, report consumer unchanged.
- Task 1 RED: `npm test` failed at assertion that requested checkpoint-first fallback did not exist.
- Task 1 GREEN: query now OUTER APPLYs latest non-null ReturnedDate checkpoint and COALESCEs checkpoint before HRIS. Backend `npm test` passed; frontend `npm run check` and `npm run build` passed; `git diff --check` clean.
- Verification limit: SQL Server runtime query not executed; DB connectivity/schema cannot be validated from self-check.
