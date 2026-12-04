---
description: CareNexxa project rules, PRD summary, release requirements, and delivery guidelines.
---

# CareNexxa · Workspace Rules & Product Context

Sources: [README.md](./README.md), [CareNexxa_PRD.md](./CareNexxa_PRD.md), and the CareNexxa agent skills in [.agents/skills/](./.agents/skills/):
- `gemini-efficient-delivery` ([SKILL.md](./.agents/skills/gemini-efficient-delivery/SKILL.md))
- `carenexxa-frontdesk-dashboard` ([SKILL.md](./.agents/skills/carenexxa-frontdesk-dashboard/SKILL.md))
- `carenexxa-inr-billing` ([SKILL.md](./.agents/skills/carenexxa-inr-billing/SKILL.md))
- `carenexxa-tenancy-pilot` ([SKILL.md](./.agents/skills/carenexxa-tenancy-pilot/SKILL.md))

## Product Decision & Scope
- **Build one complete front-desk workflow first**: register a patient once, schedule a visit with a doctor, and issue an accurate, printable **INR (`₹`)** invoice.
- **Demo**: runs with fictional records in one browser session representing one fictional hospital.
- **Pilot**: serves one hospital per workspace (one account can hold memberships in multiple hospitals) with persistent backend storage and role-based access.
- **First-pilot exclusions**: prescriptions, clinical notes, surgery/theatre scheduling, insurance claims, online payment collection, and SaaS subscription checkout. Marketing plan prices do not calculate patient bills.

## Reference Front-Desk Journey
1. Register **Demo Patient A** (nonblank display name → unique patient ID; duplicate display names remain separate records).
2. Book a visit with **Demo Doctor A** using half-open time intervals (`end > start`, reject overlapping active bookings for the same doctor, `Asia/Kolkata` for demo).
3. In Billing, select the visit, add positive whole quantities and nonnegative INR unit amounts (e.g., `₹500` consultation + `2 × ₹125` = `₹750` invoice; one invoice per visit).
4. Print preview omits action controls and navbar, and displays hospital, patient, date, items, and total.
5. Recording one full payment changes the invoice to paid and updates the overview once (idempotent on repeated confirmation; no tax, discounts, reversals, or partial payments in demo).

## Release Requirements Checklist
- **Repair**:
  - `UX-01`: Mobile & desktop `Home` active highlight, `About` reaches `#about`, `Login` ↔ `Signup` bidirectional links, leaving `Signup` restores title, honest CTA destinations/unavailable states.
  - `UX-02`: Clearly label demo access; avoid collecting credentials for simulated auth; hide or explain unavailable Google/password-recovery actions; demo sign-out clears demo session.
  - `BILL-01`: Standalone `/bill` opens without floating navbar; Print / Save as PDF triggers system print dialog; A4 preview includes invoice content and omits action controls.
- **Demo**:
  - `PAT-01`: Create patient with unique ID, search by name/ID, preserve entered fields on invalid submission.
  - `APT-01`: Schedule visit with overlap guard and cancellation freeing the slot.
  - `BILL-02`, `BILL-03`: Per-visit INR invoicing, reproducible totals, unknown ID recovery link, single full-payment recording.
  - `DASH-01`, `DASH-02`: Working `Patients`, `Appointments`, `Billing`, `Analytics`, `Settings` views; KPIs derived from records; labeled empty admissions panel allowed; usable at `360px` and desktop width with keyboard/touch.
- **Pilot**:
  - `TEN-01`: Signed-out users cannot access dashboard/bill data; hospital membership & role govern reads/writes; switching hospitals clears prior state.
  - `DATA-01`, `OPS-01`: Relational persistence across reload, concurrency safety, audit trail (who/when for invoices & payments), and restore rehearsal.

## Delivery Workflow
- Use the `gemini-efficient-delivery` skill for CareNexxa coding, debugging, review, and documentation tasks.
- Always reference [CareNexxa_PRD.md](./CareNexxa_PRD.md) before modifying requirements-driven flows (`UX-*`, `PAT-*`, `APT-*`, `BILL-*`, `DASH-*`, `TEN-*`, `DATA-*`, `OPS-*`), and verify changes with `npm run lint` and `npm run build` inside `CareNexxa/`.
