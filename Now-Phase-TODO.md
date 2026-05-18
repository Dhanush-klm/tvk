# Now-Phase TODO — TVK Makkal Sevai

Scope: everything in the [Client-Brief.md](./Client-Brief.md) **except** the modules the brief tagged "later phase":

- Module 6 (WhatsApp Integration) — phase 2
- Module 13 (Emergency Mode) — phase 3
- Module 7 optional ("voice-assisted complaint filing" as an AI-guided flow) — phase 2 alongside WhatsApp/chatbot

Everything below is open work needed to close the brief for an initial Maduravoyal launch. Priority labels: P0 = must-have, P1 = important, P2 = nice-to-have.

## P0 — must-have for v1 launch

These are blockers for being able to confidently launch the app to citizens of Maduravoyal.

### Citizen submission

| # | Item | Notes |
|---|------|-------|
| P0-3 | Add Maduravoyal constituency boundary check (warn if GPS clearly outside) | Soft warning, not a hard block. |
| P0-16 | Translate area names into Tamil i18n keys | `MADURAVOYAL_AREAS` is a hardcoded array in `ComplaintForm.tsx:39-60` + `VoiceComplaintForm.tsx:9-15`. Tamil users see English locality names. Move to `messages/ta.json` + `messages/en.json`. |
| P0-17 | Clean up stale "ward" placeholders | 3 leftover spots from the rename: `components/volunteer/SubmitOnBehalfForm.tsx`, `components/volunteer/AddVolunteerForm.tsx`, `components/voice-complaints/ConvertDrawer.tsx` — still show `Ward 5` placeholder / `wardPlaceholder` i18n key (now missing → undefined fallback). |

### Public progress tracker (Module 4)

| # | Item | Notes |
|---|------|-------|
| P0-4 | Decide + implement "sent to department" status (or relabel `submitted`→`received` and add `routed_to_dept` before `assigned`) | Decide with client first. |
| P0-5 | Confirm 5-stage timeline renders correctly on `/track` | Existing StatusTimeline likely needs label changes. |

### Escalation (Module 9)

| # | Item | Notes |
|---|------|-------|
| P0-6 | Wire MLA admin notification on escalation (insert into `notifications`) | Currently silent. |
| P0-7 | Decide "mark urgent" semantics + implement | Bump priority, or accept status='escalated' as urgent signal. |

### Officer workflow (Module 12)

| # | Item | Notes |
|---|------|-------|
| P0-8 | Explicit "Accept ticket" action on officer detail page | Currently implicit. |
| P0-9 | Explicit "Close ticket" action (separate from status='resolved') | Add a final close step + confirmation. |
| P0-10 | Verify proof-upload flow end-to-end on a real device | Code exists; needs QA. |

### Volunteer (Module 10)

| # | Item | Notes |
|---|------|-------|
| P0-11 | Volunteer "verify completed work" flow | Volunteer (or citizen) confirms after-photo matches reality; closes ticket. |

### MLA Dashboard analytics (Module 3) — core delays

| # | Item | Notes |
|---|------|-------|
| P0-12 | "Most delayed department" card | Data exists (SLA breaches by dept); just a new chart. |
| P0-13 | Officer responsiveness metric (median time-to-first-update per officer) | Confirm exact metric with client. |

### Branding (Maduravoyal-explicit)

| # | Item | Notes |
|---|------|-------|
| P0-15 | Surface MLA name + photo + contact details (footer + landing) | High trust ROI — single biggest remaining brand signal. |
| P0-18 | MLA name + photo card on landing page | `app/(public)/page.tsx` shows a "Maduravoyal MLA Constituency" badge but no named person. |
| P0-19 | MLA office address + phone in footer | `TVKFooter.tsx` carries tagline only. Add address line + phone + map link. |

## P1 — important, target same milestone if engineering capacity allows

### Citizen submission

