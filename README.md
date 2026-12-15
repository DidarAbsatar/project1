# 📊 Clinic Admin Dashboard

Admin panel for [clinic-assistant-bot](https://github.com/DidarAbsatar/clinic-assistant-bot), a Telegram assistant for private clinics. Administrators see the day's schedule, mark who came, track no-shows and doctor load, and read the questions the bot couldn't answer.

**React 19 · TypeScript · Tailwind CSS 4 · Recharts · Vite**

![Overview](docs/overview.png)

## What's inside

- **Overview** — visits, revenue, no-show rate and the share of questions the bot answered on its own; visits per day; load and revenue per doctor; today's schedule. Period switch: 7 / 14 / 30 days.
- **Appointments** — filter by day, status and doctor, search by patient name or phone, and mark a visit as *came*, *no-show* or *cancelled* in one click. Statistics are calculated from these statuses.
- **Patient questions** — everything patients asked in the bot, with the AI's answer. The *Waiting for reply* filter shows questions the bot passed to a human: if one repeats, it's a sign to add the answer to the bot's knowledge base.
- Light and dark theme (follows the system, remembered in the browser), works on phones, loading skeletons and error states with retry.

![Appointments](docs/appointments.png)

## Demo mode

Without a backend the dashboard generates realistic demo data in the browser (same doctors and statuses as the bot's seed), so it can be hosted as a static site, e.g. on Vercel. Status changes work in demo mode too.

To use real data, point it at the bot's API:

```bash
cp .env.example .env
# VITE_API_URL=http://localhost:8000
# VITE_API_KEY=...   # only if ADMIN_API_KEY is set on the backend
```

## Run locally

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build into dist/
```

## Deploy to Vercel

Import the repo on [vercel.com](https://vercel.com/new) — Vite is detected automatically. Leave `VITE_API_URL` empty for the demo version.

## Structure

```
src/
├── api.ts              # REST client + in-browser demo backend
├── data/mock.ts        # deterministic demo data
├── pages/
│   ├── Overview.tsx
│   ├── Appointments.tsx
│   └── Questions.tsx
├── components/ui.tsx   # Card, StatusBadge, Segmented, Skeleton…
└── lib/                # formatting helpers, useAsync hook
```

![Dark theme](docs/dark.png)
