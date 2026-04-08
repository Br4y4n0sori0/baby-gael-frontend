# BabyTracker Frontend

Next.js 14 mobile-first frontend for BabyTracker.

## Prerequisites

- Node.js 18+
- npm

## Setup

```bash
cd baby-gael-frontend

# 1. Install dependencies
npm install

# 2. Start the development server
npm run dev
```

App available at: http://localhost:3000

## Tech Stack

- **Next.js 14** (App Router)
- **TypeScript**
- **Tailwind CSS** — Mobile-first styling with custom color palette
- **shadcn/ui** — Radix UI-based components
- **Zustand** — Global state (selected baby, active timers) with localStorage persistence
- **TanStack Query** — API data fetching with caching and optimistic updates
- **Recharts** — Stats charts
- **date-fns** (es locale) — Relative time and date formatting

## Pages

| Route | Description |
|-------|-------------|
| `/` | Auto-redirect to dashboard or onboarding |
| `/onboarding` | Create first baby profile |
| `/dashboard` | Main screen with stats, active timers, recent activity |
| `/history` | Date-picker timeline of all events |
| `/stats` | Charts: feeding, sleep, growth |
| `/profile` | Baby info + baby switcher |
| `/log/feeding` | Feeding log with live timer |
| `/log/sleep` | Sleep log with live timer |
| `/log/diaper` | Diaper log |
| `/log/tummytime` | Tummy time with live timer |
| `/log/growth` | Growth measurements |
| `/log/medication` | Medication log |

## Environment Variables

```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

## Features

- **Live timers**: Feeding, sleep, and tummy time timers persist in localStorage and survive page refreshes
- **Mobile-first**: Max 430px centered layout, bottom navigation, FAB
- **Spanish UI**: All text in Spanish (es-CO locale)
- **Color-coded events**: Each activity type has a distinct color
- **Optimistic updates**: React Query mutations invalidate relevant caches immediately
