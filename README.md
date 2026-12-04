# CareNexxa — Hospital Management SaaS

CareNexxa is a modern, minimal **Hospital Management SaaS** web application designed for Indian clinics and hospitals, featuring a B2B SaaS landing page and a standalone, print-ready A4 INR (`₹`) invoice view.

> For product requirements, release phases, and front-desk pilot specifications, see [CareNexxa_PRD.md](./CareNexxa_PRD.md).

---

## How CareNexxa Works

CareNexxa connects every step of an outpatient visit—from **Front Desk** arrival to the **Waiting List**, **Doctor** consultation, **Final Bill Generation**, and **Admin** oversight—so clinics and small hospitals never lose track of a patient, slot, or rupee.

```text
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐     ┌──────────────────────┐
│  1. Front Desk  │ ──▶ │ 2. Waiting List │ ──▶ │    3. Doctor    │ ──▶ │ 4. Final Bill (INR)  │
│  Register &     │     │  Queue / Token  │     │  Consultation   │     │  Itemized ₹ Invoice  │
│  Book Slot      │     │  & Check-In     │     │  & Completion   │     │  Payment & A4 Print  │
└─────────────────┘     └─────────────────┘     └─────────────────┘     └──────────────────────┘
         │                       │                       │                         │
         └───────────────────────┴───────────────────────┴─────────────────────────┘
                                             │
                                             ▼
                         ┌───────────────────────────────────────┐
                         │        5. Admin (All Hospital Data)    │
                         │  Patients · Visits · Queues · Bills    │
                         │  Revenue Totals · Audit Logs · Roles   │
                         └───────────────────────────────────────┘
```

### End-to-End Clinic Workflow

1. **Front Desk (Patient Registration & Slot Booking)**:
   - Receptionists register a new patient once and receive a unique patient ID (`PAT-*`), or search an existing patient by name or ID.
   - Staff assign a doctor and book a conflict-free time window (`Asia/Kolkata`, `end > start`) with automatic overlap protection; cancelling a booking frees the slot immediately.
2. **Waiting List (Check-In & Live Queue)**:
   - When the patient arrives at the clinic, front-desk staff check them into the **Waiting List** for their assigned doctor (token/queue order, status tracking such as `Waiting` → `In Consultation` → `Completed`).
   - Reduces reception bottlenecks and keeps walk-ins and scheduled visits organized in one queue.
3. **Doctor (Consultation & Visit Handoff)**:
   - Doctors view their assigned waiting-list queue and scheduled visits in local time, call the next patient, complete the consultation, and mark the visit ready for billing (recording consultation/procedure items).
4. **Final Bill Generation (INR `₹` Invoice & A4 Print)**:
   - Billing opens directly for the completed visit (one invoice per visit) with positive whole-number quantities and nonnegative INR unit amounts.
   - Front-desk staff confirm full payment once (idempotent—no duplicate totals), and print or save a clean A4 (`210mm × 297mm`) receipt via `/bill` without website chrome or action buttons.
5. **Admin (All Data, Analytics & Access Control)**:
   - Hospital administrators have unified visibility across **all clinic data** in their isolated hospital workspace:
     - **Patient & Visit Records**: Complete registry, appointment history, cancellations, and waiting-list throughput.
     - **Financial & Billing Ledger**: Total billed, collected revenue (`₹`), unpaid/pending invoices, and per-doctor activity.
     - **Audit & Staff Governance**: Who issued each invoice or recorded each payment and when, plus role-based access control (`Front Desk Staff`, `Doctor`, `Hospital Admin`).

> **Current Repository Scope**: This repository currently serves the **CareNexxa B2B SaaS marketing site** (`/`) and the **standalone printable A4 INR invoice preview** (`/bill`). The full interactive waiting list, doctor queue, authenticated multi-hospital pilot persistence, and admin data console are defined in [CareNexxa_PRD.md](./CareNexxa_PRD.md).

---

## How We Help Clinics & Small Hospitals

Small hospitals, polyclinics, and single- or multi-doctor outpatient clinics often lose hours every day to manual registers, WhatsApp/spreadsheet scheduling, and handwritten bills. CareNexxa solves those exact bottlenecks:

- **Eliminates Paper Registers & Re-Entry**: Register a patient once instead of writing the same name, age, and phone number on separate appointment books and receipt pads.
- **Stops Doctor Double-Bookings**: Built-in per-doctor time-overlap protection prevents two patients from being booked into the same consultation slot.
- **Prevents Billing & Calculation Errors**: Itemized INR (`₹`) line items, tabular numeric alignment, and one-invoice-per-visit rules keep clinic revenue accurate and auditable.
- **Gives Patients Instant Professional Receipts**: Clinics can print or save clean A4 PDF invoices straight from the browser (`window.print()`) with zero extra software or printer middleware.
- **Works on Any Front-Desk Device**: Responsive layout adapts cleanly from `360px` mobile screens to desktop reception monitors, with zero heavy client setup.
- **Ready to Scale with Multi-Hospital Isolation**: Designed for one hospital workspace per clinic (while allowing a doctor or admin account to belong to multiple hospitals) and clear role separation.

### Who Uses CareNexxa

