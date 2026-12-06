# CollegeCare — Frontend Demo

Live demo: https://ahme-d711.github.io/college/

Frontend-only demo of the CollegeCare complaints management system (Next.js App Router + TypeScript + Tailwind CSS).
There is no backend: a mock REST layer (`src/lib/api/`) simulates latency, validation errors, pagination,
filtering and sorting, and persists all data in the browser's `localStorage` (seed data in `src/lib/mock/`).

## Run

```bash
npm install
npm run dev      # http://localhost:3000
```

Production build: `npm run build && npm start`.

## Demo accounts (password for all: `Demo@123`)

| Role | Login ID | Name | Notes |
|------|----------|------|-------|
| Student | `20231045` | Sara Ahmed | Has complaints in every status |
| Student | `20221187` | Mohamed Hassan | |
| Staff | `STF-1001` | Omar Khaled | Maintenance department |
| Staff | `STF-1002` | Hana Saleh | IT Services |
| Admin | `ADM-0001` | Dr. Nadia Hassan | Has `VIEW_ANONYMOUS_IDENTITY` + `MANAGE_PERMISSIONS` |
| Admin | `ADM-0002` | Ahmed Samir | No identity permission (reveal attempts are denied and audited) |

Students log in with their University ID; Staff and Admins with their Staff ID. The login page also has
"Login as Student / Staff / Admin" quick buttons.

To restore the original data, use **Reset demo data** in the footer.

## Deploy to GitHub Pages

```bash
npm run deploy   # builds a static export and pushes it to the gh-pages branch
```
