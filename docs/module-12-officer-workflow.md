# Module 12 — Officer Workflow

## What it does
Officers log in with their Clerk account and see only the complaints assigned to them. They can update progress (start working → resolve) with notes. Ticket is auto-linked via `clerk_user_id` on the officers table.

## Status
✅ Complete

## Files Created / Modified

### App
| File | Purpose |
|------|---------|
| `app/(portal)/portal/my-tickets/page.tsx` | Officer queue — active tickets (sorted by SLA) + resolved |
| `app/(portal)/portal/my-tickets/[id]/page.tsx` | Ticket detail — full info + progress update form |
| `app/(portal)/portal/my-tickets/[id]/actions.ts` | Server action — `officerUpdateStatusAction` |

### Components
| File | Purpose |
|------|---------|
| `components/officer/UpdateProgressForm.tsx` | Status transition buttons + note textarea |

### Services (modified)
| File | Addition |
|------|---------|
| `lib/services/officers.ts` | `getOfficerByClerkId(clerkUserId)` |
| `lib/services/complaints.ts` | `getOfficerComplaints(officerId)`, `updateComplaintStatusAsOfficer()` |

### Layout (modified)
| File | Change |
|------|--------|
| `components/layout/PortalShell.tsx` | Added "My Tickets" nav item |

## Officer Status Transitions
| From | To | Label |
|------|----|-------|
| submitted / assigned | in_progress | Start Working |
| in_progress | resolved | Mark Resolved |
| escalated / urgent | in_progress | Resume Work |

Status history row written with `changed_by_role = 'officer'`.

## Account Linking
Officers are linked by the Clerk webhook (`app/api/webhooks/clerk/route.ts`) when they sign in — matches their email to the officers table and sets `clerk_user_id`. If unlinked, My Tickets shows a clear "ask MLA admin to link your account" message.

## Access
- Officers only see their own assigned tickets
- No access to other officers' tickets
- Cannot assign, escalate, or close (MLA admin only)
