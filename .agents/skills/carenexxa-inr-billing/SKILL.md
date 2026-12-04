---
name: carenexxa-inr-billing
description: Use when modifying, debugging, or testing CareNexxa INR invoicing, line-item totals, full-payment recording, or standalone /bill A4 print output (BILL-01, BILL-02, BILL-03).
---

# CareNexxa INR Billing & A4 Print Workflow

Follow the PRD requirements in `CareNexxa/CareNexxa_PRD.md` for all invoicing, payment, and print preview tasks.

## Key Files
- `CareNexxa/src/components/HospitalBill.jsx` — Standalone `/bill` sample invoice and `?invoiceId=...` print view.
- `CareNexxa/src/pages/Dashboard.jsx` — Billing tab (visit selection, line-item creation, full payment).
- `CareNexxa/src/components/Navbar.jsx` & `CareNexxa/src/App.jsx` — Route chrome exclusion for `/bill`.
- `CareNexxa/src/index.css` — `.a4-paper`, `.print-content`, `.no-print`, and `@media print` rules.

## Rules & Acceptance Conditions
1. **Standalone Print (`BILL-01`)**:
   - `/bill` must render without the floating navbar or back-to-top button.
   - `Print / Save as PDF` triggers `window.print()`.
   - `@media print` must include `.print-content` / `.a4-paper` invoice content (hospital, patient, date, items, total) and hide `.no-print` controls.
2. **Per-Visit INR Invoicing (`BILL-02`)**:
   - Require positive whole quantities (`Number.isInteger(qty) && qty >= 1`) and nonnegative INR (`₹`) unit amounts (`rate >= 0`).
   - Enforce one invoice per visit; issuing again for the same visit must reference the existing invoice rather than creating a duplicate.
   - Unknown `invoiceId` parameters on `/bill` must render a recovery link back to Dashboard Billing.
   - Do not apply marketing subscription plan prices or demo tax/discount rules to patient bills.
3. **Full Payment Recording (`BILL-03`)**:
   - Support recording one full payment on an issued invoice (`paid = total`, `due = 0`, `status = 'Paid'`).
   - Repeated confirmation must be idempotent: keep balance at `₹0` and collected revenue unchanged.

## Verification
- Run `rg -n 'window\.print|@media print|print-content|a4-paper|HIDDEN_ROUTES' src` inside `CareNexxa/` to confirm print wiring.
- Run `npm run lint` and `npm run build` inside `CareNexxa/`.
- Report explicitly if live browser print-preview inspection was not executed.
