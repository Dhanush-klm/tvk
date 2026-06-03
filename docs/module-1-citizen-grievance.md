# Module 1 — Citizen Grievance Submission

## What it does
Citizens submit complaints publicly (no login). System auto-generates a ticket ID, priority, and SLA deadline. Files (photos, video, voice) are uploaded directly to Supabase Storage.

## Status
✅ Complete

## Files Created

### App
| File | Purpose |
|------|---------|
| `app/(public)/layout.tsx` | Public layout — PublicHeader + TVKFooter |
| `app/(public)/page.tsx` | Landing page — live stats + ComplaintForm |
| `app/api/public/submit/route.ts` | POST — receives complaint, returns ticket ID |
| `app/api/public/stats/route.ts` | GET — returns live complaint counts |
| `app/api/uploads/route.ts` | POST — returns signed Supabase Storage URL |
| `app/api/uploads/confirm/route.ts` | POST — saves media record after upload |

### Components
| File | Purpose |
|------|---------|
| `components/layout/TVKLogo.tsx` | TVK branding logo |
| `components/layout/TVKFooter.tsx` | Footer with party tagline |
| `components/layout/PublicHeader.tsx` | Red header — desktop nav + mobile hamburger |
| `components/layout/MobileMenu.tsx` | Mobile drawer nav |
| `components/complaints/ComplaintForm.tsx` | Full complaint form with all fields |
| `components/complaints/CategorySelector.tsx` | Two-step dept → category selector |
| `components/complaints/GPSLocationField.tsx` | GPS capture + text fallback |
| `components/complaints/MediaUploadField.tsx` | Multi-file photo/video picker |
| `components/complaints/VoiceRecordField.tsx` | In-browser voice recorder (max 300s) |
| `components/complaints/TicketReceipt.tsx` | Post-submit receipt with ticket ID |
| `components/public/PublicStats.tsx` | Live stats bar (fetched server-side) |

### Lib
| File | Purpose |
|------|---------|
| `lib/api/types.ts` | All shared TypeScript types |
| `lib/api/client.ts` | fetchApi() base client |
| `lib/api/errors.ts` | ApiError class |
| `lib/api/route-helpers.ts` | apiError() for route handlers |
| `lib/api/public.ts` | publicApi.submit(), .track(), .stats() |
| `lib/api/uploads.ts` | uploadsApi.getSignedUrl(), .confirm() |
| `lib/api/index.ts` | Aggregates all API exports |
| `lib/services/complaints.ts` | submitComplaint(), trackComplaint(), getPublicStats() |
| `lib/services/ticketing.ts` | generateTicketId(), derivePriority() |
| `lib/services/uploads.ts` | createSignedUploadUrl(), saveComplaintMedia() |
| `lib/supabase/server.ts` | createServerClient() — service role key |
| `lib/supabase/client.ts` | supabaseClient — anon key |
| `lib/sla-config.ts` | SLA_HOURS thresholds + computeSlaDeadline() |
| `supabase/schema.sql` | Full DB schema + auto status_history trigger |

## Key Decisions
- Priority derived by **category** (not just department) — e.g. "Loose wires" = urgent, "Park maintenance" = low
- Voice recorded as `audio/webm` via MediaRecorder API — no external package
- GPS uses `enableHighAccuracy: false` + 300s timeout for faster mobile fix
- Files upload **directly to Supabase Storage** via signed URL — never through the server
- `PublicStats` fetches directly from service (not via HTTP) to avoid a base-URL dependency (NEXT_PUBLIC_APP_URL)
- DB trigger `record_initial_status()` auto-inserts first status_history row on insert

## API Endpoints
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/api/public/submit` | None | Submit complaint |
| GET | `/api/public/track?ticket_id=` | None | Track by ticket ID |
| GET | `/api/public/stats` | None | Live stats counts |
| POST | `/api/uploads` | None | Get signed upload URL |
| POST | `/api/uploads/confirm` | None | Confirm upload, save media record |

## Business Rules
- Ward is required on every submission
- Ticket ID format: `TVK-{DEPT}-{YYYY}-{000000}` (e.g. `TVK-EB-2026-001234`)
- SLA deadline computed from priority at submission time
- Voice file and media files combined at upload — same signed URL flow
