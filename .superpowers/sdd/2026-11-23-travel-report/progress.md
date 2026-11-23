# SDD ledger — plan: docs/superpowers/plans/2026-11-23-travel-report.md

Pre-flight: Task 1 produces authenticated `/travel/report` data; Task 2 consumes route contract via existing `api` and report row shape. UI needs `DepartID`; login/profile currently omit it. Ruling: add `departID` to existing profile response and fetch it for menu gating — server report endpoint still independently authorizes; cost if wrong: extra profile request and menu delay.
