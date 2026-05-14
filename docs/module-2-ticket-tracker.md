# Module 2 — Public Ticket Tracker (/track)

## What it does
Citizens enter their ticket ID to see the full complaint status, department info, SLA deadline, and a step-by-step status timeline. No login required.

## Status
✅ Complete

## Files Created

### App
| File | Purpose |
|------|---------|
| `app/(public)/track/page.tsx` | Server page — reads ?ticket_id= from URL, fetches and renders |

### Components
| File | Purpose |
|------|---------|
| `components/public/TicketSearchForm.tsx` | Client search input — navigates to /track?ticket_id= on submit |
| `components/complaints/StatusTimeline.tsx` | Visual timeline of status history with dates and roles |
| `components/shared/StatusBadge.tsx` | Reusable status pill — used across portal and public pages |

## Key Decisions
- Page is a **server component** — fetches data at request time via `trackComplaint()` service directly (no HTTP round trip)
- Search works via **URL query param** (`?ticket_id=`) — shareable, back-button safe, no client-side fetch
- Input auto-uppercases ticket ID before navigating
- SLA breach detection — shows red warning if deadline passed and status isn't resolved/closed

## How it works
1. Citizen visits `/track`
2. Enters ticket ID in search box → hits Track
3. Page navigates to `/track?ticket_id=TVK-EB-2026-001234`
4. Server reads `searchParams.ticket_id` → calls `trackComplaint()` → renders results
5. If not found → shows "Ticket not found" error card

## Status Timeline Display
Each `status_history` row shown as:
- Dot (red = current, green = completed)
- Status label (e.g. "Assigned to Officer")
- Date + time + role who changed it
- Optional note from officer

## Business Rules
- GPS coordinates render as a "View on map" Google Maps link
- Location text shown if no GPS coordinates
- All timestamps shown in local format (d MMM yyyy, h:mm a)
