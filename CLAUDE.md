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
| Auth      | Supabase Auth — email/password, `@supabase/ssr` for cookie sessions |
| Charts    | Recharts                                |
| Dates     | date-fns                                |
| i18n      | next-intl (Tamil + English)             |
| WhatsApp  | Meta WhatsApp Cloud API (Graph API) — no BSP |
| AI        | Vercel AI Gateway + AI SDK (`claude-sonnet-4-6`) — WhatsApp intake classification |

```bash
npm run dev        # localhost:3000
npm run build
npm run type-check # tsc --noEmit
npm run lint
```

---

## Personas & Access

| Persona     | Who                      | Login                               | Created by              |
|-------------|--------------------------|-------------------------------------|-------------------------|
| `citizen`   | General public           | None — ticket ID only               | Self (public form)      |
| `mla_admin` | MLA office staff         | Full access                         | Manual seed / dashboard |
| `officer`   | Government dept officer  | Own assigned tickets only           | MLA admin via Officers page |
| `volunteer` | Party booth worker       | Submit on behalf, surveys, verify   | MLA admin via Volunteers page |

### Persona provisioning (Supabase Auth)

- All staff accounts (mla_admin, officer, volunteer) are created by the MLA admin — **no self-signup**.
- When MLA admin adds an officer or volunteer via the portal:
  1. `supabase.auth.admin.createUser()` creates a row in `auth.users` with `user_metadata.role = 'officer'|'volunteer'`.
  2. The returned UUID is immediately saved as `user_id` in the `officers` or `volunteers` table.
  3. The account is active instantly — no email verification needed.
- MLA admin accounts are provisioned manually via the Supabase dashboard or a seed script and have a row in `mla_admins`.
- Deleting an officer/volunteer from the portal also deletes their `auth.users` row.

### Role enforcement

- `middleware.ts` reads the Supabase session JWT on every request.
- `user.user_metadata.role` determines access:
  - `mla_admin` → full portal access, lands on `/portal/dashboard`
  - `officer` → restricted to `/portal/my-tickets/**`, redirected if they try to access other portal routes
  - `volunteer` → restricted to `/portal/submit-behalf`, redirected if they try to access other portal routes
- Unauthenticated users hitting any `/portal/**` route are redirected to `/login`.
- Already signed-in users hitting `/login` are redirected to their role home.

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

1. Client components and pages import **only** from `@/lib/api`. Never from `lib/services`, `lib/supabase`, or any Supabase package. **Exception:** Next.js server-side `page.tsx` files may call services directly to avoid unnecessary HTTP round trips (e.g. `getPublicStats()` in `app/(public)/page.tsx`).
2. Use `<PersonaGate allowed={['mla_admin']}>` around restricted UI — on buttons and columns, not just whole pages.
3. i18n deferred to a later module — building in English only for now. No hardcoded Tamil strings in components yet.
4. Public pages (`/`, `/track`, `/transparency`) require zero login.
5. Officer and volunteer screens are mobile-first: large tap targets, one primary action visible at a time.
6. Status badges use solid background colors only — no opacity washes.
7. No `console.log` in any component.
8. Ward field is required on every complaint form.

---

## Backend Rules

1. `lib/services/*.ts` files are the **only** place Supabase is called.
2. Services are **never** imported anywhere except inside `app/api/**/route.ts` and server-side `page.tsx` files.
3. `lib/supabase/server.ts` is **never** imported anywhere except inside `lib/services/`.
4. Every service function returns typed data or throws — never returns raw Supabase responses.
5. Ticket ID generation lives in `lib/services/ticketing.ts`. Format: `TVK-{DEPT}-{YYYY}-{000000}`.
6. SLA deadlines are computed in `lib/services/sla.ts` using thresholds from `lib/sla-config.ts`.
7. **Auth pattern**: server components and actions call `getCurrentUser()` from `lib/services/auth` to get the current user. Never call Clerk helpers — they are fully removed.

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
| `whatsapp.ts`     | `api.whatsapp.outbound()`, `.retry()` — admin send visibility |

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

Legend: ✅ built | 🔜 planned

