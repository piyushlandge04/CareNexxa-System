---
name: carenexxa-frontdesk-dashboard
description: Use when building, debugging, or verifying CareNexxa patient registration (PAT-01), doctor visit scheduling (APT-01), or dashboard navigation, search, KPIs, and mobile responsiveness (DASH-01, DASH-02).
---

# CareNexxa Front-Desk & Dashboard Workflow

Follow the PRD requirements in `CareNexxa/CareNexxa_PRD.md` for all patient, scheduling, and dashboard changes.

## Key Files
- `CareNexxa/src/pages/Dashboard.jsx` — Overview, Patients, Appointments, Billing, Analytics, Settings tabs, global search, and notifications.
- `CareNexxa/src/utils/demoStore.js` — Demo persistence, ID counters, `hasDoctorOverlap`, and `Asia/Kolkata` formatting.
- `CareNexxa/src/index.css` — Responsive dashboard layout (`360px` to desktop).

## Rules & Acceptance Conditions
1. **Patients (`PAT-01`)**:
   - Require a nonblank display name (`name.trim()`).
   - Generate a unique `PAT-*` ID for every record; duplicate display names must remain separate records.
   - Preserve entered form fields when validation fails.
   - Support searching patients by display name or ID.
2. **Appointments (`APT-01`)**:
   - Require an existing registered patient and doctor.
   - Enforce `endTime > startTime` using half-open intervals (`[start, end)`).
   - Reject overlapping active (non-cancelled) bookings for the same doctor.
   - Cancelling an appointment must immediately free that slot for rebooking.
   - Format demo timestamps in `Asia/Kolkata`.
3. **Dashboard & Responsiveness (`DASH-01`, `DASH-02`)**:
   - Render dedicated working views for `Overview`, `Patients`, `Appointments`, `Billing`, `Analytics`, and `Settings`.
   - Derive KPI cards and analytics directly from the active workspace records.
   - Keep an explicitly labeled empty `Inpatient Admissions` panel rather than fabricated admissions.
   - Ensure full keyboard and touch usability at `360px` and desktop widths, with working search, notifications, and quick actions.

## Verification
- Run `npm run lint` and `npm run build` inside `CareNexxa/`.
- Trace the end-to-end flow: register **Demo Patient A**, book **Demo Doctor A**, verify overlap rejection on the same window, cancel, and rebook.
