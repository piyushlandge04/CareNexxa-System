---
name: carenexxa-tenancy-pilot
description: Use when implementing or reviewing CareNexxa authentication (UX-01, UX-02), multi-hospital workspace isolation, role-based access, persistent backend storage, or audit/restore readiness (TEN-01, DATA-01, OPS-01).
---

# CareNexxa Auth, Tenancy & Pilot Readiness

Follow `CareNexxa/CareNexxa_PRD.md` whenever working on sign-in, session boundaries, hospital switching, backend persistence, or audit logging.

## Key Files
- `CareNexxa/src/pages/Login.jsx` & `CareNexxa/src/pages/Signup.jsx` — Demo session entry, bidirectional links, and title restoration.
- `CareNexxa/src/utils/demoStore.js` — Current browser-local demo session and storage abstraction.

## Rules & Acceptance Conditions
1. **Honest Demo Auth (`UX-01`, `UX-02`)**:
   - Clearly label demo access as fictional browser-session data.
   - Do not collect passwords or real credentials for simulated authentication.
   - Hide or clearly explain unavailable Google SSO and password recovery controls.
   - Demo sign-out must clear the active demo session; leaving `/signup` must restore the prior `document.title`.
2. **Pilot Tenancy & Auth (`TEN-01`)**:
   - Signed-out users must not access `/dashboard` or `/bill` hospital data.
   - Serve one hospital per workspace while allowing one account to hold memberships across multiple hospitals.
   - Enforce hospital membership and role (`Front Desk Staff`, `Doctor`, `Hospital Admin`) on every read and write.
   - Switching hospitals must clear prior query results and active selections.
3. **Persistence & Operations (`DATA-01`, `OPS-01`)**:
   - Back pilot storage with relational persistence (e.g., Postgres) preserving reload durability, overlap guards, single-invoice-per-visit, and idempotent payment rules under concurrency.
   - Record who issued each invoice or recorded each payment and when.
   - Exclude prescriptions, clinical notes, surgery/theatre scheduling, insurance claims, online payment collection, and SaaS subscription checkout from the first pilot.

## Verification
- Run `npm run lint` and `npm run build` inside `CareNexxa/`.
- Verify signed-out access redirects/blocks, role enforcement, cross-hospital isolation, and restore rehearsal before any pilot sign-off.
