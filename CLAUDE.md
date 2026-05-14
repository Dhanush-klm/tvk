# CLAUDE.md — TVK Makkal Sevai (TVK மக்கள் சேவை)

## Project Overview

A civic grievance management platform for the TVK MLA constituency office.
Citizens submit complaints in Tamil or English. The MLA office routes them to
government departments. Officers action and close tickets. Citizens track status
publicly by ticket ID — no account needed.

---

## TVK Brand Identity

| Token                | Hex       | Usage                                        |
|----------------------|-----------|----------------------------------------------|
| `--tvk-red`          | `#B71C1C` | Sidebar, header, primary buttons             |
| `--tvk-yellow`       | `#FFD700` | Active nav, highlights, progress indicators  |
| `--tvk-red-dark`     | `#7F1212` | Hover states                                 |
| `--tvk-yellow-light` | `#FFF8DC` | Card backgrounds, info panels                |

- App name on every page: **TVK Makkal Sevai / TVK மக்கள் சேவை**
- Footer on all pages: *"Tamilaga Vettri Kazhagam — Serving the People"*
- No default Shadcn blue anywhere. Override via `globals.css` only. Never edit `components/ui/`.

---

## Tech Stack

| Layer     | Technology                              |
|-----------|-----------------------------------------|
| Framework | Next.js 16 (App Router)                 |
| Language  | TypeScript 5 (strict mode)              |
| Styling   | Tailwind CSS v4 + Shadcn UI (TVK theme) |
| Icons     | Lucide React                            |
| Backend   | Supabase (PostgreSQL + Auth + Storage)  |
| Charts    | Recharts                                |
| Dates     | date-fns                                |
| i18n      | next-intl (Tamil + English)             |

```bash
npm run dev        # localhost:3000
npm run build
npm run type-check # tsc --noEmit
npm run lint
```

---

## Personas & Access

| Persona     | Who                      | Login                               |
|-------------|--------------------------|-------------------------------------|
| `citizen`   | General public           | None — ticket ID only               |
| `mla_admin` | MLA office staff         | Full access                         |
| `officer`   | Government dept officer  | Own assigned tickets only           |
| `volunteer` | Party booth worker       | Submit on behalf, surveys, verify   |

| Screen            | citizen    | mla_admin | officer | volunteer |
|-------------------|------------|-----------|---------|-----------|
| Submit Complaint  | ✓ (public) | ✓         | —       | ✓         |
| Track Complaint   | ✓ (public) | ✓         | —       | ✓         |
| Transparency Page | ✓ (public) | ✓         | —       | —         |
| Dashboard         | —          | ✓         | —       | —         |
| All Complaints    | —          | ✓         | —       | —         |
| Complaint Detail  | —          | ✓         | own     | —         |
| Analytics         | —          | ✓         | —       | —         |
| Broadcasts        | —          | ✓ (send)  | —       | view      |
| Officers          | —          | ✓         | —       | —         |
| Volunteers        | —          | ✓         | —       | —         |
| Escalations       | —          | ✓         | —       | —         |
| My Tickets        | —          | —         | ✓       | —         |
| Submit on Behalf  | —          | —         | —       | ✓         |

---

## Architecture — Three Layers, Hard Boundaries

```
┌──────────────────────────────────────────┐
│  FRONTEND                                │
│  components/, app/(public)/, app/(portal)│
│  Imports ONLY from: @/lib/api            │
└──────────────┬───────────────────────────┘
               │ fetch()
┌──────────────▼───────────────────────────┐
│  INTEGRATION (BFF)                       │
│  app/api/**/route.ts                     │
│  Imports ONLY from: @/lib/services/*     │
└──────────────┬───────────────────────────┘
               │
┌──────────────▼───────────────────────────┐
│  BACKEND                                 │
│  lib/services/*.ts                       │
│  Imports ONLY from: @/lib/supabase/server│
└──────────────────────────────────────────┘
```

---

## Frontend Rules

1. Components and pages import **only** from `@/lib/api`. Never from `lib/services`, `lib/supabase`, or any Supabase package.
2. Use `<PersonaGate allowed={['mla_admin']}>` around restricted UI — on buttons and columns, not just whole pages.
3. All user-visible strings come from `lib/i18n/en.ts` or `lib/i18n/ta.ts`. No hardcoded strings in components.
4. Public pages (`/`, `/track`, `/transparency`) require zero login.
5. Officer and volunteer screens are mobile-first: large tap targets, one primary action visible at a time.
6. Status badges use solid background colors only — no opacity washes.
7. No `console.log` in any component.
8. Ward field is required on every complaint form.

---

## Backend Rules

