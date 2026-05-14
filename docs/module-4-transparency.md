# Module 4 — Public Transparency Page (/transparency)

## What it does
Public governance stats page — no login required. Shows citizens how complaints are being handled with real numbers: resolution rate, SLA compliance, average resolution time, monthly trend, and breakdowns by department and ward.

## Status
✅ Complete

## Files Created

### App
| File | Purpose |
|------|---------|
| `app/(public)/transparency/page.tsx` | Server page — fetches all stats directly from service |

### Components
| File | Purpose |
|------|---------|
| `components/public/MonthlyTrendChart.tsx` | Recharts line chart — submitted vs resolved per month (6 months) |

### Lib
| File | Purpose |
|------|---------|
| `lib/services/transparency.ts` | `getTransparencyStats()` — all metrics in one call |

## Stats Displayed

| Stat | How computed |
|------|-------------|
| Total Complaints | COUNT all complaints |
| Resolved | COUNT where status IN (resolved, closed) |
| In Progress | COUNT where status IN (assigned, in_progress) |
| Resolution Rate | resolved / total × 100 |
| Avg Resolution Time | mean of (resolved_at - created_at) in days |
| SLA Compliance | resolved within sla_deadline / total resolved × 100 |
| By Department | total + resolved per department, shown as progress bar |
| By Ward | total + % resolved per ward, shown as grid cards |
| Monthly Trend | submitted + resolved per month, last 6 months, line chart |

## Key Decisions
- Page fetches directly from service (server component) — no HTTP round trip
- Monthly trend uses last 6 months, pre-seeded with zeros so chart always shows 6 bars
- SLA compliance only shown when at least one complaint is resolved (shows — otherwise)
- All stats show — (em dash) instead of 0% when no data to avoid misleading numbers
