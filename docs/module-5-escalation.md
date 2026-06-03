# Module 5 — Escalation System

## What it does
Automatically flags complaints that have passed their SLA deadline as "escalated". A scheduled job runs three times a day (Cloudflare Cron Triggers) and escalates all open tickets past their deadline. The escalations page in the portal surfaces these for immediate attention.

## Status
✅ Complete

## Files Created

### App
| File | Purpose |
|------|---------|
| `app/(portal)/portal/escalations/page.tsx` | Portal escalations list — overdue tickets sorted by days overdue |
| `app/api/cron/escalate/route.ts` | Cron endpoint — auto-escalates breached tickets, authenticated by `CRON_SECRET` |
| `custom-worker.ts` | Cloudflare Worker entry — delegates fetch to OpenNext, adds the `scheduled()` handler that invokes the cron endpoint |
| `wrangler.jsonc` | `triggers.crons` — schedule (UTC): 18:30 / 04:30 / 06:30 = 00:00 / 10:00 / 12:00 IST |

### Lib
| File | Purpose |
|------|---------|
| `lib/services/escalations.ts` | `getEscalatedComplaints()`, `autoEscalateBreached()` |

## How Auto-Escalation Works
1. A Cloudflare Cron Trigger fires (schedules in `wrangler.jsonc` → `triggers.crons`, UTC)
2. The Worker's `scheduled()` handler (in `custom-worker.ts`) calls `GET /api/cron/escalate` with `Authorization: Bearer {CRON_SECRET}`
3. `autoEscalateBreached()` finds all tickets where `status IN (submitted, assigned, in_progress)` AND `sla_deadline < now`
4. Updates each to `status = escalated`, sets `escalated_at`
5. Inserts `status_history` row: `changed_by_role = system`, note = "Auto-escalated: SLA deadline breached"
6. Returns count of escalated tickets

Note: `/api/cron/` is listed in the middleware's public prefixes — cron requests carry no
session cookie, so the route's `CRON_SECRET` bearer check is the auth layer.

## Escalations Page Logic
Shows tickets matching either condition:
- `status IN (escalated, urgent)` — already explicitly escalated
- `sla_deadline < now AND status IN (submitted, assigned, in_progress)` — breached but not yet auto-escalated

Sorted by `sla_deadline ASC` (most overdue first). Each card shows days overdue.

## Environment Variables Required
| Variable | Purpose |
|---|---|
| `CRON_SECRET` | Bearer token to authenticate cron calls — set as a Cloudflare Worker secret (`npx wrangler secret put CRON_SECRET`) |

## SLA Thresholds (from lib/sla-config.ts)
| Priority | Deadline |
|----------|---------|
| urgent | 24 hours |
| high | 3 days |
| medium | 7 days |
| low | 14 days |