1. `lib/services/*.ts` files are the **only** place Supabase is called.
2. Services are **never** imported anywhere except inside `app/api/**/route.ts`.
3. `lib/supabase/server.ts` is **never** imported anywhere except inside `lib/services/`.
4. Every service function returns typed data or throws — never returns raw Supabase responses.
5. Ticket ID generation lives in `lib/services/ticketing.ts`. Format: `TVK-{DEPT}-{YYYY}-{000000}`.
6. SLA deadlines are computed in `lib/services/sla.ts` using thresholds from `lib/sla-config.ts`.

---

## Integration (BFF) Rules

1. Every route handler uses `apiError()` from `lib/api/route-helpers.ts` for all error responses.
2. Every non-2xx response has exactly this shape:
   ```typescript
   { error: { code: string; message: string } }
   ```
3. Public routes (`app/api/public/**`) skip auth middleware — citizen submission and ticket tracking are unauthenticated.
4. Upload routes return a Supabase Storage signed URL — the browser uploads directly to storage, never through the route handler.
5. Route handlers validate input before calling services. Bad input returns 400 via `apiError()`.

### API Client Files (`lib/api/`)

| File              | Purpose                                                        |
|-------------------|----------------------------------------------------------------|
| `client.ts`       | `fetchApi()` — base URL, auth headers, ApiError parsing        |
| `errors.ts`       | `ApiError` class with `status`, `code`, `message`             |
| `route-helpers.ts`| `apiError(code, message, status)` for route handlers          |
| `types.ts`        | All shared request/response interfaces                         |
| `index.ts`        | Aggregates all namespaces into `api.*`                         |
| `public.ts`       | `api.public.submit()`, `.track()`, `.stats()` — no auth       |
| `complaints.ts`   | `api.complaints.list()`, `.get()`, `.assign()`, `.escalate()` |
| `officers.ts`     | `api.officers.*`                                               |
| `volunteers.ts`   | `api.volunteers.*`                                             |
| `broadcasts.ts`   | `api.broadcasts.*`                                             |
| `analytics.ts`    | `api.analytics.*`                                              |
| `notifications.ts`| `api.notifications.*`                                         |
| `uploads.ts`      | `api.uploads.getSignedUrl()`                                   |

---

## Authoring Order — Every Time, No Exceptions

```
1. TYPES    → lib/api/types.ts          (define the data shape)
2. CLIENT   → lib/api/{resource}.ts     (the function components call)
3. ROUTE    → app/api/{resource}/route.ts  (BFF endpoint, calls service)
4. SERVICE  → lib/services/{resource}.ts   (Supabase query)
5. UI       → components/{resource}/    (imports only from @/lib/api)
```

---

## Common Mistakes to Avoid

| Mistake | Rule |
|---------|------|
| Importing Supabase in a component | Never. All data goes through `@/lib/api` |
| Importing a service in a component | Never. Services are backend-only |
| Hardcoding a string in a component | Always use `lib/i18n/en.ts` + `lib/i18n/ta.ts` |
| Adding Tamil transliteration | Use actual Tamil Unicode script |
| Raw Supabase response returned from service | Services return typed data only |
| Skipping `apiError()` in a route handler | All errors must use the standard shape |
| Building UI before the API client method exists | Follow authoring order |
| Using default Shadcn blue | Override with TVK palette via `globals.css` |
| Missing ward field on a complaint | Ward is required — it drives ward analytics |

---

## Folder Structure