| Role | Daily Job | Outcome with CareNexxa |
|---|---|---|
| **Front-Desk Staff / Receptionist** | Register patients, book doctor visits, collect fees, print bills | Faster check-in, zero double-booked slots, and accurate A4 INR receipts |
| **Doctors** | Review assigned patient visits and daily clinic schedule | Clear visibility into upcoming patients and local `Asia/Kolkata` visit times |
| **Hospital Administrator / Owner** | Track clinic revenue, monitor activity, and manage staff access | Reliable totals tied directly to clinic records with role-based control |

---

## Features

- **Minimal Sticky Navigation (`Navbar.jsx`)**:
  - Full-width translucent top bar with scroll-spy active underline (`framer-motion` `layoutId`), responsive mobile menu below `860px`, and a `Book Demo` CTA scrolling smoothly to `#contact`.
  - Automatically hidden on `/bill` and in print media.
- **Fast-Loading Video Hero (`Home.jsx`)**:
  - Preloaded FastStart MP4 (`public/videos/hero-bg.mp4`, ~1.2 MB) paired with an instant first-frame poster (`public/videos/hero-poster.jpg`, ~31 KB) and directional frosted-glass readability scrim.
- **Smooth Scrolling & Motion (`App.jsx`, `Home.jsx`)**:
  - Top scroll-progress indicator (`useScroll` + `useSpring`), smooth anchor scrolling with navbar offset (`-76px`), subtle Hero scroll parallax, staggered `whileInView` section reveals, and `prefers-reduced-motion` support via `<MotionConfig reducedMotion="user">`.
- **SaaS Landing Sections (`Home.jsx`)**:
  - **Why CareNexxa (`#about`)**: Hospital-scoped workspace highlights and 4 core workflow pillars (`01 Single-Pass Intake`, `02 Conflict-Free Slots`, `03 Accurate INR Billing`, `04 Clean A4 Receipts`).
  - **Platform Modules (`#services`)**: 4 module cards (`Patient Registry`, `Visit Scheduling`, `INR Billing & Print`, `Operations Overview`).
  - **Subscription Plans (`#plans`)**: Blurred/masked upcoming SaaS tiers with a `"Plans Not Revealed Yet"` overlay and `Book Demo` CTA.
  - **Support Contact (`#contact`)**: 2-column layout with direct contact links (`connect@carenexxa.com`, `+91 87 67 87 8004`, `Cerebrum IT Park, B3, Pune, India`) and a validated inquiry form preparing a `mailto:` draft.
  - **Footer**: Conversion CTA banner, 4-column navigation/platform links, and copyright bar.
- **Printable A4 INR Invoice (`/bill` · `HospitalBill.jsx`)**:
  - Lazy-loaded standalone A4 (`210mm × 297mm`) hospital invoice template with INR (`₹`) formatting, `Print / Save as PDF` (`window.print()`), and `@media print` rules that omit action controls and site chrome.

---

## Tech Stack

| Layer | Technology |
|---|---|
| UI Library | React `^19.2.4` |
| Routing | React Router DOM `^6.22.3` |
| Animations | Framer Motion `^12.38.0` |
| Icons | Lucide React `^0.475.0` |
| Build Tool | Vite `^8.0.1` |
| Linting | ESLint `^9.39.4` (`@eslint/js`, `react-hooks`, `react-refresh`) |
| Typography | `Plus Jakarta Sans` (headings/brand) & `Inter` (UI/body, `tabular-nums`) |

---

## Project Structure

```text
CareNexxa/
├── CareNexxa_PRD.md          # Product requirements & release checklist
├── GEMINI.md                 # Workspace agent rules
├── eslint.config.js          # ESLint flat config
├── index.html                # Entry HTML, Google Fonts, video/poster preloads
├── package.json              # Scripts & dependencies
├── vite.config.js            # Vite configuration
├── public/
│   ├── icons.svg
│   ├── logo.png              # Favicon
│   └── videos/
│       ├── hero-bg.mp4       # FastStart compressed hero background video
│       └── hero-poster.jpg   # First-frame poster fallback
└── src/
    ├── App.jsx               # Router, ScrollProgressBar, SmoothAnchorScroll, BackToTop
    ├── index.css             # Design tokens, layout, responsive & @media print styles
    ├── main.jsx              # React root mount
    ├── components/
    │   ├── HospitalBill.jsx  # Standalone printable A4 INR invoice (/bill)
    │   └── Navbar.jsx        # Minimal responsive top navigation bar
    └── pages/
        └── Home.jsx          # SaaS landing page (Hero, About, Modules, Plans, Contact, Footer)
```

---

## Routes

| Path | Component | Description |
|---|---|---|
| `/` | `Home` | Main CareNexxa SaaS landing page |
| `/bill` | `HospitalBill` | Standalone printable A4 INR invoice preview (navbar hidden) |
| `*` | `Navigate` | Redirects unknown paths back to `/` |

---

## Getting Started

Run all commands inside the `CareNexxa/` directory:

```bash
cd CareNexxa
npm install
```

### Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start Vite development server (`http://localhost:5173`) |
| `npm run lint` | Run ESLint across all `.js`/`.jsx` files |
| `npm run build` | Build production bundle into `dist/` |
| `npm run preview` | Preview the production `dist/` build locally |

---

## Contact

- **Email**: `connect@carenexxa.com`
- **Phone**: `+91 87 67 87 8004`
- **Location**: Cerebrum IT Park, B3, Pune, Maharashtra, India