```
middleware.ts                               ✅ Supabase Auth — protects /portal/*, role-based routing, public routes open
custom-worker.ts                            ✅ Cloudflare Worker entry — OpenNext fetch + scheduled() cron handler (SLA escalation)

app/
  layout.tsx                                ✅ Root layout — Geist fonts (no auth provider needed)
  globals.css                               ✅ TVK CSS variable overrides

  (public)/
    layout.tsx                              ✅ Public layout — PublicHeader + TVKFooter
    page.tsx                                ✅ Landing page — stats + ComplaintForm
    track/page.tsx                          ✅ Ticket tracker — search + status timeline
    transparency/page.tsx                   ✅ Public governance stats — resolution rate, SLA, trends

  (auth)/
    layout.tsx                              ✅ Centered auth layout
    login/page.tsx                          ✅ Custom email+password form → role-based redirect after login

  (portal)/
    layout.tsx                              ✅ Wraps PortalShell (sidebar + header)
    portal/
      dashboard/page.tsx                    ✅ Placeholder → 🔜 KPI cards + charts
      complaints/page.tsx                   🔜 Complaints list with filters
      complaints/[id]/page.tsx              🔜 Complaint detail — assign, status, notes
      escalations/page.tsx                  🔜 SLA-breached tickets
      officers/page.tsx                     🔜 Add/view officers
      volunteers/page.tsx                   🔜 Manage volunteers
      broadcasts/page.tsx                   🔜 Broadcast list
      broadcasts/new/page.tsx               🔜 Compose broadcast
      analytics/page.tsx                    🔜 Charts and reports
      my-tickets/page.tsx                   🔜 Officer: own assigned tickets
      submit-behalf/page.tsx                🔜 Volunteer: submit on behalf

  api/
    public/submit/route.ts                  ✅ No auth — citizen submission
    public/track/route.ts                   ✅ No auth — ticket lookup
    public/stats/route.ts                   ✅ No auth — public counts
    uploads/route.ts                        ✅ Signed upload URL
    uploads/confirm/route.ts                ✅ Save media record after upload
    complaints/route.ts                     🔜 List + filter complaints
    complaints/[id]/route.ts                🔜 Single complaint detail
    complaints/[id]/assign/route.ts         🔜 Assign officer
    complaints/[id]/status/route.ts         🔜 Update status
    complaints/[id]/escalate/route.ts       🔜 Escalate ticket
    complaints/[id]/close/route.ts          🔜 Close ticket
    officers/route.ts                       🔜 List + create officers
    officers/[id]/route.ts                  🔜 Officer detail
    volunteers/route.ts                     🔜 List + create volunteers
    broadcasts/route.ts                     🔜 List + send broadcasts
    analytics/route.ts                      🔜 Dashboard metrics
    whatsapp/webhook/route.ts               🔜 No auth — Meta inbound (GET verify + POST messages), signature-validated
    whatsapp/outbound/route.ts              🔜 Admin: failed sends list + retry

components/
  layout/
    TVKLogo.tsx                             ✅
    TVKFooter.tsx                           ✅
    PublicHeader.tsx                        ✅ Desktop nav + mobile hamburger
    MobileMenu.tsx                          ✅ Mobile nav drawer (public)
    PortalShell.tsx                         ✅ Portal sidebar + header + mobile drawer

  complaints/
    ComplaintForm.tsx                       ✅
    CategorySelector.tsx                    ✅
    GPSLocationField.tsx                    ✅ GPS capture with 300s timeout
    MediaUploadField.tsx                    ✅
    VoiceRecordField.tsx                    ✅ Max 300s recording
    TicketReceipt.tsx                       ✅
    StatusTimeline.tsx                      ✅
    ComplaintList.tsx                       🔜
    ComplaintCard.tsx                       🔜
    ComplaintDetail.tsx                     🔜
    AssignOfficerModal.tsx                  🔜
    EscalateModal.tsx                       🔜
    CloseTicketForm.tsx                     🔜
    BeforeAfterPhotos.tsx                   🔜

  analytics/
    DashboardKPIs.tsx                       🔜
    ComplaintsByWard.tsx                    🔜
    ComplaintsByDepartment.tsx              🔜
    SLAViolationsChart.tsx                  🔜
    ResolutionTrendChart.tsx                🔜
    TopProblemAreas.tsx                     🔜
    OfficerResponseTable.tsx                🔜

  broadcasts/
    BroadcastComposer.tsx                   🔜
    BroadcastList.tsx                       🔜
    BroadcastCard.tsx                       🔜

  officer/
    MyTicketQueue.tsx                       🔜
    TicketCard.tsx                          🔜
    UpdateProgressForm.tsx                  🔜
    ProofUploadForm.tsx                     🔜

  volunteer/
    SubmitOnBehalfForm.tsx                  🔜
    SurveyForm.tsx                          🔜
    WorkVerificationForm.tsx                🔜

  whatsapp/
    OutboundStatusPanel.tsx                 🔜 Admin: WhatsApp delivery status + failed-send retry

  public/
    PublicStats.tsx                         ✅ Live counts from DB
    TicketSearchForm.tsx                    ✅ Ticket ID search input
    MonthlyTrendChart.tsx                   ✅ Submitted vs resolved line chart (6 months)

  shared/
    StatusBadge.tsx                         ✅ Complaint status pill
    PersonaGate.tsx                         🔜
    PriorityBadge.tsx                       🔜
    MapLink.tsx                             🔜
    MediaViewer.tsx                         🔜
    TicketIdBadge.tsx                       🔜

  ui/                                       ← Shadcn — do not modify

lib/
  api/
    client.ts                               ✅ fetchApi() — server uses NEXT_PUBLIC_APP_URL (wrangler.jsonc var)
    errors.ts                               ✅ ApiError class
    route-helpers.ts                        ✅ apiError() for route handlers
    types.ts                                ✅ All shared types
    index.ts                                ✅ Aggregates all namespaces
    public.ts                               ✅ submit(), track(), stats()
    uploads.ts                              ✅ getSignedUrl(), confirm()
    complaints.ts                           🔜
    officers.ts                             🔜
    volunteers.ts                           🔜
    broadcasts.ts                           🔜
    analytics.ts                            🔜
    notifications.ts                        🔜
    whatsapp.ts                             🔜 outbound(), retry() — admin send visibility

  services/
    complaints.ts                           ✅ submitComplaint, trackComplaint, getPublicStats, listComplaints, getComplaintByTicketId, assignOfficer, updateStatus
    ticketing.ts                            ✅ generateTicketId, derivePriority (by category)
    uploads.ts                              ✅ createSignedUploadUrl, saveComplaintMedia
    analytics.ts                            ✅ getDashboardMetrics()
    transparency.ts                         ✅ getTransparencyStats()
    officers.ts                             ✅ listOfficers, createOfficer, deleteOfficer
    volunteers.ts                           🔜
    broadcasts.ts                           🔜
    analytics.ts                            🔜
    notifications.ts                        🔜
    whatsapp.ts                             🔜 ONLY place Meta Graph API is called — verifyWebhook, validateSignature, parseInboundMessage, downloadMedia, sendText, sendTemplate
    wa-intake.ts                            🔜 Conversation state machine → reuses submitComplaint() (source='whatsapp')
    wa-ai.ts                                🔜 Classify dept/category/priority/summary + dedupe via AI Gateway

  supabase/
    server.ts                               ✅ createServerClient() — service role key | createSessionClient() — cookie-based session reads
    client.ts                               ✅ createClient() — browser client via @supabase/ssr

  services/
    auth.ts                                 ✅ getCurrentUser() — reads session, returns AppUser { id, email, role }

  sla-config.ts                             ✅ SLA_HOURS thresholds + computeSlaDeadline()
  utils.ts                                  ✅

supabase/
  schema.sql                                ✅ Full DB schema with trigger
                                            🔜 + complaints.source/sender_phone_hash/wa_message_id, wa_conversations, wa_outbound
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
received → assigned → in_progress → resolved → closed
               ↓ (SLA breached)
           escalated → urgent
```