```
app/
  (public)/
    layout.tsx                    ← TVK public layout (header + footer, no sidebar)
    page.tsx                      ← Complaint submission form
    track/page.tsx                ← Ticket ID lookup + status timeline
    transparency/page.tsx         ← Public governance stats

  (auth)/
    login/page.tsx
    layout.tsx

  (portal)/
    layout.tsx                    ← TVK sidebar + header + persona check
    dashboard/page.tsx
    complaints/page.tsx
    complaints/[id]/page.tsx
    my-tickets/page.tsx
    analytics/page.tsx
    broadcasts/page.tsx
    broadcasts/new/page.tsx
    officers/page.tsx
    volunteers/page.tsx
    escalations/page.tsx
    submit-behalf/page.tsx
    profile/page.tsx

  api/
    public/submit/route.ts        ← No auth
    public/track/route.ts         ← No auth
    public/stats/route.ts         ← No auth
    complaints/route.ts
    complaints/[id]/route.ts
    complaints/[id]/assign/route.ts
    complaints/[id]/status/route.ts
    complaints/[id]/escalate/route.ts
    complaints/[id]/close/route.ts
    officers/route.ts
    officers/[id]/route.ts
    volunteers/route.ts
    volunteers/[id]/route.ts
    broadcasts/route.ts
    broadcasts/[id]/route.ts
    analytics/route.ts
    notifications/route.ts
    uploads/route.ts

  layout.tsx
  globals.css

components/
  layout/
    Sidebar.tsx
    PortalHeader.tsx
    PublicHeader.tsx
    NotificationBell.tsx
    LanguageToggle.tsx
    TVKLogo.tsx
    TVKFooter.tsx
    PersonaLayout.tsx

  complaints/
    ComplaintForm.tsx
    CategorySelector.tsx
    MediaUploadField.tsx
    GPSLocationField.tsx
    VoiceRecordField.tsx
    ComplaintList.tsx
    ComplaintCard.tsx
    ComplaintDetail.tsx
    StatusTimeline.tsx
    TicketReceipt.tsx
    AssignOfficerModal.tsx
    EscalateModal.tsx
    CloseTicketForm.tsx
    BeforeAfterPhotos.tsx

  analytics/
    DashboardKPIs.tsx
    ComplaintsByWard.tsx
    ComplaintsByDepartment.tsx
    SLAViolationsChart.tsx
    ResolutionTrendChart.tsx
    TopProblemAreas.tsx
    OfficerResponseTable.tsx

  broadcasts/
    BroadcastComposer.tsx
    BroadcastList.tsx
    BroadcastCard.tsx

  officer/
    MyTicketQueue.tsx
    TicketCard.tsx
    UpdateProgressForm.tsx
    ProofUploadForm.tsx

  volunteer/
    SubmitOnBehalfForm.tsx
    SurveyForm.tsx
    WorkVerificationForm.tsx

  public/
    PublicTracker.tsx
    TransparencyStats.tsx
    SubmissionSuccess.tsx

  shared/
    PersonaGate.tsx
    StatusBadge.tsx
    PriorityBadge.tsx
    MapLink.tsx
    MediaViewer.tsx
    TicketIdBadge.tsx

  ui/                             ← Shadcn — do not modify

lib/
  api/                            ← (see table above)
  services/
    complaints.ts
    officers.ts
    volunteers.ts
    broadcasts.ts
    analytics.ts
    notifications.ts
    uploads.ts
    sla.ts
    ticketing.ts
  supabase/
    server.ts
    client.ts
  i18n/
    en.ts
    ta.ts
    index.ts
  roles.ts
  sla-config.ts
  utils.ts

hooks/
  useComplaints.ts
  useMyTickets.ts
  useAnalytics.ts
  useNotifications.ts
  useBroadcasts.ts
```

---

## Complaint Categories

| Department              | Sub-types                                                                                         |
|-------------------------|---------------------------------------------------------------------------------------------------|
| Health                  | Hospital issues, PHC staffing, ambulance delays, dengue/fogging, water contamination, medical camps |
| EB (Electricity Board)  | Power cuts, broken street lights, transformer issues, loose wires, voltage fluctuations           |
| PWD – Buildings & Roads | Damaged roads, waterlogging, building repairs, drainage, unsafe structures                        |
| Metro                   | Traffic diversions, construction nuisance, dust/noise, access issues, pedestrian safety           |
| Corporation             | Garbage collection, sewage overflow, stray dogs, mosquito issues, park maintenance, encroachments |

---

## Complaint Status Flow

```
submitted → assigned → in_progress → resolved → closed
                ↓ (SLA breached)
            escalated → urgent
```

Every status change writes to `status_history` and triggers a notification.

---

## SLA Thresholds (`lib/sla-config.ts`)

| Priority | Deadline  |
|----------|-----------|
| urgent   | 24 hours  |
| high     | 3 days    |
| medium   | 7 days    |
| low      | 14 days   |

---

## GPS & Media

- GPS captured via browser on "Use My Location" → saved to `complaints.gps_lat/lng`
- Map links: `https://maps.google.com/?q={lat},{lng}` or `?q={address}` fallback
- Images: JPG/PNG/WebP | Video: MP4 max 50 MB | Voice: MP3/WAV max 10 MB
- Citizen uploads → bucket: `complaint-media` | Officer proof → bucket: `officer-proof`
- Signed upload URLs from `app/api/uploads/route.ts` only — browser uploads directly to storage

---

## Pre-Commit Checklist

- [ ] `npm run type-check` passes
- [ ] `npm run lint` passes
- [ ] No `console.log` or debug statements
- [ ] No secrets or `.env` values committed
- [ ] BFF boundary not violated
- [ ] New strings in both `lib/i18n/en.ts` and `lib/i18n/ta.ts`
- [ ] TVK branding — no unbranded pages, no default Shadcn blue

---

## Out of Scope (Phase 2)

- WhatsApp integration
- AI chatbot intake
- Emergency Mode
- SMS notifications
- Voice-assisted filing
