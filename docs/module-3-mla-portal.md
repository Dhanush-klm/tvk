# Module 3 — MLA Office Portal (Staff Dashboard)

## What it does
Authenticated staff portal for MLA office. Staff can view all complaints, assign officers, update statuses, manage officers/volunteers, send broadcasts, and view analytics.

## Status
🔄 In Progress

## Steps

| Step | Status | Description |
|------|--------|-------------|
| 1. Clerk middleware | ✅ | Protects /portal/*, public routes open |
| 2. Portal layout | ✅ | Sidebar + header, responsive |
| 3. Dashboard KPIs | 🔜 | Complaint counts, SLA breaches |
| 4. Complaints list | 🔜 | Filter by ward, dept, status, priority |
| 5. Complaint detail | 🔜 | Assign officer, change status, add notes |
| 6. Officers management | 🔜 | Add/view officers |

## Files Created

### App
| File | Purpose |
|------|---------|
| `middleware.ts` | Clerk middleware — protects /portal/*, keeps public routes open |
| `app/(auth)/layout.tsx` | Centered auth layout |
| `app/(auth)/login/page.tsx` | Clerk SignIn — redirects to /portal/dashboard after login |
| `app/(portal)/layout.tsx` | Portal layout — wraps PortalShell |
| `app/(portal)/portal/dashboard/page.tsx` | Dashboard (placeholder → KPIs coming) |

### Components
| File | Purpose |
|------|---------|
| `components/layout/PortalShell.tsx` | Sidebar + header + mobile drawer — full portal chrome |

### Updated
| File | Change |
|------|--------|
| `app/layout.tsx` | Added ClerkProvider wrapper |

## Portal Navigation
| Route | Screen |
|-------|--------|
| `/portal/dashboard` | KPI dashboard + charts |
| `/portal/complaints` | All complaints with filters |
| `/portal/complaints/[id]` | Complaint detail |
| `/portal/escalations` | SLA-breached tickets |
| `/portal/officers` | Officer management |
| `/portal/volunteers` | Volunteer management |
| `/portal/broadcasts` | Broadcast composer + list |
| `/portal/analytics` | Charts and reports |

## Auth Rules
- All `/portal/*` routes require Clerk login
- Public routes (`/`, `/track`, `/transparency`, `/api/public/*`, `/login`) require no login
- Staff login at `/login` → redirects to `/portal/dashboard`
- Sign out via UserButton in portal header

## Responsive Behaviour
- **Desktop (lg+)**: Fixed 240px red sidebar always visible
- **Mobile**: Sidebar hidden — hamburger in header opens full overlay drawer
- Drawer auto-closes on navigation or tapping outside
- Body scroll locked when drawer is open

## Planned API Endpoints
| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/complaints` | List complaints with filters |
| GET | `/api/complaints/[id]` | Single complaint detail |
| POST | `/api/complaints/[id]/assign` | Assign officer |
| POST | `/api/complaints/[id]/status` | Update status |
| POST | `/api/complaints/[id]/escalate` | Escalate ticket |
| POST | `/api/complaints/[id]/close` | Close ticket |
| GET/POST | `/api/officers` | List + create officers |
| GET | `/api/analytics` | Dashboard metrics |
