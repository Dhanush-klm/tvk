# Module 8 — Broadcasts

## What it does
Lets MLA admin staff compose and send public announcements (health camps, infrastructure notices, events, emergencies). Broadcasts are listed in the portal and stored in the `broadcasts` table.

## Status
✅ Complete

## Files Created

### App
| File | Purpose |
|------|---------|
| `app/(portal)/portal/broadcasts/page.tsx` | List all broadcasts, newest first |
| `app/(portal)/portal/broadcasts/new/page.tsx` | Broadcast composer page |
| `app/(portal)/portal/broadcasts/new/actions.ts` | Server action — creates broadcast via service |
| `app/api/broadcasts/route.ts` | REST API — GET (list) and POST (create) |

### Lib
| File | Purpose |
|------|---------|
| `lib/api/broadcasts.ts` | `broadcastsApi.list()`, `broadcastsApi.create()` — API client |
| `lib/services/broadcasts.ts` | `listBroadcasts()`, `createBroadcast()` — Supabase queries |

### Components
| File | Purpose |
|------|---------|
| `components/broadcasts/BroadcastCard.tsx` | Single broadcast card with category badge, title, body, timestamp |
| `components/broadcasts/BroadcastComposer.tsx` | Form — category radio pills, title input, message textarea |

## Broadcast Categories
`General` · `Health` · `Infrastructure` · `Events` · `Emergency` · `Notice`

## How it Works
1. MLA admin clicks **New** on `/portal/broadcasts`
2. Fills out category, title, message on `/portal/broadcasts/new`
3. `createBroadcastAction` server action calls `createBroadcast(input, userId)` in the service
4. Service inserts into `broadcasts` table with `sent_by = clerk_user_id`, `sent_at = now()`, `channel = 'push'`
5. Redirects back to `/portal/broadcasts` — revalidated list shows the new broadcast

## Database Table
Uses existing `broadcasts` table from `supabase/schema.sql`:
```sql
create table if not exists broadcasts (
  id       uuid primary key default gen_random_uuid(),
  title    text not null,
  body     text not null,
  category text not null,
  sent_by  text not null,  -- clerk_user_id
  sent_at  timestamptz not null default now(),
  channel  text not null default 'push'
);
```

## Access Control
| Role | Can view | Can send |
|------|----------|----------|
| mla_admin | ✓ | ✓ |
| volunteer | view only (Phase 2) | — |
| officer | — | — |
| citizen | — | — |
