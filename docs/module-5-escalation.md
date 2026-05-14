# Module 5 — Escalation System

## What it does
Automatically flags complaints that have passed their SLA deadline as "escalated". A daily cron job runs at 2 AM and escalates all open tickets past their deadline. The escalations page in the portal surfaces these for immediate attention.

## Status
✅ Complete

## Files Created

### App
| File | Purpose |
|------|---------|
| `app/(portal)/portal/escalations/page.tsx` | Portal escalations list — overdue tickets sorted by days overdue |
| `app/api/cron/escalate/route.ts` | Vercel cron endpoint — auto-escalates breached tickets |
| `vercel.json` | Cron schedule — runs `/api/cron/escalate` daily at 2 AM UTC |

### Lib
| File | Purpose |
|------|---------|
| `lib/services/escalations.ts` | `getEscalatedComplaints()`, `autoEscalateBreached()` |

## How Auto-Escalation Works
1. Vercel cron fires at 2 AM UTC every day
2. Calls `GET /api/cron/escalate` with `Authorization: Bearer {CRON_SECRET}`
3. `autoEscalateBreached()` finds all tickets where `status IN (submitted, assigned, in_progress)` AND `sla_deadline < now`
4. Updates each to `status = escalated`, sets `escalated_at`
5. Inserts `status_history` row: `changed_by_role = system`, note = "Auto-escalated: SLA deadline breached"
6. Returns count of escalated tickets

## Escalations Page Logic
Shows tickets matching either condition:
- `status IN (escalated, urgent)` — already explicitly escalated
- `sla_deadline < now AND status IN (submitted, assigned, in_progress)` — breached but not yet auto-escalated

Sorted by `sla_deadline ASC` (most overdue first). Each card shows days overdue.

## Environment Variables Required
| Variable | Purpose |
|---|---|
| `CRON_SECRET` | Bearer token to authenticate cron calls — set in Vercel env vars |

## SLA Thresholds (from lib/sla-config.ts)
| Priority | Deadline |
|----------|---------|
| urgent | 24 hours |
| high | 3 days |
| medium | 7 days |
| low | 14 days |
