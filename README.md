# MedNexus — Intelligent Hospital Operations Platform

> **Intelligent Hospital Operations. One Connected Platform.**

**MedNexus** is an interactive, frontend-only healthcare SaaS demonstration platform built with React, Vite, and Tailwind CSS. It combines a public-facing healthcare technology website at `/` with a synchronized 12-module Hospital Management System administration console at `/dashboard`.

All CRUD operations, ward bed allocations, slot conflict checks, billing calculations, pharmacy stock adjustments, and analytics operate in local React state using realistic Indian hospital mock data—with no backend, database, external APIs, or persistent browser storage.

---

## Tech Stack

- **Framework & Build:** React 18 (`JSX` only), Vite 7
- **Routing:** React Router DOM v6
- **Styling & Typography:** Tailwind CSS (`Plus Jakarta Sans`, `Manrope`, `Inter`)
- **Icons & Motion:** Lucide React, Framer Motion
- **Charts & Visualizations:** Recharts
- **Forms & Dates:** React Hook Form, Day.js
- **Exports:** Custom CSV exporter + `jsPDF` & `jspdf-autotable` for landscape A4 billing PDF reports

---

## Application Routes & Modules

### Public Website
- **`/` (`LandingPage`)** — Commercial SaaS landing experience featuring a sticky transparent-to-blurred navbar, hero showcase with live console preview, demo statistics strip, editorial *About MedNexus* & *Hospital Leadership* photography sections, 10-module bento grid, browser-framed product visualization, 3-step *How It Works* + 6-stage clinical lifecycle, interactive platform highlights, walkthrough contact form, CTA banner, and footer.

### Hospital Administration Console
Wrapped in `AppLayout` (fixed `Topbar` with global `Ctrl K` search, breadcrumbs, alerts, and `Dr. S. Venkatesh` profile menu + collapsible `Sidebar` with mobile drawer):

| Route | Module | Key Capabilities |
| :--- | :--- | :--- |
| `/dashboard` | **Admin Overview** | 6 KPI cards, Patient & Revenue Recharts, Today's Appointments table, OP/IP operational overview, Department Performance chart, per-ward Bed Occupancy bars, Recent Activities feed, Quick Actions menu |
| `/patients` | **Patient Management** | Search, gender/blood-group/date filters, sorting, pagination, CSV export, registration/edit modal, delete confirmation |
| `/patients/:patientId` | **Patient Profile** | 7-tab EHR view: Personal & Medical, Appointments, OP Visits, IP Admissions, Prescriptions, Lab Reports, Billing History |
| `/doctors` | **Doctor Management** | Grid/table toggle, department/specialization/status filters, quick fee & duty status editor, doctor CRUD |
| `/doctors/:doctorId` | **Doctor Profile** | Credentials, weekly OP shift schedule, upcoming appointments, patient & IP statistics |
| `/appointments` | **Appointment Scheduling** | List & Calendar views, department-filtered available doctors, automatic duplicate doctor/date/slot conflict blocking, reschedule/complete/cancel |
| `/op-management` | **OP Management** | Walk-in registration, auto-generated `OP-YYYY-XXXX` tokens, symptoms, diagnosis, prescriptions, follow-ups |
| `/ip-management` | **IP Management** | Admit patients onto available/reserved beds, ward/bed transfers, discharge workflow releasing beds |
| `/ip-management/:admissionId` | **Admission Details** | Care plan progress editor, ward/bed transfer modal, clinical notes, discharge confirmation |
| `/bed-management` | **Bed & Ward Management** | Color-coded bed board across General Ward, ICU, Private Ward, Semi-Private Ward, and Emergency Ward with direct allocation & status control |
| `/pharmacy` | **Pharmacy Management** | SKU summary cards, category & stock status filters (`In Stock`, `Low Stock`, `Out of Stock`, `Expiring Soon`), inline stock adjustments, medicine CRUD |
| `/laboratory` | **Laboratory Management** | Diagnostic test orders, sample & test status tracking, dynamic sample result entry, clearly marked fictional printable sample lab reports |
| `/billing` | **Billing & Payments** | Revenue KPIs, multi-line GST invoice builder, partial/full payment recording (`UPI`, `Card`, `Cash`, `Bank Transfer`), printable tax invoice preview, landscape A4 PDF billing report download |
| `/analytics` | **Reports & Analytics** | Date-window & department filters driving patient demographics, revenue charts, doctor performance table, and CSV exports |
| `/settings` | **Platform Settings** | Live-updating Hospital Profile, Department management, Consultation & Tax defaults, Notification toggles, and Appearance preferences (table density & date format) |

---

## Synchronized State & Mock Data

