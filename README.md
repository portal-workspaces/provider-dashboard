# MedVault Provider Dashboard

Clinician dashboard for patient management and clinical workflows, built with Next.js 14, React 18, and Tailwind CSS.

## Clinical Workflow Overview

The Provider Dashboard gives clinicians a unified interface for managing their daily clinical work:

- **Dashboard** -- At-a-glance view of today's schedule, patient queue, pending orders, and critical alerts requiring immediate attention.
- **Patient Roster** -- Searchable, sortable patient table with demographics, MRN, active conditions, allergies, and upcoming appointments. Powered by @tanstack/react-table with full pagination.
- **Patient Chart** -- Comprehensive patient view with tabbed navigation for vitals trending (recharts), lab results, active medications, clinical notes (SOAP format), imaging, and care plans.
- **Schedule** -- Day and week views of the provider's appointment calendar. Color-coded by appointment type (new patient, follow-up, urgent, telehealth, procedure). Supports drag-to-reschedule.
- **Clinical Orders** -- Create and manage lab orders, imaging orders, and referrals with ICD-10 diagnosis codes, urgency levels, and special instructions.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 14 (App Router, React Server Components) |
| UI | React 18, Tailwind CSS, Headless UI |
| Data tables | @tanstack/react-table v8 |
| Charts | Recharts |
| Server state | @tanstack/react-query v5 |
| Forms | react-hook-form + Zod validation |
| Language | TypeScript 5 |
| Testing | Jest + React Testing Library |

## Getting Started

### Prerequisites

- Node.js 20+
- npm, yarn, or pnpm

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `NEXT_PUBLIC_API_URL` | Base URL for the backend API | `/api` |
| `FHIR_BASE_URL` | FHIR server endpoint for API rewrites | `http://localhost:8080/fhir` |
| `EHR_API_URL` | EHR system API endpoint | `http://localhost:8081/api` |

### Running Tests

```bash
npm test
```

### Type Checking

```bash
npm run type-check
```

### Production Build

```bash
npm run build
npm start
```

### Docker

```bash
docker build -t medvault-provider-dashboard .
docker run -p 3000:3000 medvault-provider-dashboard
```

## Project Structure

```
src/
  app/
    layout.tsx          # Root layout with sidebar navigation and QueryClient provider
    page.tsx            # Dashboard home with stats, schedule, queue, and alerts
    patients/
      page.tsx          # Patient roster with @tanstack/react-table
      [id]/page.tsx     # Individual patient chart with tabbed interface
    schedule/
      page.tsx          # Provider schedule (day/week views)
    orders/
      page.tsx          # Clinical orders management
  components/
    PatientHeader.tsx   # Patient banner with demographics, allergies, conditions
    VitalsChart.tsx     # Recharts vitals trending (BP, HR, temp, weight)
    ClinicalNotes.tsx   # SOAP note composition with ICD-10/CPT code search
  lib/
    api.ts              # Typed API client for all clinical endpoints
  types/
    clinical.ts         # TypeScript types for all clinical data models
  __tests__/
    PatientRoster.test.tsx  # Patient search, sorting, pagination tests
```

## License

Proprietary -- MedVault Health, Inc.
