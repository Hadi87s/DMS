# DMS — Dental clinic management

A simple, Arabic-first system for one dental clinic: patient files with X-rays, treatments on a
tooth chart, payments and what each patient owes, expenses, appointments, and analytics — including
**which areas your patients come from**.

Built on [create-starship](https://www.npmjs.com/package/create-starship) (HeroUI preset): Next.js 16
for both the pages and the API, Postgres (Neon) for data and X-ray images. One deploy, no separate backend.

```
Browser (computer or phone)
   │  pages + /api/*  (one Next.js app)
   ▼
Next.js on Netlify ──SQL──▶ Neon Postgres  (patients, money, appointments, X-ray images)
```

## What it does

| Area | What's there |
|---|---|
| Patients | File number, contact, area of residence, medical history with red alerts, notes |
| X-rays & photos | Upload from computer (drag & drop / paste) or phone camera; viewer with zoom, brightness, contrast, invert |
| Treatments | Price list, FDI tooth chart, planned / in progress / done, treatment plans |
| Money | Payments per patient, balance due, statement to print, all income, expenses by category |
| Appointments | Day and week views (Saturday–Thursday), WhatsApp reminders, status tracking |
| Analytics | Where patients come from (count, income, growth, relocation ranking), income vs expenses, patients, treatments, appointments |
| Roles | Doctor (everything) and assistant (patients, appointments, X-rays, recording payments) |

## Run it locally

1. Install: `npm install`
2. Copy `.env.example` to `.env.local` and fill it in (a local Postgres or a Neon database).
3. Create the tables and the first account: `npm run db:setup`
   - Add demo data to try it: `SEED_DEMO=1 npm run db:seed`
4. Start: `npm run dev` → http://localhost:3000

## Deploy (Netlify + Neon)

1. **Neon**: create a project (region close to Palestine, e.g. Frankfurt). Copy the **pooled** connection string.
2. **Tables + first login**: on your machine, put that string in `.env.local` as `DATABASE_URL`, set
   `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, then run `npm run db:setup` once.
3. **Netlify**: import the GitHub repo. Build settings come from `netlify.toml`. Add the environment
   variables listed there. Deploy — you get a free `*.netlify.app` address (no domain needed).
4. Sign in with the admin account, change the password (My account), then add the assistant in Settings → Users.

Database changes later: edit `db/schema.ts`, run `npm run db:generate`, commit the new file in
`db/migrations/`, and run `npm run db:migrate` against Neon.

### Storage note

X-ray images are stored in Postgres, shrunk in the browser first (max 2400 px, JPEG). That's roughly
300–600 KB per image, so Neon's free 0.5 GB holds about 800–1,500 X-rays. When it fills up, either
upgrade Neon or move images to object storage — only `app/api/**/xrays` touches the image bytes.

Backups: Settings → Clinic → "Download a backup (CSV)". Neon also keeps point-in-time history.

## Project map

```
app/(app)/        signed-in pages (dashboard, patients, appointments, payments, expenses, analytics, settings)
app/api/          the API (route handlers) — auth, patients, treatments, payments, expenses, appointments, xrays, analytics
db/               Drizzle schema, migrations, seed (+ demo data)
components/kit/   shared form fields, pickers, tooth chart, modals
lib/              types, validation (shared by forms and API), formatting, data hooks (lib/api/*)
locales/{ar,en}/  translations, one file per feature
```