`HospitalContext` (`src/context/HospitalContext.jsx`) coordinates shared in-memory state across modules:
- **Patient & Appointment Sync:** Registering patients or booking/completing appointments updates dashboard KPIs, activity feeds, and patient profiles immediately.
- **IP & Bed Sync:** Admitting an inpatient marks the chosen bed `Occupied` and updates patient status to `Admitted`; transferring wards swaps bed occupancy; discharging releases the allocated bed back to `Available`.
- **Billing & Pharmacy Sync:** Recording invoice payments updates collected totals and receivables; adjusting medicine quantities recalculates `In Stock`, `Low Stock`, and `Out of Stock` statuses.

Baseline dataset in `src/data/mockData.js` (for **MedNexus Multispeciality Hospital** across 8 departments):
- **22** Patients (`PAT-1001` – `PAT-1022`)
- **12** Doctors (`DOC-201` – `DOC-212`)
- **28** Appointments (`APT-4001` – `APT-4028`)
- **16** Inpatient Admissions (`ADM-3001` – `ADM-3016`)
- **36** Ward Beds across 5 wards
- **10** Outpatient Visits (`OP-5001` – `OP-5010`)
- **22** Pharmacy Medicines (`MED-6001` – `MED-6022`)
- **16** Laboratory Requests (`LAB-7001` – `LAB-7016`)
- **16** Billing Invoices (`INV-8001` – `INV-8016`) in Indian Rupees (`₹`)

---

## Project Structure

```text
├── index.html
├── package.json
├── postcss.config.js
├── tailwind.config.js
├── vite.config.js
├── public/
│   └── favicon.png
└── src/
    ├── App.jsx
    ├── index.css
    ├── main.jsx
    ├── assets/
    │   ├── mednexus-logo.png
    │   └── landing/
    │       ├── admin-operations.jpg
    │       ├── doctor-consultation.jpg
    │       ├── hospital-hero-bg.jpg
    │       └── mednexusimg.png
    ├── components/
    │   ├── common/
    │   │   ├── Avatar.jsx
    │   │   ├── Badge.jsx
    │   │   ├── ConfirmDialog.jsx
    │   │   ├── EmptyState.jsx
    │   │   ├── KpiCard.jsx
    │   │   ├── Modal.jsx
    │   │   ├── PageHeader.jsx
    │   │   └── ToastContainer.jsx
    │   ├── forms/
    │   │   ├── AppointmentFormModal.jsx
    │   │   ├── DoctorFormModal.jsx
    │   │   ├── InvoiceFormModal.jsx
    │   │   └── PatientFormModal.jsx
    │   ├── layout/
    │   │   ├── AppLayout.jsx
    │   │   ├── Sidebar.jsx
    │   │   └── Topbar.jsx
    │   └── tables/
    │       └── DataTable.jsx
    ├── context/
    │   └── HospitalContext.jsx
    ├── data/
    │   └── mockData.js
    ├── pages/
    │   ├── Analytics/AnalyticsPage.jsx
    │   ├── Appointments/AppointmentsPage.jsx
    │   ├── BedManagement/BedManagementPage.jsx
    │   ├── Billing/BillingPage.jsx
    │   ├── Dashboard/DashboardPage.jsx
    │   ├── Doctors/
    │   │   ├── DoctorProfilePage.jsx
    │   │   └── DoctorsPage.jsx
    │   ├── IPManagement/
    │   │   ├── AdmissionDetailsPage.jsx
    │   │   └── IPManagementPage.jsx
    │   ├── Laboratory/LaboratoryPage.jsx
    │   ├── Landing/
    │   │   ├── AboutAndModulesSection.jsx
    │   │   ├── HeroSection.jsx
    │   │   ├── HighlightsAndFooterSection.jsx
    │   │   ├── LandingNavbar.jsx
    │   │   ├── LandingPage.jsx
    │   │   └── SolutionsAndWorkflowSection.jsx
    │   ├── OPManagement/OPManagementPage.jsx
    │   ├── Patients/
    │   │   ├── PatientProfilePage.jsx
    │   │   └── PatientsPage.jsx
    │   ├── Pharmacy/PharmacyPage.jsx
    │   └── Settings/SettingsPage.jsx
    └── utils/
        ├── csvExport.js
        └── formatters.js
```

---

## Getting Started

```bash
# Install dependencies
npm install

# Start local development server
npm run dev

# Build production bundle
npm run build

# Preview production bundle locally
npm run preview
```

---

## Demo Notice

MedNexus is a frontend demonstration application. All patient identities, clinical diagnoses, laboratory test reports, and billing figures are fictional mock data stored exclusively in React state and reset on page refresh.
