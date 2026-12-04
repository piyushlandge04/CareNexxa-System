# CareNexxa · Product requirements
Draft for review • 4 December 2026 • Product and engineering

## Product decision

Build one complete front-desk workflow first. A receptionist registers a patient once, schedules a visit and hands the patient an accurate, printable INR invoice. The demo should let someone try the whole journey with fictional records in one browser session. A later pilot should let authorized colleagues at the same hospital continue that work after sign-in and reload.

The supplied audit describes React screens for marketing, onboarding, dashboard and billing. It reports a successful production build and seven lint errors. Form submission opens the dashboard, dashboard tabs share one panel and the invoice shows sample defaults. The figures on the landing page are prototype copy. This document sets targets. It does not establish adoption, uptime or pilot readiness.

## Users and jobs

| User | Job | Observable outcome |
|---|---|---|
| Front-desk staff | Register a patient, book a time with a doctor and issue a bill | The same patient identifier carries through all three records |
| Doctor | Review assigned appointments | The schedule shows the patient and local visit time for each assigned appointment |
| Hospital administrator | Review activity and manage access | Totals match hospital records and role changes affect subsequent access |

The proposed pilot serves one hospital per workspace. One account can hold memberships in more than one hospital. The demo represents one fictional hospital. A first pilot excludes prescriptions, clinical notes, surgery or theatre scheduling, insurance claims, online collection, and SaaS subscription checkout. Marketing plan prices do not calculate patient bills.

## Reference journey

A staff member registers **Demo Patient A**, selects the returned patient ID, and books a visit with **Demo Doctor A**. From Billing, the staff member selects that visit, adds a ₹500 consultation and two ₹125 items, and issues the ₹750 invoice. Print preview shows the chosen hospital, patient, date, items and total. Recording a full payment of ₹750 changes the invoice to paid and updates the overview once. A second patient with the same display name remains a separate record.

## Release requirements

| ID | Release | Requirement and acceptance condition |
|---|---|---|
| UX-01 | Repair | From mobile and desktop, Home highlights correctly, About reaches the existing section, Login and Signup link both ways, and leaving Signup restores the previous page title. All visible CTAs have an honest destination or a clearly unavailable state. |
| UX-02 | Repair | Both forms identify demo access clearly. Avoid collecting credentials for simulated authentication. Hide unavailable Google and recovery actions or explain their availability. Demo sign-out clears the demo session. |
| BILL-01 | Repair | The standalone sample invoice opens without the floating navbar. Print / Save as PDF opens the system print dialog. The A4 preview includes invoice content and omits action controls. |
| PAT-01 | Demo | Staff can create a patient with a nonblank display name, receive a unique ID and find the record by name or ID. Invalid submission keeps the entered fields visible. |
| APT-01 | Demo | Staff choose an existing patient, doctor, start and end. End must follow start. Overlapping active bookings for the same doctor are rejected. Cancelling frees that time. |
| BILL-02 | Demo | Billing opens the selected visit. Positive whole quantities and nonnegative INR unit amounts yield a reproducible itemized total. Issuing twice for the same visit yields one invoice. Unknown IDs show a recovery link. |
| BILL-03 | Demo | Staff can record one full payment on an issued invoice. Repeated confirmation leaves the balance at zero and the collected amount unchanged. |
| DASH-01 | Demo | Patients, Appointments, Billing, Analytics and Settings each render an appropriate view. Overview links into those views. KPI cards and analytics derive from the same records. Settings may show read-only hospital details. |
| DASH-02 | Demo | At 360px and desktop width, navigation, registration and billing work with keyboard and touch. Search finds records or shows an empty result. Every exposed notification or quick action has a working result. |
| TEN-01 | Pilot | A signed-out user must sign in to reach dashboard or bill data. Hospital membership and role govern each read and write. Switching hospitals clears prior results and selection. |
| DATA-01 | Pilot | Authorized colleagues can retrieve saved records after reload. Concurrent bookings, invoice issuance and payment retries preserve the same rules as the demo. Failed saves leave the form available to retry. |
| OPS-01 | Pilot | A hospital administrator can review who issued an invoice or recorded a payment and when. A restore rehearsal recovers a fictional patient, visit and invoice together. |

## Success measures and release decisions

| Decision | Measure | Proposed target |
|---|---|---|
| Move from repair to demo work | Lint, production build and the navigation and print checks in QA | All pass on the candidate revision |
| Accept the demo | Five first-time testers try the reference journey using fictional data and no coaching | At least four finish within five minutes. All completed invoices match the expected amount |
| Start a hospital pilot | Role, persistence, concurrency, restore and cross-hospital checks against the chosen backend | All required pilot cases pass. Capture the revision, environment and results |

These are proposed thresholds. No user study or release test has been run as part of this pack.

## Decisions to confirm

| Decision | Working assumption | Resolve before |
|---|---|---|
| Backend and identity | Use a relational model. Compare hosted Postgres with managed auth against an application API with Postgres. | Pilot implementation |
| Billing rules | One invoice per visit, INR, full payments only, no tax, discounts, reversals or partial payments in the demo. | Pilot billing design with the hospital |
| Scheduling | Half-open intervals, one doctor per visit, Asia/Kolkata for the demo. | Pilot onboarding |
| Operational scope | Dashboard may show a labelled empty admissions panel. Inpatient admission and surgery workflows need separate requirements. | Advertising those workflows |
| Pilot data governance | Hospital owner to define access responsibilities, retention periods, invoice numbering and permitted exports. | Use of real records |

Use [the roadmap](ROADMAP.md) to pick a deliverable and [the QA plan](QA.md) to verify it.
