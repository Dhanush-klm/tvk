# Module 10 — Volunteer Workflow

## What it does
MLA admin manages booth volunteers. Volunteers sign in and submit complaints on behalf of citizens from their ward — generating a real ticket ID the citizen can use to track their complaint.

## Status
✅ Complete

## Files Created

### App
| File | Purpose |
|------|---------|
| `app/(portal)/portal/volunteers/page.tsx` | MLA admin — volunteer list + add/delete |
| `app/(portal)/portal/volunteers/actions.ts` | Server actions — createVolunteerAction, deleteVolunteerAction |
| `app/(portal)/portal/submit-behalf/page.tsx` | Volunteer — submit on behalf form |
| `app/(portal)/portal/submit-behalf/actions.ts` | Server action — submitOnBehalfAction |

### Components
| File | Purpose |
|------|---------|
| `components/volunteer/AddVolunteerForm.tsx` | Bottom-sheet modal — name, ward, phone, email |
| `components/volunteer/VolunteerList.tsx` | List with linked badge + delete button |
| `components/volunteer/SubmitOnBehalfForm.tsx` | Full complaint form + ticket receipt with copy |

### Services
| File | Purpose |
|------|---------|
| `lib/services/volunteers.ts` | listVolunteers, createVolunteer, deleteVolunteer, resolveVolunteerForUser |

## How it Works

### MLA Admin (Volunteers page)
1. Adds volunteer with name, ward, phone, email
2. Volunteer shows "Linked" badge once they sign in (clerk_user_id auto-set)
3. Can delete volunteers

### Volunteer (Submit on Behalf)
1. Signs in → auto-linked to volunteer record by email
2. Goes to Submit Behalf in sidebar
3. Fills citizen's name, phone, ward + complaint details
4. Submits → gets ticket ID + priority + SLA on a receipt card
5. Shares ticket ID with citizen so they can track at `/track`

## Account Linking
Same pattern as officers — `resolveVolunteerForUser(clerkUserId, email)` on the Submit Behalf page auto-links `clerk_user_id` on first visit via email match.