| # | Item | Notes |
|---|------|-------|
| P1-1 | Auto-detect locality + landmark from GPS (reverse geocode) and pre-fill | Improves accuracy; needs a Maps API key (Google or OSM/Mapbox). |
| P1-2 | Citizen verification ping after officer marks resolved | "Is this fixed?" prompt with one-tap confirm/dispute. |

### MLA Dashboard analytics (Module 3) — remaining insight cards

| # | Item | Notes |
|---|------|-------|
| P1-3 | "Top 10 problem streets" — derive from GPS + street text + locality | Easier now that locality-first capture is in. |
| P1-4 | "Areas with most EB complaints" (dept × locality pivot) | New chart on dashboard. |
| P1-5 | Weekly spike alerts ("Health complaints spike this week") | Define threshold logic with client; passive card vs. push alert. |
| P1-6 | Repeat-complaint detection | Group by submitter phone + locality + category over a defined window; flag in list. |

### Volunteer (Module 10)

| # | Item | Notes |
|---|------|-------|
| P1-7 | Volunteer survey module (form builder or pre-defined survey types) | New entity. Schema needs client input. |
| P1-8 | "Upload local issues" — distinguish from "submit on behalf"? | Clarify with client; likely same form with a flag. |

### Transparency (Module 14)

| # | Item | Notes |
|---|------|-------|
| P1-9 | Ongoing-projects / completed-works tracker (new entity) | Admin CRUD + public showcase. Clarify source of data with client. |

### Broadcasts (Module 8)

| # | Item | Notes |
|---|------|-------|
| P1-10 | In-app broadcast channel polish (web push permission, mobile notification handling) | Foundation for WhatsApp later. |

## P2 — nice-to-have

| # | Item | Notes |
|---|------|-------|
| P2-1 | Admin UI to edit departments + categories (config-driven instead of code constants) | Currently constants in `lib/services/ticketing.ts`. |
| P2-2 | Admin UI to edit locality list | |
| P2-3 | Constituency-boundary visual map on transparency page (complaint density heatmap) | Strong political signal; needs map vendor. |
| P2-4 | Citizen-facing "what's the SLA for this category" hint on submit form | Sets expectations. |
| P2-5 | Bilingual SMS/email status updates (precursor to WhatsApp phase 2) | Twilio/MSG91 — verify need first. |
| P2-6 | Audit log viewer (read of status_history) for admins | |
| P2-7 | Public-facing FAQ page in Tamil + English | Trust + reduces support load. |

## Suggested grouping

A reasonable order of attack if/when the engagement starts:

| Group | Theme | Tickets |
|-------|-------|---------|
| 1 | Foundation cleanup + MLA trust signals | P0-3, P0-4, P0-5, P0-15, P0-16, P0-17, P0-18, P0-19 |
| 2 | Escalation + officer workflow | P0-6, P0-7, P0-8, P0-9, P0-10 |
| 3 | Volunteer + dashboard analytics core | P0-11, P0-12, P0-13 |
| 4 | Insight cards + repeat detection | P1-3, P1-4, P1-5, P1-6 |
| 5 | Works tracker + surveys | P1-7, P1-8, P1-9 |
| 6 | Polish + GPS reverse-geocode | P1-1, P1-10, selected P2s |

WhatsApp + Emergency Mode start after this as separate phases.

## Open items blocking P0

These must be decided with Rehvanth before work begins:

1. "Mark urgent" semantics (P0-7)
2. "Sent to department" stage — wanted or operationally invisible? (P0-4)
3. MLA name, photo, office address, hours (P0-15, P0-18, P0-19)
4. Maps vendor choice if we go beyond browser geolocation (P1-1)
5. Engagement type + commercial structure (blocks everything)

See also: [Client-Brief.md](./Client-Brief.md), [Gap-Analysis.md](./Gap-Analysis.md), [UX-Recommendations.md](./UX-Recommendations.md), [Open-Questions.md](./Open-Questions.md).