Every status change writes to `status_history` and triggers a notification.

---

## Priority Assignment (`lib/services/ticketing.ts`)

Priority is derived by **category first**, department as fallback:

| Priority | Categories |
|----------|-----------|
| urgent | Dengue/fogging, Water contamination, Ambulance delays, Loose wires, Unsafe structures, Sewage overflow |
| high | Hospital issues, PHC staffing, Transformer issues, Voltage fluctuations, Waterlogging, Drainage, Pedestrian safety, Stray dogs, Mosquito issues |
| medium | Power cuts, Street lights, Damaged roads, Building repairs, Traffic diversions, Garbage, Encroachments |
| low | Medical camps, Construction nuisance, Dust/noise, Access issues, Park maintenance |

MLA office can override priority from the dashboard (planned).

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
- [ ] New strings in both `messages/en.json` and `messages/ta.json`
- [ ] TVK branding — no unbranded pages, no default Shadcn blue
- [ ] When renaming any value, constant, or status — grep the entire codebase first and update every occurrence. No stale references left behind.

---

## WhatsApp Intake (in active development — TVK-1)

WhatsApp is a **second intake channel** into the same grievance platform — not a separate product:

```
WhatsApp Cloud API → webhook → normalize → AI classify → submitComplaint() (source='whatsapp') → admin queue → status updates back
```

- Official **Meta WhatsApp Cloud API** directly — no BSP (WATI/AiSensy/Gupshup/Twilio).
- A WhatsApp grievance reuses the exact web-form path: `submitComplaint()`, `generateTicketId()`, `derivePriority()`, `computeSlaDeadline()`. Only provenance differs (`source`, `sender_phone_hash`, `wa_message_id`).
- Bot stays minimal — collect text + optional photo/location + ward + name, reply with ticket ID. **Not** a general chatbot.
- Outbound is **utility only** (received / assigned / resolved / more-info / admin reminders). No political or campaign broadcasts from this infra.
- 24h customer-service window: free-form replies in-window, pre-approved **templates** out-of-window.
- Never store raw phone numbers on `complaints` — only the HMAC `sender_phone_hash`. Raw number lives on `wa_conversations` solely for in-window replies.
- Full plan + phasing: Linear **TVK-1**.

---

## Out of Scope (Phase 2)

- AI chatbot intake (general-purpose conversational bot — WhatsApp AI is classification-only, behind the scenes)
- Emergency Mode
- SMS notifications
- Voice-assisted filing
